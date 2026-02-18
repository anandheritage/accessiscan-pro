/**
 * Section Detector Service
 *
 * Detects the visual sections on a web page (Header, Navigation, Hero,
 * Product Grid, Footer, etc.) using landmarks, headings, and common
 * ecommerce/Shopify patterns.
 *
 * Returns an array of sections, each with a human-readable name,
 * CSS selector, bounding box, and a screenshot.
 *
 * Also provides a helper to map each violation to its parent section.
 */

/**
 * Detect all meaningful visual sections on the current page.
 * Runs inside Puppeteer's page context.
 */
async function detectPageSections(page) {
  const sections = await page.evaluate(() => {
    const results = [];
    const seen = new Set();

    // Helper: derive a human-readable name for a section element
    function getSectionName(el) {
      // 1. aria-label
      const ariaLabel = el.getAttribute('aria-label');
      if (ariaLabel && ariaLabel.length < 80) return ariaLabel;

      // 2. aria-labelledby
      const labelledBy = el.getAttribute('aria-labelledby');
      if (labelledBy) {
        const labelEl = document.getElementById(labelledBy);
        if (labelEl) {
          const t = labelEl.textContent.trim();
          if (t && t.length < 80) return t;
        }
      }

      // 3. First heading inside the section
      const heading = el.querySelector('h1, h2, h3, h4');
      if (heading) {
        const t = heading.textContent.trim();
        if (t && t.length < 80) return t;
      }

      // 4. Tag name based
      const tag = el.tagName.toLowerCase();
      const role = el.getAttribute('role');

      if (tag === 'header' || role === 'banner') return 'Header';
      if (tag === 'nav' || role === 'navigation') {
        // Try to differentiate navs
        const label = el.getAttribute('aria-label') || '';
        if (label.toLowerCase().includes('main')) return 'Main Navigation';
        if (label.toLowerCase().includes('footer')) return 'Footer Navigation';
        if (label.toLowerCase().includes('breadcrumb')) return 'Breadcrumb';
        return 'Navigation';
      }
      if (tag === 'main' || role === 'main') return 'Main Content';
      if (tag === 'footer' || role === 'contentinfo') return 'Footer';
      if (tag === 'aside' || role === 'complementary') return 'Sidebar';
      if (role === 'search') return 'Search';
      if (role === 'form') return 'Form';

      // 5. ID or class-based names (common in Shopify themes)
      const id = (el.id || '').toLowerCase();
      const cls = (el.className || '').toString().toLowerCase();
      const combined = id + ' ' + cls;

      const patterns = [
        { pattern: /hero/i, name: 'Hero Banner' },
        { pattern: /banner/i, name: 'Banner' },
        { pattern: /announcement/i, name: 'Announcement Bar' },
        { pattern: /slider|carousel|swiper|slideshow/i, name: 'Image Slider' },
        { pattern: /product[-_]?grid|product[-_]?list|collection[-_]?list/i, name: 'Product Grid' },
        { pattern: /featured[-_]?product/i, name: 'Featured Products' },
        { pattern: /product[-_]?card/i, name: 'Product Section' },
        { pattern: /product[-_]?detail|product[-_]?info|product[-_]?description/i, name: 'Product Details' },
        { pattern: /product[-_]?image|product[-_]?media|product[-_]?gallery/i, name: 'Product Images' },
        { pattern: /cart|basket/i, name: 'Cart' },
        { pattern: /checkout/i, name: 'Checkout' },
        { pattern: /newsletter|subscribe|signup|email/i, name: 'Newsletter Signup' },
        { pattern: /testimonial|review/i, name: 'Reviews / Testimonials' },
        { pattern: /faq/i, name: 'FAQ' },
        { pattern: /contact/i, name: 'Contact' },
        { pattern: /about/i, name: 'About' },
        { pattern: /blog|article|post/i, name: 'Blog / Articles' },
        { pattern: /social|share/i, name: 'Social Media' },
        { pattern: /search[-_]?result/i, name: 'Search Results' },
        { pattern: /breadcrumb/i, name: 'Breadcrumb' },
        { pattern: /pagination/i, name: 'Pagination' },
        { pattern: /filter|facet/i, name: 'Filters' },
        { pattern: /menu/i, name: 'Menu' },
        { pattern: /promo|promotion/i, name: 'Promotion' },
        { pattern: /feature|benefit/i, name: 'Features' },
        { pattern: /cta|call[-_]?to[-_]?action/i, name: 'Call to Action' },
        { pattern: /gallery/i, name: 'Gallery' },
        { pattern: /rich[-_]?text|text[-_]?block|content[-_]?block/i, name: 'Content Block' },
        { pattern: /logo[-_]?list|brand/i, name: 'Brand Logos' },
        { pattern: /video/i, name: 'Video' },
        { pattern: /map/i, name: 'Map' },
        { pattern: /cookie|consent/i, name: 'Cookie Consent' },
        { pattern: /popup|modal|drawer/i, name: 'Popup / Modal' },
      ];

      for (const p of patterns) {
        if (p.pattern.test(combined)) return p.name;
      }

      // 6. If it's a <section> with a data-section-type (Shopify)
      const sectionType = el.getAttribute('data-section-type') || el.getAttribute('data-section-id');
      if (sectionType) {
        return sectionType
          .replace(/[-_]/g, ' ')
          .replace(/\b\w/g, c => c.toUpperCase());
      }

      // 7. Fallback — use tag + partial id/class
      if (id && id.length < 40) {
        return id.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      }

      return null;
    }

    // Helper: get a unique CSS selector for an element
    function getSelector(el) {
      if (el.id) return '#' + CSS.escape(el.id);
      const tag = el.tagName.toLowerCase();
      const parent = el.parentElement;
      if (!parent) return tag;
      const siblings = Array.from(parent.children).filter(c => c.tagName === el.tagName);
      if (siblings.length === 1) {
        const parentSel = parent.id ? '#' + CSS.escape(parent.id) : parent.tagName.toLowerCase();
        return parentSel + ' > ' + tag;
      }
      const idx = siblings.indexOf(el) + 1;
      const parentSel = parent.id ? '#' + CSS.escape(parent.id) : parent.tagName.toLowerCase();
      return parentSel + ' > ' + tag + ':nth-of-type(' + idx + ')';
    }

    // Helper: check if element is visible and has meaningful size
    function isVisibleSection(el) {
      const rect = el.getBoundingClientRect();
      if (rect.width < 50 || rect.height < 30) return false;
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
      return true;
    }

    // ===== Strategy 1: Landmark elements =====
    const landmarks = document.querySelectorAll(
      'header, nav, main, footer, aside, [role="banner"], [role="navigation"], [role="main"], [role="contentinfo"], [role="complementary"], [role="search"], [role="form"]'
    );

    landmarks.forEach(el => {
      if (!isVisibleSection(el)) return;
      const name = getSectionName(el);
      if (!name) return;
      const selector = getSelector(el);
      if (seen.has(selector)) return;
      seen.add(selector);

      const rect = el.getBoundingClientRect();
      results.push({
        name,
        selector,
        tagName: el.tagName.toLowerCase(),
        boundingBox: {
          x: Math.round(rect.x + window.scrollX),
          y: Math.round(rect.y + window.scrollY),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        },
      });
    });

    // ===== Strategy 2: Shopify sections =====
    const shopifySections = document.querySelectorAll(
      'section, [data-section-type], [data-section-id], .shopify-section'
    );

    shopifySections.forEach(el => {
      if (!isVisibleSection(el)) return;
      const name = getSectionName(el);
      if (!name) return;
      const selector = getSelector(el);
      if (seen.has(selector)) return;
      seen.add(selector);

      const rect = el.getBoundingClientRect();
      results.push({
        name,
        selector,
        tagName: el.tagName.toLowerCase(),
        boundingBox: {
          x: Math.round(rect.x + window.scrollX),
          y: Math.round(rect.y + window.scrollY),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        },
      });
    });

    // ===== Strategy 3: Large divs with meaningful IDs/classes =====
    const divs = document.querySelectorAll('div[id], div[class]');
    divs.forEach(el => {
      if (!isVisibleSection(el)) return;
      const rect = el.getBoundingClientRect();
      // Only consider divs that span at least 60% of the viewport width
      // and are at least 80px tall — likely to be visual sections
      if (rect.width < window.innerWidth * 0.6 || rect.height < 80) return;

      const name = getSectionName(el);
      if (!name) return;
      const selector = getSelector(el);
      if (seen.has(selector)) return;
      seen.add(selector);

      results.push({
        name,
        selector,
        tagName: el.tagName.toLowerCase(),
        boundingBox: {
          x: Math.round(rect.x + window.scrollX),
          y: Math.round(rect.y + window.scrollY),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        },
      });
    });

    // Sort by vertical position on the page (top to bottom)
    results.sort((a, b) => a.boundingBox.y - b.boundingBox.y);

    // Deduplicate overlapping sections: if two sections overlap heavily,
    // keep the more specific (smaller) one
    const filtered = [];
    for (const sec of results) {
      const isDuplicate = filtered.some(existing => {
        // Check if names are the same
        if (existing.name === sec.name) return true;
        // Check if one contains the other
        const overlapY = Math.max(0,
          Math.min(existing.boundingBox.y + existing.boundingBox.height, sec.boundingBox.y + sec.boundingBox.height) -
          Math.max(existing.boundingBox.y, sec.boundingBox.y)
        );
        const smallerHeight = Math.min(existing.boundingBox.height, sec.boundingBox.height);
        return smallerHeight > 0 && overlapY / smallerHeight > 0.8;
      });
      if (!isDuplicate) filtered.push(sec);
    }

    return filtered;
  });

  return sections;
}

/**
 * Capture a screenshot of a page section.
 * Returns a base64-encoded JPEG.
 */
async function captureSectionScreenshot(page, section) {
  try {
    const { boundingBox } = section;
    if (!boundingBox || boundingBox.width < 50 || boundingBox.height < 30) return null;

    // Scroll to make sure the section is in view
    await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (el) el.scrollIntoView({ block: 'center', behavior: 'instant' });
    }, section.selector).catch(() => {});

    await new Promise(resolve => setTimeout(resolve, 300));

    // Get updated position after scroll
    const box = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return {
        x: Math.max(0, Math.round(rect.x)),
        y: Math.max(0, Math.round(rect.y)),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      };
    }, section.selector).catch(() => null);

    if (!box || box.width < 50 || box.height < 30) return null;

    const viewport = await page.evaluate(() => ({
      width: window.innerWidth,
      height: window.innerHeight,
    }));

    // Clip to viewport bounds
    const clipWidth = Math.min(box.width, viewport.width - box.x);
    const clipHeight = Math.min(box.height, viewport.height - box.y, 800); // cap height to avoid huge images

    if (clipWidth < 50 || clipHeight < 30) return null;

    const screenshot = await page.screenshot({
      type: 'jpeg',
      quality: 70,
      encoding: 'base64',
      clip: {
        x: box.x,
        y: box.y,
        width: clipWidth,
        height: clipHeight,
      },
    });

    return screenshot;
  } catch (error) {
    console.error(`Screenshot error for section "${section.name}":`, error.message);
    return null;
  }
}

/**
 * Map violations to their parent sections.
 * Checks if each violation's element is a DOM descendant of a section element.
 * Assigns sectionId and sectionName to each violation.
 */
async function mapViolationsToSections(page, violations, sections) {
  if (!sections.length || !violations.length) return;

  // Build a mapping: for each violation selector, find which section contains it
  const sectionSelectors = sections.map(s => s.selector);

  const mapping = await page.evaluate((violationSelectors, sectionSels) => {
    const results = {};

    for (const vSel of violationSelectors) {
      if (!vSel) continue;
      try {
        const el = document.querySelector(vSel);
        if (!el) continue;

        // Walk up the DOM tree and find the first matching section
        let current = el;
        while (current && current !== document.body) {
          for (let i = 0; i < sectionSels.length; i++) {
            try {
              const sectionEl = document.querySelector(sectionSels[i]);
              if (sectionEl && sectionEl.contains(el)) {
                results[vSel] = i;
                current = null; // break outer loop
                break;
              }
            } catch { /* skip invalid selectors */ }
          }
          if (current) current = current.parentElement;
        }
      } catch { /* skip invalid selectors */ }
    }

    return results;
  }, violations.map(v => v.element?.selector).filter(Boolean), sectionSelectors).catch(() => ({}));

  // Apply the mapping to violations
  for (const violation of violations) {
    const sel = violation.element?.selector;
    if (sel && mapping[sel] !== undefined) {
      const sectionIndex = mapping[sel];
      const section = sections[sectionIndex];
      violation.sectionId = `section-${sectionIndex}`;
      violation.sectionName = section.name;
    } else {
      violation.sectionId = 'section-other';
      violation.sectionName = 'Other / Page-Level';
    }
  }
}

module.exports = {
  detectPageSections,
  captureSectionScreenshot,
  mapViolationsToSections,
};
