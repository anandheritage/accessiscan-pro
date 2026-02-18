/**
 * Engine 2: Lighthouse
 * Uses the Lighthouse Node API for accessibility audits.
 * Strongest at: color contrast, document structure, meta tags, tab order.
 */

// Map Lighthouse audit IDs to WCAG criteria
const LH_AUDIT_WCAG_MAP = {
  'accesskeys': '2.1.1',
  'aria-allowed-attr': '4.1.2',
  'aria-allowed-role': '4.1.2',
  'aria-command-name': '4.1.2',
  'aria-dialog-name': '4.1.2',
  'aria-hidden-body': '4.1.2',
  'aria-hidden-focus': '4.1.2',
  'aria-input-field-name': '4.1.2',
  'aria-meter-name': '4.1.2',
  'aria-progressbar-name': '4.1.2',
  'aria-required-attr': '4.1.2',
  'aria-required-children': '4.1.2',
  'aria-required-parent': '4.1.2',
  'aria-roles': '4.1.2',
  'aria-toggle-field-name': '4.1.2',
  'aria-tooltip-name': '4.1.2',
  'aria-treeitem-name': '4.1.2',
  'aria-valid-attr': '4.1.2',
  'aria-valid-attr-value': '4.1.2',
  'button-name': '4.1.2',
  'bypass': '2.4.1',
  'color-contrast': '1.4.3',
  'definition-list': '1.3.1',
  'dlitem': '1.3.1',
  'document-title': '2.4.2',
  'duplicate-id-active': '4.1.1',
  'duplicate-id-aria': '4.1.1',
  'form-field-multiple-labels': '1.3.1',
  'frame-title': '2.4.1',
  'heading-order': '1.3.1',
  'html-has-lang': '3.1.1',
  'html-lang-valid': '3.1.1',
  'html-xml-lang-mismatch': '3.1.1',
  'image-alt': '1.1.1',
  'image-redundant-alt': '1.1.1',
  'input-button-name': '4.1.2',
  'input-image-alt': '1.1.1',
  'label': '1.3.1',
  'link-name': '2.4.4',
  'link-in-text-block': '1.4.1',
  'list': '1.3.1',
  'listitem': '1.3.1',
  'meta-refresh': '2.2.1',
  'meta-viewport': '1.4.4',
  'object-alt': '1.1.1',
  'select-name': '1.3.1',
  'skip-link': '2.4.1',
  'tabindex': '2.4.3',
  'table-duplicate-name': '1.3.1',
  'table-fake-caption': '1.3.1',
  'td-has-header': '1.3.1',
  'td-headers-attr': '1.3.1',
  'th-has-data-cells': '1.3.1',
  'valid-lang': '3.1.2',
  'video-caption': '1.2.2',
};

// Map Lighthouse score to severity
function mapLighthouseSeverity(score, weight) {
  if (score === 0 && weight >= 3) return 'critical';
  if (score === 0) return 'major';
  if (score !== null && score < 1) return 'minor';
  return 'best_practice';
}

async function runLighthouseEngine(url, port, onProgress) {
  if (onProgress) onProgress('Running Lighthouse accessibility audit...');

  try {
    // Dynamic import for lighthouse (ESM module)
    const lighthouse = (await import('lighthouse')).default;

    const result = await lighthouse(url, {
      port,
      onlyCategories: ['accessibility'],
      output: 'json',
      logLevel: 'error',
      formFactor: 'desktop',
      screenEmulation: { disabled: true },
      throttling: {
        cpuSlowdownMultiplier: 1,
        downloadThroughputKbps: 0,
        uploadThroughputKbps: 0,
        requestLatencyMs: 0,
      },
    });

    const lhr = result?.lhr;
    if (!lhr) {
      return {
        engine: 'lighthouse',
        violations: [],
        summary: { violations: 0, passes: 0, score: 0 },
        error: 'Lighthouse returned no results',
      };
    }

    const violations = [];
    const accessibilityAudits = lhr.audits || {};
    let passes = 0;

    for (const [auditId, audit] of Object.entries(accessibilityAudits)) {
      // Skip non-applicable or informational audits
      if (!audit || audit.scoreDisplayMode === 'notApplicable' || audit.scoreDisplayMode === 'informative') {
        continue;
      }

      if (audit.score === 1) {
        passes++;
        continue;
      }

      // Failed or partially failed audit
      if (audit.score !== null && audit.score < 1) {
        const items = audit.details?.items || [];

        if (items.length === 0) {
          violations.push({
            engine: 'lighthouse',
            ruleId: auditId,
            wcagCriterion: LH_AUDIT_WCAG_MAP[auditId] || null,
            severity: mapLighthouseSeverity(audit.score, audit.weight || 1),
            element: { selector: '', html: '' },
            message: audit.description || '',
            help: audit.title || '',
            helpUrl: '',
            tags: [],
          });
        } else {
          for (const item of items) {
            violations.push({
              engine: 'lighthouse',
              ruleId: auditId,
              wcagCriterion: LH_AUDIT_WCAG_MAP[auditId] || null,
              severity: mapLighthouseSeverity(audit.score, audit.weight || 1),
              element: {
                selector: item.node?.selector || '',
                html: item.node?.snippet || '',
              },
              message: audit.description || '',
              help: audit.title || '',
              helpUrl: '',
              tags: [],
            });
          }
        }
      }
    }

    const accessibilityScore = lhr.categories?.accessibility?.score || 0;

    return {
      engine: 'lighthouse',
      violations,
      summary: {
        violations: violations.length,
        passes,
        score: Math.round(accessibilityScore * 100),
        total: violations.length + passes,
      },
    };
  } catch (error) {
    console.error('Lighthouse engine error:', error.message);
    return {
      engine: 'lighthouse',
      violations: [],
      summary: { violations: 0, passes: 0, score: 0, total: 0 },
      error: error.message,
    };
  }
}

module.exports = { runLighthouseEngine };
