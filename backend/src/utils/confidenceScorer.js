/**
 * Confidence Scorer
 * Assigns confidence levels based on how many engines detected the same issue.
 */

const CONFIDENCE_LEVELS = {
  CONFIRMED: 'confirmed',     // 3/3 or 2/3 engines + critical severity
  LIKELY: 'likely',           // 2/3 engines
  NEEDS_REVIEW: 'needs_review' // 1/3 engine only
};

/**
 * Calculate confidence based on engine agreement and severity.
 */
function calculateConfidence(detectedBy, severity) {
  const engineCount = detectedBy.length;

  if (engineCount >= 3) return CONFIDENCE_LEVELS.CONFIRMED;
  if (engineCount === 2) {
    // 2 engines agree — confirmed if critical, otherwise likely
    return severity === 'critical' ? CONFIDENCE_LEVELS.CONFIRMED : CONFIDENCE_LEVELS.LIKELY;
  }
  // Single engine detection
  if (severity === 'critical') return CONFIDENCE_LEVELS.LIKELY;
  return CONFIDENCE_LEVELS.NEEDS_REVIEW;
}

/**
 * Get display info for a confidence level.
 */
function getConfidenceDisplay(confidence, engineCount) {
  switch (confidence) {
    case CONFIDENCE_LEVELS.CONFIRMED:
      return {
        label: `Confirmed (${engineCount}/3 engines)`,
        shortLabel: 'Confirmed',
        color: 'red',
        description: 'Multiple testing engines agree this is a real accessibility issue. Fix this.'
      };
    case CONFIDENCE_LEVELS.LIKELY:
      return {
        label: `Likely Issue (${engineCount}/3 engines)`,
        shortLabel: 'Likely',
        color: 'orange',
        description: 'This is very likely a real issue based on engine analysis.'
      };
    case CONFIDENCE_LEVELS.NEEDS_REVIEW:
      return {
        label: `Needs Review (${engineCount}/3 engines)`,
        shortLabel: 'Needs Review',
        color: 'yellow',
        description: 'Only one engine flagged this. Please verify manually.'
      };
    default:
      return {
        label: 'Unknown',
        shortLabel: 'Unknown',
        color: 'gray',
        description: ''
      };
  }
}

/**
 * Merge severity from multiple engines — take the highest.
 */
function mergeSeverity(severities) {
  const order = ['critical', 'serious', 'major', 'moderate', 'minor', 'best_practice'];
  for (const level of order) {
    if (severities.includes(level)) return level;
  }
  return 'minor';
}

module.exports = { CONFIDENCE_LEVELS, calculateConfidence, getConfidenceDisplay, mergeSeverity };
