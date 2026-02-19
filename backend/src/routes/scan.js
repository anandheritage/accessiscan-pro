const express = require('express');
const { v4: uuidv4 } = require('uuid');
const puppeteer = require('puppeteer');
const { runAxeEngine } = require('../services/engines/axeEngine');
const { runLighthouseEngine } = require('../services/engines/lighthouseEngine');
const { runPa11yEngine } = require('../services/engines/pa11yEngine');
const { runShopifyEngine } = require('../services/engines/shopifyEngine');
const { consolidateResults } = require('../services/consolidator');
const { enrichWithPlainLanguage } = require('../services/messageMapper');
const { takeFullPageScreenshot, captureViolationScreenshots } = require('../services/screenshotService');
const { detectPageSections, captureSectionScreenshot, mapViolationsToSections } = require('../services/sectionDetector');

const router = express.Router();

// Viewport presets
const VIEWPORTS = {
  desktop: { width: 1440, height: 900, isMobile: false, label: 'Desktop (1440×900)' },
  mobile: { width: 375, height: 812, isMobile: true, label: 'Mobile (375×812)' },
};

// POST /api/scan - Start a new scan
router.post('/', async (req, res) => {
  const { url, scanMode = 'single', viewport = 'desktop', pages = [], maxPages = 10 } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  // Validate URL
  try {
    new URL(url);
  } catch {
    return res.status(400).json({ error: 'Invalid URL format. Please include http:// or https://' });
  }

  const scanId = uuidv4();
  const scanStore = req.app.get('scanStore');

  // Determine which viewports to test
  const viewportsToTest = viewport === 'both'
    ? ['desktop', 'mobile']
    : [viewport];

  // Initialize scan record
  scanStore.set(scanId, {
    id: scanId,
    url,
    scanMode,
    viewport,
    viewportsToTest,
    status: 'running',
    progress: 0,
    currentEngine: 'Initializing',
    message: 'Starting scan...',
    startedAt: new Date().toISOString(),
    result: null,
    error: null,
  });

  // Return immediately, scan runs in background
  res.json({ scanId, status: 'running' });

  // Run scan asynchronously
  runScan(scanId, url, scanStore, { scanMode, viewport, viewportsToTest, pages, maxPages }).catch(error => {
    console.error(`Scan ${scanId} failed:`, error);
    const scan = scanStore.get(scanId);
    if (scan) {
      scan.status = 'error';
      scan.error = error.message;
      scan.message = 'Scan failed: ' + error.message;
    }
  });
});

// GET /api/scan/:id/status - Check scan progress
router.get('/:id/status', (req, res) => {
  const scanStore = req.app.get('scanStore');
  const scan = scanStore.get(req.params.id);

  if (!scan) {
    return res.status(404).json({ error: 'Scan not found' });
  }

  res.json({
    id: scan.id,
    url: scan.url,
    scanMode: scan.scanMode,
    viewport: scan.viewport,
    status: scan.status,
    progress: scan.progress,
    currentEngine: scan.currentEngine,
    message: scan.message,
    startedAt: scan.startedAt,
    completedAt: scan.completedAt,
    error: scan.error,
  });
});

/**
 * Discover internal links on a page by crawling anchor tags.
 */
async function discoverLinks(page, baseUrl) {
  const baseOrigin = new URL(baseUrl).origin;
  const links = await page.evaluate((origin) => {
    const anchors = Array.from(document.querySelectorAll('a[href]'));
    return anchors
      .map(a => {
        try {
          const u = new URL(a.href, window.location.origin);
          return u.origin === origin ? u.href.split('#')[0].split('?')[0] : null;
        } catch { return null; }
      })
      .filter(Boolean);
  }, baseOrigin);

  // Deduplicate
  return [...new Set(links)];
}

/**
 * Build the list of page URLs to scan.
 */
async function buildPageList(page, baseUrl, options) {
  const { scanMode, pages, maxPages } = options;

  if (scanMode === 'single') {
    return [baseUrl];
  }

  // Full site mode
  const urlSet = new Set();
  urlSet.add(baseUrl);

  // Add user-specified pages
  if (pages && pages.length > 0) {
    for (const p of pages) {
      try { new URL(p); urlSet.add(p); } catch { /* skip invalid */ }
    }
  }

  // Discover links from homepage
  try {
    const discoveredLinks = await discoverLinks(page, baseUrl);
    for (const link of discoveredLinks) {
      if (urlSet.size >= maxPages) break;
      urlSet.add(link);
    }
  } catch (e) {
    console.error('Link discovery error:', e.message);
  }

  return [...urlSet].slice(0, maxPages);
}

/**
 * Run all engines on a single page with a given viewport.
 */
async function scanSinglePage(browser, pageUrl, viewportKey, updateProgress, progressOffset, progressRange) {
  const vp = VIEWPORTS[viewportKey];
  const page = await browser.newPage();

  await page.setViewport({ width: vp.width, height: vp.height, isMobile: vp.isMobile });

  if (vp.isMobile) {
    await page.setUserAgent(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1'
    );
  } else {
    await page.setUserAgent(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );
  }

  const p = (fraction) => Math.round(progressOffset + fraction * progressRange);

  updateProgress(p(0.05), 'Page Load', `Loading ${pageUrl} (${vp.label})...`);

  await page.goto(pageUrl, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(resolve => setTimeout(resolve, 3000));

  updateProgress(p(0.12), 'Page Load', `Page loaded (${vp.label}). Taking screenshot...`);
  const screenshot = await takeFullPageScreenshot(page);

  // Get debugging port for Lighthouse
  const browserWSEndpoint = browser.wsEndpoint();
  const debugPort = new URL(browserWSEndpoint).port;

  const engineResults = [];

  // Engine 1: axe-core
  updateProgress(p(0.20), 'axe-core', `Running axe-core (${vp.label})...`);
  const axeResults = await runAxeEngine(page, (msg) => updateProgress(p(0.30), 'axe-core', msg));
  engineResults.push(axeResults);

  // Engine 2: Lighthouse
  updateProgress(p(0.35), 'Lighthouse', `Running Lighthouse (${vp.label})...`);
  const lighthouseResults = await runLighthouseEngine(pageUrl, parseInt(debugPort), (msg) => updateProgress(p(0.50), 'Lighthouse', msg));
  engineResults.push(lighthouseResults);

  // Engine 3: pa11y
  updateProgress(p(0.55), 'pa11y', `Running HTML_CodeSniffer (${vp.label})...`);
  const pa11yResults = await runPa11yEngine(pageUrl, (msg) => updateProgress(p(0.65), 'pa11y', msg));
  engineResults.push(pa11yResults);

  // Engine 4: Shopify checks
  updateProgress(p(0.70), 'Shopify', `Running Shopify checks (${vp.label})...`);
  await page.goto(pageUrl, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(resolve => setTimeout(resolve, 2000));
  const shopifyResults = await runShopifyEngine(page, (msg) => updateProgress(p(0.80), 'Shopify', msg));
  engineResults.push(shopifyResults);

  // Consolidate
  updateProgress(p(0.85), 'Consolidation', `Merging results (${vp.label})...`);
  const consolidated = consolidateResults(engineResults);

  // Enrich with plain language
  updateProgress(p(0.88), 'Enrichment', `Translating to plain language (${vp.label})...`);
  consolidated.violations = enrichWithPlainLanguage(consolidated.violations);

  // Capture element screenshots
  updateProgress(p(0.88), 'Screenshots', `Capturing screenshots (${vp.label})...`);
  try {
    await page.goto(pageUrl, { waitUntil: 'networkidle2', timeout: 60000 });
    await new Promise(resolve => setTimeout(resolve, 2000));

    const screenshotResults = await captureViolationScreenshots(page, consolidated.violations, 30);
    for (const result of screenshotResults) {
      const violation = consolidated.violations.find(v => v.id === result.id);
      if (violation && result.screenshot) {
        violation.element.screenshot = result.screenshot;
      }
    }
  } catch (screenshotError) {
    console.error('Element screenshot capture error:', screenshotError.message);
  }

  // Detect page sections and map violations to them
  updateProgress(p(0.93), 'Sections', `Detecting page sections (${vp.label})...`);
  let pageSections = [];
  try {
    await page.goto(pageUrl, { waitUntil: 'networkidle2', timeout: 60000 });
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Detect sections
    pageSections = await detectPageSections(page);

    // Capture section screenshots (limit to first 15 sections)
    updateProgress(p(0.95), 'Sections', `Capturing section screenshots (${vp.label})...`);
    for (let i = 0; i < Math.min(pageSections.length, 15); i++) {
      const section = pageSections[i];
      const sectionScreenshot = await captureSectionScreenshot(page, section);
      section.id = `section-${i}`;
      section.screenshot = sectionScreenshot;
    }

    // Map violations to their parent sections
    updateProgress(p(0.97), 'Sections', `Mapping issues to sections (${vp.label})...`);
    await mapViolationsToSections(page, consolidated.violations, pageSections);
  } catch (sectionError) {
    console.error('Section detection error:', sectionError.message);
    // Fallback: assign all violations to "Page Level"
    for (const v of consolidated.violations) {
      if (!v.sectionId) {
        v.sectionId = 'section-other';
        v.sectionName = 'Other / Page-Level';
      }
    }
  }

  await page.close();

  return {
    pageUrl,
    viewport: viewportKey,
    viewportLabel: vp.label,
    screenshot,
    violations: consolidated.violations,
    summary: consolidated.summary,
    sections: pageSections.map(s => ({
      id: s.id,
      name: s.name,
      selector: s.selector,
      screenshot: s.screenshot || null,
      violationCount: consolidated.violations.filter(v => v.sectionId === s.id).length,
    })),
  };
}

async function runScan(scanId, url, scanStore, options) {
  const scan = scanStore.get(scanId);
  let browser = null;

  const updateProgress = (progress, engine, message) => {
    scan.progress = progress;
    scan.currentEngine = engine;
    scan.message = message;
  };

  try {
    // Step 1: Launch browser
    updateProgress(2, 'Browser', 'Launching browser...');

    // Resolve Chrome executable — check env var first (production), then
    // Puppeteer default, then common known locations.
    let executablePath = process.env.PUPPETEER_EXECUTABLE_PATH || undefined;
    const fs = await import('fs');

    if (!executablePath || !fs.existsSync(executablePath)) {
      try {
        const { executablePath: defaultPath } = await import('puppeteer');
        if (defaultPath && typeof defaultPath === 'function') {
          const resolved = defaultPath();
          if (resolved && fs.existsSync(resolved)) executablePath = resolved;
        }
      } catch {
        // ignore — will fall back to auto-detection
      }
    }

    if (!executablePath || !fs.existsSync(executablePath)) {
      const os = await import('os');
      const path = await import('path');
      const candidates = [
        '/usr/bin/google-chrome-stable',
        '/usr/bin/chromium-browser',
        path.join(os.homedir(), '.cache/puppeteer/chrome/mac_arm-131.0.6778.204/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'),
        path.join(os.homedir(), '.cache/puppeteer/chrome/mac-131.0.6778.204/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'),
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      ];
      executablePath = candidates.find(p => fs.existsSync(p)) || undefined;
    }

    browser = await puppeteer.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--remote-debugging-port=0',
      ],
    });

    // Step 2: Build page list
    updateProgress(5, 'Discovery', 'Discovering pages to scan...');
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
    await new Promise(resolve => setTimeout(resolve, 2000));

    const pageUrls = await buildPageList(page, url, options);
    await page.close();

    updateProgress(8, 'Discovery', `Found ${pageUrls.length} page(s) to scan.`);

    const { viewportsToTest } = options;
    const totalJobs = pageUrls.length * viewportsToTest.length;
    const allPageResults = [];

    // Step 3: Scan each page × viewport combination
    let jobIndex = 0;
    for (const pageUrl of pageUrls) {
      for (const vp of viewportsToTest) {
        jobIndex++;
        const jobLabel = `[${jobIndex}/${totalJobs}]`;
        const progressOffset = 8 + ((jobIndex - 1) / totalJobs) * 82; // 8..90 range
        const progressRange = 82 / totalJobs;

        updateProgress(Math.round(progressOffset), 'Scanning', `${jobLabel} Scanning ${pageUrl} (${VIEWPORTS[vp].label})...`);

        try {
          const result = await scanSinglePage(browser, pageUrl, vp, updateProgress, progressOffset, progressRange);
          allPageResults.push(result);
        } catch (pageError) {
          console.error(`Error scanning ${pageUrl} (${vp}):`, pageError.message);
          allPageResults.push({
            pageUrl,
            viewport: vp,
            viewportLabel: VIEWPORTS[vp].label,
            screenshot: null,
            violations: [],
            summary: { totalViolations: 0, confirmed: 0, bySeverity: {}, byConfidence: {} },
            error: pageError.message,
          });
        }
      }
    }

    // Step 4: Merge all page results into a single report
    updateProgress(92, 'Consolidation', 'Merging results from all pages...');

    const mergedViolations = [];
    const pageScreenshots = [];
    const allSections = [];
    let totalViolations = 0;
    let totalConfirmed = 0;
    const mergedSeverity = { critical: 0, serious: 0, moderate: 0, minor: 0 };
    const mergedConfidence = { confirmed: 0, likely: 0, needs_review: 0 };

    for (const result of allPageResults) {
      // Tag each violation with its page & viewport for display
      for (const v of result.violations) {
        v.pageUrl = result.pageUrl;
        v.viewport = result.viewport;
        v.viewportLabel = result.viewportLabel;
        mergedViolations.push(v);
      }

      totalViolations += result.summary.totalViolations;
      totalConfirmed += result.summary.confirmed || 0;

      // Merge severity counts
      if (result.summary.bySeverity) {
        for (const [key, val] of Object.entries(result.summary.bySeverity)) {
          mergedSeverity[key] = (mergedSeverity[key] || 0) + val;
        }
      }

      // Merge confidence counts
      if (result.summary.byConfidence) {
        for (const [key, val] of Object.entries(result.summary.byConfidence)) {
          mergedConfidence[key] = (mergedConfidence[key] || 0) + val;
        }
      }

      pageScreenshots.push({
        pageUrl: result.pageUrl,
        viewport: result.viewport,
        viewportLabel: result.viewportLabel,
        screenshot: result.screenshot,
        error: result.error,
      });

      // Collect sections from this page scan
      if (result.sections && result.sections.length > 0) {
        for (const section of result.sections) {
          allSections.push({
            ...section,
            pageUrl: result.pageUrl,
            viewport: result.viewport,
            viewportLabel: result.viewportLabel,
          });
        }
      }
    }

    updateProgress(98, 'Finalizing', 'Preparing final report...');

    // Merge compliance scores from first page result (primary) - use as base
    const primaryResult = allPageResults.find(r => r.summary.complianceScores) || allPageResults[0];

    // Store results
    scan.result = {
      url,
      scanMode: options.scanMode,
      viewport: options.viewport,
      viewportsScanned: viewportsToTest.map(v => VIEWPORTS[v].label),
      pagesScanned: pageUrls,
      pageResults: pageScreenshots,
      timestamp: new Date().toISOString(),
      screenshot: pageScreenshots[0]?.screenshot || null,
      violations: mergedViolations,
      sections: allSections,
      summary: {
        ...primaryResult.summary,
        totalViolations,
        confirmed: totalConfirmed,
        bySeverity: mergedSeverity,
        byConfidence: mergedConfidence,
        pagesScanned: pageUrls.length,
        viewportsScanned: viewportsToTest.length,
      },
    };
    scan.status = 'completed';
    scan.progress = 100;
    scan.message = `Scan complete! Scanned ${pageUrls.length} page(s) across ${viewportsToTest.length} viewport(s). Found ${totalViolations} issues (${totalConfirmed} confirmed).`;
    scan.completedAt = new Date().toISOString();

  } catch (error) {
    scan.status = 'error';
    scan.error = error.message;
    scan.message = `Scan failed: ${error.message}`;
    throw error;
  } finally {
    if (browser) {
      try {
        await browser.close();
      } catch (e) {
        // Browser may already be closed
      }
    }
  }
}

module.exports = router;
