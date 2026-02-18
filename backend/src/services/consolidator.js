/**
 * Consolidation Engine
 * Merges results from all engines, deduplicates, and assigns confidence scores.
 */
const { selectorsMatch, normalizeWcagCriterion } = require('../utils/elementMatcher');
const { calculateConfidence, mergeSeverity } = require('../utils/confidenceScorer');
const { getCriterionInfo } = require('../utils/wcagMapping');

/**
 * Normalize a single violation into our unified format.
 */
function normalizeViolation(violation) {
  return {
    engine: violation.engine,
    ruleId: violation.ruleId,
    wcagCriterion: violation.wcagCriterion || normalizeWcagCriterion(violation.ruleId, violation.engine),
    severity: violation.severity,
    element: {
      selector: violation.element?.selector || '',
      html: violation.element?.html || '',
    },
    message: violation.message || '',
    help: violation.help || '',
    helpUrl: violation.helpUrl || '',
    tags: violation.tags || [],
  };
}

/**
 * Check if two violations are about the same issue on the same element.
 */
function violationsMatch(v1, v2) {
  // Same WCAG criterion on the same element
  if (v1.wcagCriterion && v2.wcagCriterion && v1.wcagCriterion === v2.wcagCriterion) {
    if (selectorsMatch(v1.element.selector, v2.element.selector)) {
      return true;
    }
  }

  // Same rule ID (some rules are shared between axe and lighthouse)
  if (v1.ruleId && v2.ruleId && v1.ruleId === v2.ruleId) {
    if (selectorsMatch(v1.element.selector, v2.element.selector)) {
      return true;
    }
  }

  // Same element with similar message content
  if (selectorsMatch(v1.element.selector, v2.element.selector)) {
    const msg1 = (v1.message + ' ' + v1.help).toLowerCase();
    const msg2 = (v2.message + ' ' + v2.help).toLowerCase();
    // Check for keyword overlap
    const keywords = ['alt', 'contrast', 'label', 'heading', 'link', 'button', 'aria', 'focus', 'lang', 'title', 'landmark', 'navigation', 'table', 'list', 'skip', 'main', 'header', 'footer', 'structure'];
    for (const kw of keywords) {
      if (msg1.includes(kw) && msg2.includes(kw)) return true;
    }
  }

  return false;
}

/**
 * Consolidate violations from all engines into unified results.
 */
function consolidateResults(engineResults) {
  // Collect all normalized violations
  const allViolations = [];
  for (const result of engineResults) {
    for (const violation of result.violations) {
      allViolations.push(normalizeViolation(violation));
    }
  }

  // Group matching violations
  const groups = [];
  const used = new Set();

  for (let i = 0; i < allViolations.length; i++) {
    if (used.has(i)) continue;

    const group = [allViolations[i]];
    used.add(i);

    for (let j = i + 1; j < allViolations.length; j++) {
      if (used.has(j)) continue;
      // Don't match violations from the same engine
      if (allViolations[j].engine === allViolations[i].engine) continue;

      if (violationsMatch(allViolations[i], allViolations[j])) {
        group.push(allViolations[j]);
        used.add(j);
      }
    }

    groups.push(group);
  }

  // Create unified violations from groups
  const unifiedViolations = groups.map((group, index) => {
    const detectedBy = [...new Set(group.map(v => v.engine))];
    const severities = group.map(v => v.severity);
    const mergedSeverity = mergeSeverity(severities);
    const confidence = calculateConfidence(detectedBy, mergedSeverity);

    // Pick the best representation (prefer axe, then lighthouse, then pa11y)
    const primary = group.find(v => v.engine === 'axe') ||
                    group.find(v => v.engine === 'lighthouse') ||
                    group.find(v => v.engine === 'pa11y') ||
                    group[0];

    const wcagCriterion = primary.wcagCriterion || group.find(v => v.wcagCriterion)?.wcagCriterion;
    const criterionInfo = wcagCriterion ? getCriterionInfo(wcagCriterion) : null;

    return {
      id: `v-${String(index + 1).padStart(3, '0')}`,
      wcagCriterion: wcagCriterion || 'unknown',
      wcagLevel: criterionInfo?.level || 'A',
      wcagTitle: criterionInfo?.fullTitle || '',
      principle: criterionInfo?.principleName || 'Unknown',
      confidence,
      detectedBy,
      severity: mergedSeverity,
      element: {
        selector: primary.element.selector,
        html: primary.element.html,
      },
      technical: {
        ruleIds: [...new Set(group.map(v => v.ruleId).filter(Boolean))],
        messages: group.map(v => ({ engine: v.engine, message: v.message })),
        helpUrls: group.map(v => v.helpUrl).filter(Boolean),
        tags: [...new Set(group.flatMap(v => v.tags))],
      },
    };
  });

  // Sort: confirmed first, then by severity
  const severityOrder = { critical: 0, major: 1, minor: 2, best_practice: 3 };
  const confidenceOrder = { confirmed: 0, likely: 1, needs_review: 2 };

  unifiedViolations.sort((a, b) => {
    const confDiff = (confidenceOrder[a.confidence] || 3) - (confidenceOrder[b.confidence] || 3);
    if (confDiff !== 0) return confDiff;
    return (severityOrder[a.severity] || 3) - (severityOrder[b.severity] || 3);
  });

  // Calculate compliance scores
  const complianceScores = calculateComplianceScores(unifiedViolations);

  // Summary by principle
  const principleBreakdown = {};
  for (const v of unifiedViolations) {
    const p = v.principle || 'Unknown';
    if (!principleBreakdown[p]) {
      principleBreakdown[p] = { total: 0, critical: 0, major: 0, minor: 0, best_practice: 0 };
    }
    principleBreakdown[p].total++;
    principleBreakdown[p][v.severity] = (principleBreakdown[p][v.severity] || 0) + 1;
  }

  return {
    violations: unifiedViolations,
    summary: {
      totalViolations: unifiedViolations.length,
      confirmed: unifiedViolations.filter(v => v.confidence === 'confirmed').length,
      likely: unifiedViolations.filter(v => v.confidence === 'likely').length,
      needsReview: unifiedViolations.filter(v => v.confidence === 'needs_review').length,
      bySeverity: {
        critical: unifiedViolations.filter(v => v.severity === 'critical').length,
        major: unifiedViolations.filter(v => v.severity === 'major').length,
        minor: unifiedViolations.filter(v => v.severity === 'minor').length,
        best_practice: unifiedViolations.filter(v => v.severity === 'best_practice').length,
      },
      byLevel: {
        A: unifiedViolations.filter(v => v.wcagLevel === 'A').length,
        AA: unifiedViolations.filter(v => v.wcagLevel === 'AA').length,
        AAA: unifiedViolations.filter(v => v.wcagLevel === 'AAA').length,
      },
      principleBreakdown,
      complianceScores,
      engineSummaries: engineResults.map(r => ({
        engine: r.engine,
        violations: r.summary?.violations || 0,
        passes: r.summary?.passes || 0,
        score: r.summary?.score,
        error: r.error,
      })),
    },
  };
}

/**
 * Calculate AA and AAA compliance scores.
 */
function calculateComplianceScores(violations) {
  const { WCAG_CRITERIA } = require('../utils/wcagMapping');
  const totalCriteria = Object.keys(WCAG_CRITERIA).length;

  // Count unique criteria that have violations
  const failedCriteriaAA = new Set();
  const failedCriteriaAAA = new Set();

  for (const v of violations) {
    if (!v.wcagCriterion || v.wcagCriterion === 'unknown') continue;
    const criterion = WCAG_CRITERIA[v.wcagCriterion];
    if (!criterion) continue;

    // AA includes A + AA levels
    if (criterion.level === 'A' || criterion.level === 'AA') {
      failedCriteriaAA.add(v.wcagCriterion);
    }
    // AAA includes all levels
    failedCriteriaAAA.add(v.wcagCriterion);
  }

  const totalAACriteria = Object.entries(WCAG_CRITERIA).filter(([, c]) => c.level === 'A' || c.level === 'AA').length;
  const totalAAACriteria = totalCriteria;

  const aaScore = Math.max(0, Math.round(((totalAACriteria - failedCriteriaAA.size) / totalAACriteria) * 100));
  const aaaScore = Math.max(0, Math.round(((totalAAACriteria - failedCriteriaAAA.size) / totalAAACriteria) * 100));

  return {
    aa: { score: aaScore, failed: failedCriteriaAA.size, total: totalAACriteria },
    aaa: { score: aaaScore, failed: failedCriteriaAAA.size, total: totalAAACriteria },
  };
}

module.exports = { consolidateResults };
