/**
 * Engine 4: Shopify/Ecommerce-Specific Checks
 * Custom Puppeteer checks for common Shopify accessibility issues.
 */

async function runShopifyEngine(page, onProgress) {
  if (onProgress) onProgress('Running Shopify ecommerce checks...');

  const violations = [];

  try {
    // Check 1: Product images with missing or filename-based alt text
    const imageIssues = await page.evaluate(() => {
      const issues = [];
      const images = document.querySelectorAll('img');
      const filenamePattern = /^(IMG|DSC|DSCN|DSCF|P\d|photo|image|screenshot|screen[\s_-]?shot|pic|picture|untitled|undefined|null|none|\d+)\b/i;
      const extensionPattern = /\.(jpg|jpeg|png|gif|webp|svg|bmp|tiff|avif)$/i;

      images.forEach((img) => {
        const alt = img.getAttribute('alt');
        const src = img.getAttribute('src') || '';
        const isVisible = img.offsetWidth > 0 && img.offsetHeight > 0;
        const isDecorative = alt === '' && (img.getAttribute('role') === 'presentation' || img.getAttribute('role') === 'none');

        if (!isVisible || isDecorative) return;

        if (alt === null || alt === undefined) {
          issues.push({
            type: 'missing_alt',
            selector: getSelector(img),
            html: img.outerHTML.substring(0, 200),
            src,
          });
        } else if (alt && (filenamePattern.test(alt) || extensionPattern.test(alt))) {
          issues.push({
            type: 'filename_alt',
            selector: getSelector(img),
            html: img.outerHTML.substring(0, 200),
            alt,
            src,
          });
        } else if (alt && alt.length > 150) {
          issues.push({
            type: 'long_alt',
            selector: getSelector(img),
            html: img.outerHTML.substring(0, 200),
            alt,
          });
        }
      });

      function getSelector(el) {
        if (el.id) return `#${el.id}`;
        const parts = [];
        while (el && el.nodeType === 1) {
          let selector = el.tagName.toLowerCase();
          if (el.id) { parts.unshift(`#${el.id}`); break; }
          if (el.className && typeof el.className === 'string') {
            const classes = el.className.trim().split(/\s+/).slice(0, 2).join('.');
            if (classes) selector += `.${classes}`;
          }
          const parent = el.parentElement;
          if (parent) {
            const siblings = Array.from(parent.children).filter(c => c.tagName === el.tagName);
            if (siblings.length > 1) {
              const idx = siblings.indexOf(el) + 1;
              selector += `:nth-child(${idx})`;
            }
          }
          parts.unshift(selector);
          el = el.parentElement;
        }
        return parts.join(' > ');
      }

      return issues;
    });

    for (const issue of imageIssues) {
      if (issue.type === 'missing_alt') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-image-missing-alt',
          wcagCriterion: '1.1.1',
          severity: 'critical',
          element: { selector: issue.selector, html: issue.html },
          message: 'Product/page image is missing alt text entirely.',
          help: 'Add descriptive alt text to this image',
          helpUrl: '',
          tags: ['shopify', 'ecommerce'],
        });
      } else if (issue.type === 'filename_alt') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-image-filename-alt',
          wcagCriterion: '1.1.1',
          severity: 'major',
          element: { selector: issue.selector, html: issue.html },
          message: `Image alt text appears to be a filename: "${issue.alt}". This is not helpful for screen reader users.`,
          help: 'Replace filename-based alt text with a meaningful description',
          helpUrl: '',
          tags: ['shopify', 'ecommerce'],
        });
      } else if (issue.type === 'long_alt') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-image-long-alt',
          wcagCriterion: '1.1.1',
          severity: 'minor',
          element: { selector: issue.selector, html: issue.html },
          message: `Image alt text is very long (${issue.alt.length} characters). Keep alt text concise.`,
          help: 'Shorten the alt text to a brief, descriptive phrase',
          helpUrl: '',
          tags: ['shopify', 'ecommerce'],
        });
      }
    }

    // Check 2: Add to Cart / Buy button accessibility
    const buttonIssues = await page.evaluate(() => {
      const issues = [];
      const buttons = document.querySelectorAll('button, [role="button"], input[type="submit"]');

      buttons.forEach((btn) => {
        const text = (btn.textContent || '').trim().toLowerCase();
        const ariaLabel = btn.getAttribute('aria-label') || '';
        const isCartButton = text.includes('add to cart') || text.includes('buy') || text.includes('add to bag') ||
                            ariaLabel.toLowerCase().includes('add to cart') || ariaLabel.toLowerCase().includes('buy');

        if (!isCartButton) return;

        // Check if disabled but no aria-disabled
        if (btn.disabled && !btn.hasAttribute('aria-disabled')) {
          issues.push({
            type: 'cart_button_disabled_no_aria',
            selector: getSelector(btn),
            html: btn.outerHTML.substring(0, 200),
          });
        }
      });

      function getSelector(el) {
        if (el.id) return `#${el.id}`;
        let selector = el.tagName.toLowerCase();
        if (el.className && typeof el.className === 'string') {
          const classes = el.className.trim().split(/\s+/).slice(0, 2).join('.');
          if (classes) selector += `.${classes}`;
        }
        return selector;
      }

      return issues;
    });

    for (const issue of buttonIssues) {
      violations.push({
        engine: 'shopify',
        ruleId: 'shopify-cart-button-disabled',
        wcagCriterion: '4.1.2',
        severity: 'major',
        element: { selector: issue.selector, html: issue.html },
        message: 'Add to Cart button is disabled but does not communicate this to screen readers.',
        help: 'Add aria-disabled="true" to disabled cart buttons',
        helpUrl: '',
        tags: ['shopify', 'ecommerce'],
      });
    }

    // Check 3: Navigation and menu accessibility
    const navIssues = await page.evaluate(() => {
      const issues = [];
      const nav = document.querySelector('nav, [role="navigation"]');

      if (!nav) {
        issues.push({ type: 'no_nav_landmark', selector: 'body', html: '' });
      } else {
        const ariaLabel = nav.getAttribute('aria-label') || nav.getAttribute('aria-labelledby');
        if (!ariaLabel) {
          issues.push({
            type: 'nav_no_label',
            selector: nav.id ? `#${nav.id}` : 'nav',
            html: nav.outerHTML.substring(0, 200),
          });
        }

        // Check for dropdown menus without proper ARIA
        const dropdowns = nav.querySelectorAll('[class*="dropdown"], [class*="submenu"], [class*="mega-menu"]');
        dropdowns.forEach((dd) => {
          const trigger = dd.previousElementSibling || dd.parentElement;
          if (trigger && !trigger.hasAttribute('aria-expanded') && !trigger.hasAttribute('aria-haspopup')) {
            issues.push({
              type: 'dropdown_no_aria',
              selector: trigger.id ? `#${trigger.id}` : trigger.tagName.toLowerCase(),
              html: trigger.outerHTML.substring(0, 200),
            });
          }
        });
      }

      return issues;
    });

    for (const issue of navIssues) {
      if (issue.type === 'no_nav_landmark') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-no-nav-landmark',
          wcagCriterion: '1.3.1',
          severity: 'major',
          element: { selector: issue.selector, html: issue.html },
          message: 'Page has no navigation landmark. Screen reader users cannot easily find the main menu.',
          help: 'Wrap the main menu in a <nav> element',
          tags: ['shopify', 'ecommerce'],
        });
      } else if (issue.type === 'nav_no_label') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-nav-no-label',
          wcagCriterion: '1.3.1',
          severity: 'minor',
          element: { selector: issue.selector, html: issue.html },
          message: 'Navigation element has no accessible label to distinguish it from other nav elements.',
          help: 'Add aria-label="Main navigation" to the nav element',
          tags: ['shopify', 'ecommerce'],
        });
      } else if (issue.type === 'dropdown_no_aria') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-dropdown-no-aria',
          wcagCriterion: '4.1.2',
          severity: 'major',
          element: { selector: issue.selector, html: issue.html },
          message: 'Dropdown menu trigger does not have aria-expanded or aria-haspopup attributes.',
          help: 'Add aria-haspopup="true" and aria-expanded="false/true" to dropdown triggers',
          tags: ['shopify', 'ecommerce'],
        });
      }
    }

    // Check 4: Sliders/Carousels
    const sliderIssues = await page.evaluate(() => {
      const issues = [];
      const sliders = document.querySelectorAll(
        '[class*="slider"], [class*="carousel"], [class*="swiper"], [class*="slick"], [class*="slideshow"], [class*="flickity"]'
      );

      sliders.forEach((slider) => {
        const hasPauseBtn = slider.querySelector('[class*="pause"], [aria-label*="pause"], [aria-label*="stop"]');
        const hasAutoplay = slider.querySelector('[data-autoplay], [data-auto-play]') ||
                           slider.hasAttribute('data-autoplay') ||
                           slider.hasAttribute('data-auto-play');
        const ariaLive = slider.getAttribute('aria-live');
        const role = slider.getAttribute('role');

        if (!hasPauseBtn) {
          issues.push({
            type: 'slider_no_pause',
            selector: slider.id ? `#${slider.id}` : slider.className ? `.${slider.className.split(' ')[0]}` : 'div',
            html: '',
          });
        }

        if (!ariaLive && !role) {
          issues.push({
            type: 'slider_no_aria',
            selector: slider.id ? `#${slider.id}` : slider.className ? `.${slider.className.split(' ')[0]}` : 'div',
            html: '',
          });
        }
      });

      return issues;
    });

    for (const issue of sliderIssues) {
      if (issue.type === 'slider_no_pause') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-slider-no-pause',
          wcagCriterion: '2.2.2',
          severity: 'major',
          element: { selector: issue.selector, html: issue.html },
          message: 'Slider/carousel does not have a visible pause button.',
          help: 'Add a pause/play button so users can stop auto-advancing slides',
          tags: ['shopify', 'ecommerce'],
        });
      } else if (issue.type === 'slider_no_aria') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-slider-no-aria',
          wcagCriterion: '4.1.2',
          severity: 'minor',
          element: { selector: issue.selector, html: issue.html },
          message: 'Slider/carousel does not have proper ARIA attributes for screen readers.',
          help: 'Add role="region" and aria-label to the slider container',
          tags: ['shopify', 'ecommerce'],
        });
      }
    }

    // Check 5: Third-party widget detection
    const widgetIssues = await page.evaluate(() => {
      const issues = [];
      const scripts = Array.from(document.querySelectorAll('script[src]'));

      const knownWidgets = [
        { pattern: /tidio/i, name: 'Tidio Chat' },
        { pattern: /tawk/i, name: 'Tawk.to Chat' },
        { pattern: /zendesk|zopim/i, name: 'Zendesk Chat' },
        { pattern: /intercom/i, name: 'Intercom' },
        { pattern: /drift/i, name: 'Drift Chat' },
        { pattern: /crisp/i, name: 'Crisp Chat' },
        { pattern: /judge\.me/i, name: 'Judge.me Reviews' },
        { pattern: /yotpo/i, name: 'Yotpo Reviews' },
        { pattern: /stamped/i, name: 'Stamped.io Reviews' },
        { pattern: /loox/i, name: 'Loox Reviews' },
        { pattern: /privy/i, name: 'Privy Popups' },
        { pattern: /wheelio|spin/i, name: 'Spin Wheel Popup' },
        { pattern: /klaviyo/i, name: 'Klaviyo Forms' },
        { pattern: /omnisend/i, name: 'Omnisend Popups' },
      ];

      scripts.forEach((script) => {
        const src = script.getAttribute('src') || '';
        for (const widget of knownWidgets) {
          if (widget.pattern.test(src)) {
            issues.push({ type: 'third_party_widget', name: widget.name, src });
          }
        }
      });

      // Also check for iframes from known widgets
      const iframes = document.querySelectorAll('iframe');
      iframes.forEach((iframe) => {
        const src = iframe.getAttribute('src') || '';
        const title = iframe.getAttribute('title');
        if (!title) {
          issues.push({
            type: 'iframe_no_title',
            selector: iframe.id ? `#${iframe.id}` : 'iframe',
            html: iframe.outerHTML.substring(0, 200),
            src,
          });
        }
      });

      return issues;
    });

    for (const issue of widgetIssues) {
      if (issue.type === 'third_party_widget') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-third-party-widget',
          wcagCriterion: null,
          severity: 'minor',
          element: { selector: 'script', html: '' },
          message: `Third-party widget detected: ${issue.name}. These often have accessibility issues that you cannot control.`,
          help: `Review the accessibility of ${issue.name} or contact their support for an accessible version`,
          tags: ['shopify', 'ecommerce', 'third-party'],
        });
      } else if (issue.type === 'iframe_no_title') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-iframe-no-title',
          wcagCriterion: '2.4.1',
          severity: 'major',
          element: { selector: issue.selector, html: issue.html },
          message: 'An iframe on the page does not have a title attribute.',
          help: 'Add a title attribute to the iframe describing its content',
          tags: ['shopify', 'ecommerce'],
        });
      }
    }

    // Check 6: Skip-to-content link
    const skipLinkIssue = await page.evaluate(() => {
      const firstLink = document.querySelector('a[href="#content"], a[href="#main"], a[href="#MainContent"], a.skip-link, a.skip-to-content, a[class*="skip"]');
      if (!firstLink) {
        return { missing: true };
      }
      return { missing: false };
    });

    if (skipLinkIssue.missing) {
      violations.push({
        engine: 'shopify',
        ruleId: 'shopify-no-skip-link',
        wcagCriterion: '2.4.1',
        severity: 'major',
        element: { selector: 'body', html: '' },
        message: 'Page does not have a "Skip to content" link for keyboard users.',
        help: 'Add a skip-to-content link as the first focusable element on the page',
        tags: ['shopify', 'ecommerce'],
      });
    }

    // Check 7: Focus visibility
    const focusIssues = await page.evaluate(() => {
      const style = document.createElement('style');
      style.textContent = '* { transition: none !important; animation: none !important; }';
      document.head.appendChild(style);

      const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, [tabindex]');
      let noFocusStyleCount = 0;

      // We can only check inline styles and computed styles
      interactiveElements.forEach((el) => {
        const styles = window.getComputedStyle(el);
        const outline = styles.getPropertyValue('outline');
        const outlineStyle = styles.getPropertyValue('outline-style');
        if (outlineStyle === 'none' || outline === 'none' || outline === '0') {
          noFocusStyleCount++;
        }
      });

      document.head.removeChild(style);

      return { noFocusStyleCount, total: interactiveElements.length };
    });

    if (focusIssues.noFocusStyleCount > focusIssues.total * 0.5 && focusIssues.total > 5) {
      violations.push({
        engine: 'shopify',
        ruleId: 'shopify-focus-hidden',
        wcagCriterion: '2.4.7',
        severity: 'critical',
        element: { selector: '*', html: '' },
        message: `Many interactive elements (${focusIssues.noFocusStyleCount}/${focusIssues.total}) have their focus outline removed. Keyboard users cannot see where they are on the page.`,
        help: 'Remove CSS that hides focus outlines (outline: none) and ensure all interactive elements show a visible focus indicator',
        tags: ['shopify', 'ecommerce'],
      });
    }

    // ============================================================
    // Check 8: Heading Structure & Hierarchy (Critical for ADA)
    // ============================================================
    const headingIssues = await page.evaluate(() => {
      const issues = [];
      const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));

      // --- 8a: Multiple H1 tags ---
      const h1s = headings.filter(h => h.tagName === 'H1');
      if (h1s.length > 1) {
        h1s.forEach((h1, idx) => {
          if (idx === 0) return; // first H1 is fine
          issues.push({
            type: 'multiple_h1',
            selector: getSelector(h1),
            html: h1.outerHTML.substring(0, 200),
            text: h1.textContent.trim().substring(0, 100),
            count: h1s.length,
          });
        });
      }

      // --- 8b: Missing H1 entirely ---
      if (h1s.length === 0) {
        issues.push({
          type: 'no_h1',
          selector: 'body',
          html: '',
          text: '',
        });
      }

      // --- 8c: Heading level skips (e.g., H1 → H3, H2 → H5) ---
      let prevLevel = 0;
      for (const heading of headings) {
        const level = parseInt(heading.tagName.charAt(1));
        if (prevLevel > 0 && level > prevLevel + 1) {
          issues.push({
            type: 'heading_skip',
            selector: getSelector(heading),
            html: heading.outerHTML.substring(0, 200),
            text: heading.textContent.trim().substring(0, 100),
            prevLevel,
            currentLevel: level,
          });
        }
        prevLevel = level;
      }

      // --- 8d: Empty headings ---
      for (const heading of headings) {
        const text = heading.textContent.trim();
        const hasImage = heading.querySelector('img, svg');
        if (!text && !hasImage) {
          issues.push({
            type: 'empty_heading',
            selector: getSelector(heading),
            html: heading.outerHTML.substring(0, 200),
            level: heading.tagName,
          });
        }
      }

      // --- 8e: Very long heading text (should be concise) ---
      for (const heading of headings) {
        const text = heading.textContent.trim();
        if (text.length > 200) {
          issues.push({
            type: 'long_heading',
            selector: getSelector(heading),
            html: heading.outerHTML.substring(0, 200),
            text: text.substring(0, 100) + '...',
            length: text.length,
          });
        }
      }

      // --- 8f: Hidden headings that could confuse screen readers ---
      for (const heading of headings) {
        const style = window.getComputedStyle(heading);
        const isHiddenVisually = style.display === 'none' || style.visibility === 'hidden';
        const hasAriaHidden = heading.getAttribute('aria-hidden') === 'true';
        const text = heading.textContent.trim();
        // Hidden from everyone is ok; hidden visually but not from screen readers (sr-only) is ok
        // But aria-hidden while still visible is bad
        if (hasAriaHidden && !isHiddenVisually && text) {
          issues.push({
            type: 'heading_aria_hidden',
            selector: getSelector(heading),
            html: heading.outerHTML.substring(0, 200),
            text: text.substring(0, 100),
            level: heading.tagName,
          });
        }
      }

      // --- 8g: Paragraphs/divs styled as headings (bold + large font) ---
      const textElements = document.querySelectorAll('p, div, span');
      let fakeHeadingCount = 0;
      textElements.forEach((el) => {
        if (fakeHeadingCount >= 5) return; // limit checks
        const text = el.textContent.trim();
        if (text.length < 3 || text.length > 120) return;
        if (el.closest('h1, h2, h3, h4, h5, h6, button, a, label, nav, footer')) return;

        const style = window.getComputedStyle(el);
        const fontSize = parseFloat(style.fontSize);
        const fontWeight = parseInt(style.fontWeight) || (style.fontWeight === 'bold' ? 700 : 400);
        const isBlock = style.display === 'block' || style.display === 'flex';

        // Looks like a heading: large text + bold + short content + block element
        if (fontSize >= 22 && fontWeight >= 600 && isBlock && text.length <= 80
            && el.children.length <= 2) {
          issues.push({
            type: 'fake_heading',
            selector: getSelector(el),
            html: el.outerHTML.substring(0, 200),
            text: text.substring(0, 100),
            fontSize: Math.round(fontSize),
            fontWeight,
          });
          fakeHeadingCount++;
        }
      });

      function getSelector(el) {
        if (el.id) return `#${el.id}`;
        const parts = [];
        let current = el;
        while (current && current.nodeType === 1 && parts.length < 4) {
          let selector = current.tagName.toLowerCase();
          if (current.id) { parts.unshift(`#${current.id}`); break; }
          if (current.className && typeof current.className === 'string') {
            const classes = current.className.trim().split(/\s+/).slice(0, 2).join('.');
            if (classes) selector += `.${classes}`;
          }
          const parent = current.parentElement;
          if (parent) {
            const siblings = Array.from(parent.children).filter(c => c.tagName === current.tagName);
            if (siblings.length > 1) {
              const idx = siblings.indexOf(current) + 1;
              selector += `:nth-child(${idx})`;
            }
          }
          parts.unshift(selector);
          current = current.parentElement;
        }
        return parts.join(' > ');
      }

      return issues;
    });

    for (const issue of headingIssues) {
      if (issue.type === 'multiple_h1') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-multiple-h1',
          wcagCriterion: '1.3.1',
          severity: 'major',
          element: { selector: issue.selector, html: issue.html },
          message: `Page has ${issue.count} H1 headings. There should be exactly one H1 per page. Extra H1: "${issue.text}"`,
          help: 'Keep only one H1 heading (the page title). Change others to H2 or lower.',
          tags: ['shopify', 'heading', 'structure'],
        });
      } else if (issue.type === 'no_h1') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-missing-h1',
          wcagCriterion: '1.3.1',
          severity: 'major',
          element: { selector: issue.selector, html: '' },
          message: 'Page does not have an H1 heading. Every page needs a main heading that describes its purpose.',
          help: 'Add an H1 heading at the top of the main content area.',
          tags: ['shopify', 'heading', 'structure'],
        });
      } else if (issue.type === 'heading_skip') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-heading-skip',
          wcagCriterion: '1.3.1',
          severity: 'major',
          element: { selector: issue.selector, html: issue.html },
          message: `Heading level jumps from H${issue.prevLevel} to H${issue.currentLevel} — skips H${issue.prevLevel + 1}. Heading: "${issue.text}"`,
          help: `Change this heading to an H${issue.prevLevel + 1}, or add the missing intermediate heading levels.`,
          tags: ['shopify', 'heading', 'structure'],
        });
      } else if (issue.type === 'empty_heading') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-empty-heading',
          wcagCriterion: '2.4.6',
          severity: 'minor',
          element: { selector: issue.selector, html: issue.html },
          message: `Empty ${issue.level} heading found. Headings must have text content.`,
          help: 'Add descriptive text or remove the empty heading.',
          tags: ['shopify', 'heading', 'structure'],
        });
      } else if (issue.type === 'long_heading') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-long-heading',
          wcagCriterion: '2.4.6',
          severity: 'minor',
          element: { selector: issue.selector, html: issue.html },
          message: `Heading is too long (${issue.length} characters): "${issue.text}". Headings should be concise section titles, not paragraphs.`,
          help: 'Shorten the heading to a brief section title. Move detailed text to the paragraph below it.',
          tags: ['shopify', 'heading', 'structure'],
        });
      } else if (issue.type === 'heading_aria_hidden') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-heading-aria-hidden',
          wcagCriterion: '1.3.1',
          severity: 'major',
          element: { selector: issue.selector, html: issue.html },
          message: `${issue.level} heading "${issue.text}" is marked aria-hidden="true" but still visible on the page. Screen reader users miss this important section heading.`,
          help: 'Remove aria-hidden="true" from this heading so screen reader users can find it.',
          tags: ['shopify', 'heading', 'structure'],
        });
      } else if (issue.type === 'fake_heading') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-fake-heading',
          wcagCriterion: '1.3.1',
          severity: 'major',
          element: { selector: issue.selector, html: issue.html },
          message: `Text "${issue.text}" looks like a heading (${issue.fontSize}px, weight ${issue.fontWeight}) but uses a <p> or <div> instead of a proper heading tag. Screen readers don't recognize it.`,
          help: 'Change this element to a proper heading tag (H2, H3, etc.) instead of styling a paragraph to look like one.',
          tags: ['shopify', 'heading', 'structure'],
        });
      }
    }

    // ============================================================
    // Check 9: Page Structure & Landmarks
    // ============================================================
    const structureIssues = await page.evaluate(() => {
      const issues = [];

      // --- 9a: Missing <main> landmark ---
      const mains = document.querySelectorAll('main, [role="main"]');
      if (mains.length === 0) {
        issues.push({ type: 'no_main', selector: 'body', html: '' });
      } else if (mains.length > 1) {
        Array.from(mains).slice(1).forEach(m => {
          issues.push({
            type: 'multiple_main',
            selector: m.id ? `#${m.id}` : 'main',
            html: '',
          });
        });
      }

      // --- 9b: Missing <header> landmark ---
      const headers = document.querySelectorAll('header, [role="banner"]');
      if (headers.length === 0) {
        issues.push({ type: 'no_header', selector: 'body', html: '' });
      }

      // --- 9c: Missing <footer> landmark ---
      const footers = document.querySelectorAll('footer, [role="contentinfo"]');
      if (footers.length === 0) {
        issues.push({ type: 'no_footer', selector: 'body', html: '' });
      }

      // --- 9d: Multiple nav elements without labels ---
      const navs = document.querySelectorAll('nav, [role="navigation"]');
      if (navs.length > 1) {
        navs.forEach(nav => {
          const label = nav.getAttribute('aria-label') || nav.getAttribute('aria-labelledby');
          if (!label) {
            issues.push({
              type: 'nav_no_label_multi',
              selector: nav.id ? `#${nav.id}` : 'nav',
              html: nav.outerHTML.substring(0, 150),
              navCount: navs.length,
            });
          }
        });
      }

      // --- 9e: Tables used for layout (non-data tables) ---
      const tables = document.querySelectorAll('table');
      tables.forEach(table => {
        const hasHeaders = table.querySelector('th');
        const hasCaption = table.querySelector('caption');
        const role = table.getAttribute('role');
        const isLayoutTable = role === 'presentation' || role === 'none';
        const cells = table.querySelectorAll('td');
        const hasNestedBlocks = table.querySelector('div, p, h1, h2, h3, h4, form, ul, ol');

        // If no headers, no caption, and contains block elements, likely a layout table
        if (!isLayoutTable && !hasHeaders && !hasCaption && hasNestedBlocks && cells.length > 0) {
          issues.push({
            type: 'layout_table',
            selector: table.id ? `#${table.id}` : 'table',
            html: table.outerHTML.substring(0, 200),
            cellCount: cells.length,
          });
        }

        // Data tables missing caption
        if (hasHeaders && !hasCaption && !isLayoutTable) {
          issues.push({
            type: 'table_no_caption',
            selector: table.id ? `#${table.id}` : 'table',
            html: table.outerHTML.substring(0, 200),
          });
        }
      });

      // --- 9f: Content outside landmark regions ---
      const bodyChildren = Array.from(document.body.children);
      let contentOutsideLandmarks = 0;
      const landmarkTags = ['HEADER', 'NAV', 'MAIN', 'ASIDE', 'FOOTER', 'SECTION', 'FORM'];
      const landmarkRoles = ['banner', 'navigation', 'main', 'complementary', 'contentinfo', 'region', 'form', 'search'];

      bodyChildren.forEach(child => {
        if (child.tagName === 'SCRIPT' || child.tagName === 'STYLE' || child.tagName === 'LINK' || child.tagName === 'META' || child.tagName === 'NOSCRIPT') return;
        const isHidden = child.hidden || child.style?.display === 'none' || child.getAttribute('aria-hidden') === 'true';
        if (isHidden) return;
        const isLandmark = landmarkTags.includes(child.tagName) || landmarkRoles.includes(child.getAttribute('role'));
        if (!isLandmark) {
          const text = child.textContent?.trim();
          if (text && text.length > 10) {
            contentOutsideLandmarks++;
          }
        }
      });

      if (contentOutsideLandmarks > 2) {
        issues.push({
          type: 'content_outside_landmarks',
          selector: 'body',
          html: '',
          count: contentOutsideLandmarks,
        });
      }

      // --- 9g: Missing lang on html (double-check) ---
      const htmlLang = document.documentElement.getAttribute('lang');
      if (!htmlLang || htmlLang.trim() === '') {
        issues.push({ type: 'no_lang', selector: 'html', html: '' });
      }

      // --- 9h: Missing document title ---
      if (!document.title || document.title.trim() === '') {
        issues.push({ type: 'no_title', selector: 'head', html: '' });
      }

      return issues;
    });

    for (const issue of structureIssues) {
      if (issue.type === 'no_main') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-no-main-landmark',
          wcagCriterion: '1.3.1',
          severity: 'major',
          element: { selector: issue.selector, html: '' },
          message: 'Page does not have a <main> landmark. Screen reader users cannot jump directly to the main content.',
          help: 'Wrap the main content area in a <main> element.',
          tags: ['shopify', 'structure', 'landmark'],
        });
      } else if (issue.type === 'multiple_main') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-multiple-main',
          wcagCriterion: '1.3.1',
          severity: 'minor',
          element: { selector: issue.selector, html: '' },
          message: 'Page has more than one <main> landmark. There should be exactly one per page.',
          help: 'Remove the extra <main> element and keep only one.',
          tags: ['shopify', 'structure', 'landmark'],
        });
      } else if (issue.type === 'no_header') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-no-header-landmark',
          wcagCriterion: '1.3.1',
          severity: 'minor',
          element: { selector: issue.selector, html: '' },
          message: 'Page does not have a <header> landmark. Screen reader users use landmarks to navigate quickly.',
          help: 'Wrap the site header in a <header> element.',
          tags: ['shopify', 'structure', 'landmark'],
        });
      } else if (issue.type === 'no_footer') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-no-footer-landmark',
          wcagCriterion: '1.3.1',
          severity: 'minor',
          element: { selector: issue.selector, html: '' },
          message: 'Page does not have a <footer> landmark. Screen reader users use landmarks to find footer links and information.',
          help: 'Wrap the footer area in a <footer> element.',
          tags: ['shopify', 'structure', 'landmark'],
        });
      } else if (issue.type === 'nav_no_label_multi') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-nav-no-label-multi',
          wcagCriterion: '1.3.1',
          severity: 'major',
          element: { selector: issue.selector, html: issue.html },
          message: `Page has ${issue.navCount} navigation areas but this one lacks a label. Screen reader users can\'t tell which navigation is which.`,
          help: 'Add aria-label (e.g., "Main navigation", "Footer navigation") to each <nav> element.',
          tags: ['shopify', 'structure', 'landmark'],
        });
      } else if (issue.type === 'layout_table') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-layout-table',
          wcagCriterion: '1.3.1',
          severity: 'minor',
          element: { selector: issue.selector, html: issue.html },
          message: `A table with ${issue.cellCount} cells appears to be used for layout instead of data. Layout tables confuse screen readers which announce row and column information.`,
          help: 'If this table is for layout, add role="presentation". If it\'s a data table, add <th> headers and a <caption>.',
          tags: ['shopify', 'structure', 'table'],
        });
      } else if (issue.type === 'table_no_caption') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-table-no-caption',
          wcagCriterion: '1.3.1',
          severity: 'minor',
          element: { selector: issue.selector, html: issue.html },
          message: 'Data table is missing a caption. Screen reader users need a caption to understand the table\'s purpose.',
          help: 'Add a <caption> element inside the table describing what data it contains.',
          tags: ['shopify', 'structure', 'table'],
        });
      } else if (issue.type === 'content_outside_landmarks') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-content-outside-landmarks',
          wcagCriterion: '1.3.1',
          severity: 'minor',
          element: { selector: 'body', html: '' },
          message: `${issue.count} content blocks are outside any landmark region (header, nav, main, footer). Screen reader users who navigate by landmarks will miss this content.`,
          help: 'Place all visible content inside appropriate landmark elements: <header>, <nav>, <main>, <aside>, or <footer>.',
          tags: ['shopify', 'structure', 'landmark'],
        });
      } else if (issue.type === 'no_lang') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-no-lang',
          wcagCriterion: '3.1.1',
          severity: 'critical',
          element: { selector: 'html', html: '' },
          message: 'Page does not have a language attribute set. Screen readers cannot determine the correct pronunciation.',
          help: 'Add lang="en" to the <html> element for English sites.',
          tags: ['shopify', 'structure', 'language'],
        });
      } else if (issue.type === 'no_title') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-no-title',
          wcagCriterion: '2.4.2',
          severity: 'critical',
          element: { selector: 'head', html: '' },
          message: 'Page does not have a title. Screen readers announce the title first, and it appears in browser tabs.',
          help: 'Add a unique, descriptive <title> for each page. In Shopify, set the SEO title.',
          tags: ['shopify', 'structure'],
        });
      }
    }

    // ============================================================
    // Check 10: Semantic Content Structure
    // ============================================================
    const semanticIssues = await page.evaluate(() => {
      const issues = [];

      // --- 10a: Links wrapping block content (invalid HTML) ---
      const links = document.querySelectorAll('a');
      let blockInLinkCount = 0;
      links.forEach(a => {
        if (blockInLinkCount >= 3) return;
        const hasBlock = a.querySelector('div, p, h1, h2, h3, h4, h5, h6, section, article, ul, ol');
        if (hasBlock) {
          issues.push({
            type: 'block_in_link',
            selector: a.id ? `#${a.id}` : 'a',
            html: a.outerHTML.substring(0, 200),
          });
          blockInLinkCount++;
        }
      });

      // --- 10b: Interactive elements nested inside other interactive elements ---
      const interactives = document.querySelectorAll('a, button');
      let nestedCount = 0;
      interactives.forEach(el => {
        if (nestedCount >= 3) return;
        const parent = el.parentElement;
        if (parent && (parent.tagName === 'A' || parent.tagName === 'BUTTON' ||
            parent.closest('a') || parent.closest('button'))) {
          // Check if the found ancestor is the element itself
          const ancestor = el.tagName === 'A' ? el.closest('button') : el.closest('a');
          if (ancestor && ancestor !== el) {
            issues.push({
              type: 'nested_interactive',
              selector: el.id ? `#${el.id}` : el.tagName.toLowerCase(),
              html: el.outerHTML.substring(0, 200),
              parentTag: ancestor.tagName.toLowerCase(),
            });
            nestedCount++;
          }
        }
      });

      // --- 10c: Using <b> and <i> instead of <strong> and <em> ---
      const bTags = document.querySelectorAll('b');
      const iTags = document.querySelectorAll('i:not([class])'); // exclude icon elements
      if (bTags.length > 3) {
        issues.push({
          type: 'b_instead_of_strong',
          selector: 'b',
          html: '',
          count: bTags.length,
        });
      }

      return issues;
    });

    for (const issue of semanticIssues) {
      if (issue.type === 'block_in_link') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-block-in-link',
          wcagCriterion: '4.1.1',
          severity: 'minor',
          element: { selector: issue.selector, html: issue.html },
          message: 'A link contains block-level elements (div, heading, etc.). This creates invalid HTML that can confuse screen readers.',
          help: 'Restructure so that block elements are outside the link, or use a different approach for the clickable area.',
          tags: ['shopify', 'structure', 'semantic'],
        });
      } else if (issue.type === 'nested_interactive') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-nested-interactive',
          wcagCriterion: '4.1.1',
          severity: 'major',
          element: { selector: issue.selector, html: issue.html },
          message: `A ${issue.parentTag === 'a' ? 'link' : 'button'} is inside another ${issue.parentTag}. Nested interactive elements confuse keyboard users and screen readers.`,
          help: 'Remove the nesting — each interactive element should stand on its own.',
          tags: ['shopify', 'structure', 'semantic'],
        });
      } else if (issue.type === 'b_instead_of_strong') {
        violations.push({
          engine: 'shopify',
          ruleId: 'shopify-b-not-strong',
          wcagCriterion: '1.3.1',
          severity: 'best_practice',
          element: { selector: 'b', html: '' },
          message: `Page uses <b> tags (${issue.count} instances) for bold text instead of <strong>. The <strong> tag conveys semantic importance to screen readers.`,
          help: 'Replace <b> with <strong> for text that is important, not just visually bold.',
          tags: ['shopify', 'structure', 'semantic'],
        });
      }
    }

  } catch (error) {
    console.error('Shopify engine error:', error.message);
  }

  return {
    engine: 'shopify',
    violations,
    summary: {
      violations: violations.length,
      total: violations.length,
    },
  };
}

module.exports = { runShopifyEngine };
