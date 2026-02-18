/**
 * Screenshot Service
 * Takes full-page screenshots and highlighted element screenshots.
 * Captures the problematic element with clear visual annotations so
 * QA can visually see exactly where the issue is on the page.
 */

async function takeFullPageScreenshot(page) {
  try {
    const screenshot = await page.screenshot({
      fullPage: true,
      type: 'jpeg',
      quality: 75,
      encoding: 'base64',
    });
    return screenshot;
  } catch (error) {
    console.error('Full page screenshot error:', error.message);
    return null;
  }
}

/**
 * Capture a screenshot of a specific element with prominent visual annotations.
 * - Red pulsing border around the element
 * - Label badge showing the issue type
 * - Red translucent overlay
 * - Arrow pointer indicator
 * - More padding for surrounding context
 * Returns a cropped region around the element.
 */
async function takeHighlightedScreenshot(page, selector, issueTitle = 'Accessibility Issue') {
  try {
    if (!selector || selector === '*' || selector === 'body' || selector === 'script') {
      return null;
    }

    // Try to find the element
    const element = await page.$(selector);
    if (!element) return null;

    // Check if element is visible
    const isVisible = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (!el) return false;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return false;
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      return true;
    }, selector).catch(() => false);

    if (!isVisible) return null;

    // Scroll element into view with extra space
    await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (el) el.scrollIntoView({ block: 'center', behavior: 'instant' });
    }, selector).catch(() => {});

    await new Promise(resolve => setTimeout(resolve, 400));

    // Inject the highlight annotation on the element
    const highlightId = `a11y-highlight-${Date.now()}`;
    await page.evaluate((sel, hId, title) => {
      const el = document.querySelector(sel);
      if (!el) return;

      const rect = el.getBoundingClientRect();

      // Container for all highlight elements
      const container = document.createElement('div');
      container.id = hId;
      container.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: 999998; pointer-events: none;';

      // Dimmed backdrop overlay (subtle, so surrounding context is still visible)
      const backdrop = document.createElement('div');
      backdrop.style.cssText = `
        position: fixed;
        top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0, 0, 0, 0.12);
        z-index: 999998;
        pointer-events: none;
      `;
      container.appendChild(backdrop);

      // Cutout brightener — makes the target element pop
      const cutout = document.createElement('div');
      cutout.style.cssText = `
        position: fixed;
        top: ${rect.top - 6}px;
        left: ${rect.left - 6}px;
        width: ${rect.width + 12}px;
        height: ${rect.height + 12}px;
        background: rgba(255, 255, 255, 0.6);
        border-radius: 6px;
        z-index: 999999;
        pointer-events: none;
      `;
      container.appendChild(cutout);

      // Main highlight border
      const highlight = document.createElement('div');
      highlight.style.cssText = `
        position: fixed;
        top: ${rect.top - 5}px;
        left: ${rect.left - 5}px;
        width: ${rect.width + 10}px;
        height: ${rect.height + 10}px;
        border: 3px solid #dc2626;
        border-radius: 6px;
        background: rgba(220, 38, 38, 0.06);
        box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.25), 0 0 0 6px rgba(220, 38, 38, 0.10), 0 4px 24px rgba(220, 38, 38, 0.18);
        z-index: 1000000;
        pointer-events: none;
      `;
      container.appendChild(highlight);

      // Corner markers for precision
      const corners = [
        { top: '-2px', left: '-2px', borderTop: '3px solid #dc2626', borderLeft: '3px solid #dc2626' },
        { top: '-2px', right: '-2px', borderTop: '3px solid #dc2626', borderRight: '3px solid #dc2626' },
        { bottom: '-2px', left: '-2px', borderBottom: '3px solid #dc2626', borderLeft: '3px solid #dc2626' },
        { bottom: '-2px', right: '-2px', borderBottom: '3px solid #dc2626', borderRight: '3px solid #dc2626' },
      ];
      corners.forEach(pos => {
        const corner = document.createElement('div');
        const styles = Object.entries(pos).map(([k, v]) => `${k}: ${v}`).join('; ');
        corner.style.cssText = `
          position: absolute;
          width: 14px; height: 14px;
          ${styles};
          z-index: 1000001;
          pointer-events: none;
        `;
        highlight.appendChild(corner);
      });

      // Issue label badge — positioned above or below the element
      const labelAbove = rect.top > 42;
      const label = document.createElement('div');
      label.style.cssText = `
        position: absolute;
        ${labelAbove ? `top: -34px` : `bottom: -34px`};
        left: 0;
        display: flex;
        align-items: center;
        gap: 5px;
        background: #dc2626;
        color: white;
        font-size: 11px;
        font-weight: 700;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        padding: 4px 10px;
        border-radius: 6px;
        white-space: nowrap;
        box-shadow: 0 2px 8px rgba(220, 38, 38, 0.35);
        line-height: 1.3;
        max-width: 320px;
        overflow: hidden;
        text-overflow: ellipsis;
        z-index: 1000002;
      `;

      // Warning icon
      const icon = document.createElement('span');
      icon.textContent = '⚠';
      icon.style.fontSize = '12px';
      label.appendChild(icon);

      const text = document.createElement('span');
      text.textContent = title.length > 40 ? title.substring(0, 37) + '...' : title;
      label.appendChild(text);

      highlight.appendChild(label);

      // Arrow pointer from label to element
      const arrow = document.createElement('div');
      arrow.style.cssText = `
        position: absolute;
        ${labelAbove ? `bottom: -8px` : `top: -8px`};
        left: 16px;
        width: 0; height: 0;
        border-left: 6px solid transparent;
        border-right: 6px solid transparent;
        ${labelAbove
          ? 'border-top: 8px solid #dc2626'
          : 'border-bottom: 8px solid #dc2626'
        };
        z-index: 1000003;
      `;
      label.appendChild(arrow);

      document.body.appendChild(container);
    }, selector, highlightId, issueTitle).catch(() => {});

    // Get element position for clipping
    const boundingBox = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return {
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height,
      };
    }, selector).catch(() => null);

    if (!boundingBox) {
      await removeHighlight(page, highlightId);
      return null;
    }

    // Calculate clip region with generous padding for context
    const viewport = await page.evaluate(() => ({
      width: window.innerWidth,
      height: window.innerHeight,
      scrollX: window.scrollX,
      scrollY: window.scrollY,
    }));

    const padding = 90; // generous context around the element
    const labelSpace = 45; // extra space for the label badge
    const clipX = Math.max(0, Math.floor(boundingBox.x - padding));
    const clipY = Math.max(0, Math.floor(boundingBox.y - padding - labelSpace));
    const clipWidth = Math.min(
      Math.ceil(boundingBox.width + padding * 2),
      viewport.width - clipX
    );
    const clipHeight = Math.min(
      Math.ceil(boundingBox.height + padding * 2 + labelSpace),
      viewport.height - clipY
    );

    // Cap the screenshot size to avoid huge images but keep quality
    const maxWidth = 900;
    const maxHeight = 600;
    const finalWidth = Math.min(Math.max(clipWidth, 200), maxWidth);
    const finalHeight = Math.min(Math.max(clipHeight, 100), maxHeight);

    if (finalWidth < 30 || finalHeight < 30) {
      await removeHighlight(page, highlightId);
      return null;
    }

    // Take the screenshot of just that region at higher quality
    const screenshot = await page.screenshot({
      type: 'jpeg',
      quality: 85,
      encoding: 'base64',
      clip: {
        x: clipX,
        y: clipY,
        width: finalWidth,
        height: finalHeight,
      },
    });

    // Remove the highlight overlay
    await removeHighlight(page, highlightId);

    return screenshot;
  } catch (error) {
    return null;
  }
}

async function removeHighlight(page, highlightId) {
  await page.evaluate((hId) => {
    const overlay = document.getElementById(hId);
    if (overlay) overlay.remove();
  }, highlightId).catch(() => {});
}

/**
 * Capture highlighted screenshots for a batch of violations.
 * Limits to top N violations to keep scan time reasonable.
 * Now passes the issue title for annotated labels.
 */
async function captureViolationScreenshots(page, violations, maxScreenshots = 30) {
  const results = [];
  let captured = 0;

  for (const violation of violations) {
    if (captured >= maxScreenshots) {
      results.push({ id: violation.id, screenshot: null });
      continue;
    }

    const selector = violation.element?.selector;
    if (!selector || selector === '*' || selector === 'body' || selector === 'script') {
      results.push({ id: violation.id, screenshot: null });
      continue;
    }

    const issueTitle = violation.plainLanguage?.title || 'Accessibility Issue';
    const screenshot = await takeHighlightedScreenshot(page, selector, issueTitle);
    results.push({ id: violation.id, screenshot });
    if (screenshot) captured++;

    // Small delay between screenshots
    await new Promise(resolve => setTimeout(resolve, 120));
  }

  return results;
}

module.exports = { takeFullPageScreenshot, takeHighlightedScreenshot, captureViolationScreenshots };
