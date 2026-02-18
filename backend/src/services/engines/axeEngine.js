/**
 * Engine 1: axe-core
 * Uses @axe-core/puppeteer to run accessibility tests.
 * Strongest at: ARIA misuse, form labels, link text, keyboard traps.
 */
const { AxePuppeteer } = require('@axe-core/puppeteer');

// Map axe-core rule IDs to WCAG criteria
const AXE_RULE_WCAG_MAP = {
  'area-alt': '1.1.1',
  'image-alt': '1.1.1',
  'input-image-alt': '1.1.1',
  'img-redundant-alt': '1.1.1',
  'object-alt': '1.1.1',
  'role-img-alt': '1.1.1',
  'svg-img-alt': '1.1.1',
  'color-contrast': '1.4.3',
  'color-contrast-enhanced': '1.4.6',
  'link-in-text-block': '1.4.1',
  'meta-viewport': '1.4.4',
  'meta-viewport-large': '1.4.4',
  'label': '1.3.1',
  'aria-allowed-attr': '4.1.2',
  'aria-allowed-role': '4.1.2',
  'aria-hidden-body': '4.1.2',
  'aria-hidden-focus': '4.1.2',
  'aria-input-field-name': '4.1.2',
  'aria-required-attr': '4.1.2',
  'aria-required-children': '4.1.2',
  'aria-required-parent': '4.1.2',
  'aria-roles': '4.1.2',
  'aria-toggle-field-name': '4.1.2',
  'aria-valid-attr': '4.1.2',
  'aria-valid-attr-value': '4.1.2',
  'button-name': '4.1.2',
  'document-title': '2.4.2',
  'duplicate-id': '4.1.1',
  'duplicate-id-active': '4.1.1',
  'duplicate-id-aria': '4.1.1',
  'form-field-multiple-labels': '1.3.1',
  'frame-title': '2.4.1',
  'html-has-lang': '3.1.1',
  'html-lang-valid': '3.1.1',
  'html-xml-lang-mismatch': '3.1.1',
  'input-button-name': '4.1.2',
  'landmark-banner-is-top-level': '1.3.1',
  'landmark-complementary-is-top-level': '1.3.1',
  'landmark-contentinfo-is-top-level': '1.3.1',
  'landmark-main-is-top-level': '1.3.1',
  'landmark-no-duplicate-banner': '1.3.1',
  'landmark-no-duplicate-contentinfo': '1.3.1',
  'landmark-one-main': '1.3.1',
  'landmark-unique': '1.3.1',
  'link-name': '2.4.4',
  'list': '1.3.1',
  'listitem': '1.3.1',
  'definition-list': '1.3.1',
  'dlitem': '1.3.1',
  'bypass': '2.4.1',
  'heading-order': '1.3.1',
  'empty-heading': '2.4.6',
  'page-has-heading-one': '1.3.1',
  'region': '1.3.1',
  'scope-attr-valid': '1.3.1',
  'select-name': '1.3.1',
  'server-side-image-map': '2.1.1',
  'skip-link': '2.4.1',
  'tabindex': '2.4.3',
  'table-duplicate-name': '1.3.1',
  'td-headers-attr': '1.3.1',
  'th-has-data-cells': '1.3.1',
  'valid-lang': '3.1.2',
  'video-caption': '1.2.2',
  'autocomplete-valid': '1.3.5',
  'avoid-inline-spacing': '1.4.12',
  'target-size': '2.5.5',
  'focus-order-semantics': '2.4.3',
  'frame-tested': '4.1.2',
  'identical-links-same-purpose': '2.4.9',
  'image-redundant-alt': '1.1.1',
  'label-title-only': '1.3.1',
  'meta-refresh': '2.2.1',
  'p-as-heading': '1.3.1',
  'table-fake-caption': '1.3.1',
  'td-has-header': '1.3.1',
};

// Map axe impact to our severity
function mapAxeSeverity(impact) {
  switch (impact) {
    case 'critical': return 'critical';
    case 'serious': return 'major';
    case 'moderate': return 'minor';
    case 'minor': return 'best_practice';
    default: return 'minor';
  }
}

async function runAxeEngine(page, onProgress) {
  if (onProgress) onProgress('Running axe-core accessibility scan...');

  try {
    const results = await new AxePuppeteer(page)
      .withTags([
        'wcag2a', 'wcag2aa', 'wcag2aaa',
        'wcag21a', 'wcag21aa', 'wcag22aa',
        'best-practice', 'section508'
      ])
      .analyze();

    const violations = [];

    for (const violation of results.violations) {
      for (const node of violation.nodes) {
        violations.push({
          engine: 'axe',
          ruleId: violation.id,
          wcagCriterion: AXE_RULE_WCAG_MAP[violation.id] || null,
          severity: mapAxeSeverity(violation.impact),
          element: {
            selector: node.target ? node.target.join(' ') : '',
            html: node.html || '',
          },
          message: violation.description,
          help: violation.help,
          helpUrl: violation.helpUrl,
          tags: violation.tags || [],
        });
      }
    }

    const passes = results.passes.length;
    const incomplete = results.incomplete.length;

    return {
      engine: 'axe',
      violations,
      summary: {
        violations: violations.length,
        passes,
        incomplete,
        total: violations.length + passes + incomplete,
      },
    };
  } catch (error) {
    console.error('axe-core engine error:', error.message);
    return {
      engine: 'axe',
      violations: [],
      summary: { violations: 0, passes: 0, incomplete: 0, total: 0 },
      error: error.message,
    };
  }
}

module.exports = { runAxeEngine };
