/**
 * Engine 3: pa11y (HTML_CodeSniffer)
 * Strongest at: heading hierarchy, semantic HTML, link purpose, reading order, AAA rules.
 */

// Map pa11y type codes to severity
function mapPa11ySeverity(type) {
  switch (type) {
    case 'error': return 'critical';
    case 'warning': return 'major';
    case 'notice': return 'best_practice';
    default: return 'minor';
  }
}

// Extract WCAG criterion from pa11y code
function extractWcagCriterion(code) {
  if (!code) return null;

  // Format: WCAG2AA.Principle1.Guideline1_3.1_3_1.H42
  const match = code.match(/Guideline\d+_\d+\.(\d+_\d+_\d+)/);
  if (match) {
    return match[1].replace(/_/g, '.');
  }

  return null;
}

async function runPa11yEngine(url, onProgress) {
  if (onProgress) onProgress('Running HTML_CodeSniffer scan...');

  try {
    const pa11y = (await import('pa11y')).default;

    const results = await pa11y(url, {
      standard: 'WCAG2AAA',
      timeout: 60000,
      wait: 3000,
      ignore: [],
      includeNotices: false,
      includeWarnings: true,
      chromeLaunchConfig: {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu',
        ],
      },
    });

    const violations = [];
    const issues = results.issues || [];

    for (const issue of issues) {
      violations.push({
        engine: 'pa11y',
        ruleId: issue.code || '',
        wcagCriterion: extractWcagCriterion(issue.code),
        severity: mapPa11ySeverity(issue.type),
        element: {
          selector: issue.selector || '',
          html: issue.context || '',
        },
        message: issue.message || '',
        help: '',
        helpUrl: '',
        tags: [],
      });
    }

    return {
      engine: 'pa11y',
      violations,
      summary: {
        violations: violations.length,
        errors: issues.filter(i => i.type === 'error').length,
        warnings: issues.filter(i => i.type === 'warning').length,
        notices: issues.filter(i => i.type === 'notice').length,
        total: violations.length,
      },
    };
  } catch (error) {
    console.error('pa11y engine error:', error.message);
    return {
      engine: 'pa11y',
      violations: [],
      summary: { violations: 0, errors: 0, warnings: 0, notices: 0, total: 0 },
      error: error.message,
    };
  }
}

module.exports = { runPa11yEngine };
