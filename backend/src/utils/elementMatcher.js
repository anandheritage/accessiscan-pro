/**
 * Element matcher - normalizes and compares CSS selectors across engines
 * to detect when multiple engines flagged the same element.
 */

/**
 * Normalize a CSS selector for comparison.
 * Different engines produce slightly different selector formats.
 */
function normalizeSelector(selector) {
  if (!selector) return '';
  return selector
    .replace(/\s+/g, ' ')
    .replace(/\s*>\s*/g, ' > ')
    .replace(/\s*\+\s*/g, ' + ')
    .replace(/\s*~\s*/g, ' ~ ')
    .replace(/\[(\w+)="([^"]+)"\]/g, '[$1="$2"]')
    .replace(/:nth-child\((\d+)\)/g, ':nth-child($1)')
    .trim()
    .toLowerCase();
}

/**
 * Extract the target element from a selector (last part).
 */
function getTargetElement(selector) {
  if (!selector) return '';
  const parts = selector.split(/\s*>\s*|\s+/);
  return parts[parts.length - 1]?.trim().toLowerCase() || '';
}

/**
 * Check if two selectors likely refer to the same element.
 * Uses fuzzy matching since different engines produce different selectors.
 */
function selectorsMatch(sel1, sel2) {
  if (!sel1 || !sel2) return false;

  const norm1 = normalizeSelector(sel1);
  const norm2 = normalizeSelector(sel2);

  // Exact match
  if (norm1 === norm2) return true;

  // One contains the other (pa11y often produces longer selectors)
  if (norm1.includes(norm2) || norm2.includes(norm1)) return true;

  // Same target element and similar path
  const target1 = getTargetElement(sel1);
  const target2 = getTargetElement(sel2);
  if (target1 && target1 === target2) {
    // Check if IDs or classes match
    const id1 = extractId(sel1);
    const id2 = extractId(sel2);
    if (id1 && id1 === id2) return true;

    const classes1 = extractClasses(sel1);
    const classes2 = extractClasses(sel2);
    const commonClasses = classes1.filter(c => classes2.includes(c));
    if (commonClasses.length > 0 && commonClasses.length >= Math.min(classes1.length, classes2.length) * 0.5) {
      return true;
    }
  }

  return false;
}

function extractId(selector) {
  const match = selector.match(/#([\w-]+)/);
  return match ? match[1].toLowerCase() : null;
}

function extractClasses(selector) {
  const matches = selector.match(/\.([\w-]+)/g) || [];
  return matches.map(m => m.slice(1).toLowerCase());
}

/**
 * Map a WCAG code from different engines to a normalized criterion ID.
 */
function normalizeWcagCriterion(code, source) {
  if (!code) return null;

  // Already in format like "1.1.1"
  const directMatch = code.match(/(\d+\.\d+\.\d+)/);
  if (directMatch) return directMatch[1];

  // pa11y format: WCAG2AA.Principle1.Guideline1_1.1_1_1.H37
  const pa11yMatch = code.match(/Guideline(\d+)_(\d+)\.(\d+)_(\d+)_(\d+)/);
  if (pa11yMatch) {
    return `${pa11yMatch[1]}.${pa11yMatch[2]}.${pa11yMatch[5]}`;
  }

  // Alternative pa11y format
  const pa11yAlt = code.match(/(\d+)_(\d+)_(\d+)/);
  if (pa11yAlt) {
    return `${pa11yAlt[1]}.${pa11yAlt[2]}.${pa11yAlt[3]}`;
  }

  return null;
}

module.exports = { normalizeSelector, getTargetElement, selectorsMatch, normalizeWcagCriterion, extractId, extractClasses };
