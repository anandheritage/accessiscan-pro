/**
 * Maps WCAG success criteria to human-readable categories and levels.
 * Used to normalize criterion references across all 3 engines.
 */

const WCAG_PRINCIPLES = {
  '1': { name: 'Perceivable', description: 'Information must be presentable to users in ways they can perceive' },
  '2': { name: 'Operable', description: 'User interface components must be operable' },
  '3': { name: 'Understandable', description: 'Information and operation of the UI must be understandable' },
  '4': { name: 'Robust', description: 'Content must be robust enough to be interpreted by assistive technologies' },
};

const WCAG_CRITERIA = {
  '1.1.1': { level: 'A', title: 'Non-text Content', principle: '1', guideline: '1.1' },
  '1.2.1': { level: 'A', title: 'Audio-only and Video-only', principle: '1', guideline: '1.2' },
  '1.2.2': { level: 'A', title: 'Captions (Prerecorded)', principle: '1', guideline: '1.2' },
  '1.2.3': { level: 'A', title: 'Audio Description or Media Alternative', principle: '1', guideline: '1.2' },
  '1.2.4': { level: 'AA', title: 'Captions (Live)', principle: '1', guideline: '1.2' },
  '1.2.5': { level: 'AA', title: 'Audio Description', principle: '1', guideline: '1.2' },
  '1.2.6': { level: 'AAA', title: 'Sign Language', principle: '1', guideline: '1.2' },
  '1.2.7': { level: 'AAA', title: 'Extended Audio Description', principle: '1', guideline: '1.2' },
  '1.2.8': { level: 'AAA', title: 'Media Alternative', principle: '1', guideline: '1.2' },
  '1.2.9': { level: 'AAA', title: 'Audio-only (Live)', principle: '1', guideline: '1.2' },
  '1.3.1': { level: 'A', title: 'Info and Relationships', principle: '1', guideline: '1.3' },
  '1.3.2': { level: 'A', title: 'Meaningful Sequence', principle: '1', guideline: '1.3' },
  '1.3.3': { level: 'A', title: 'Sensory Characteristics', principle: '1', guideline: '1.3' },
  '1.3.4': { level: 'AA', title: 'Orientation', principle: '1', guideline: '1.3' },
  '1.3.5': { level: 'AA', title: 'Identify Input Purpose', principle: '1', guideline: '1.3' },
  '1.3.6': { level: 'AAA', title: 'Identify Purpose', principle: '1', guideline: '1.3' },
  '1.4.1': { level: 'A', title: 'Use of Color', principle: '1', guideline: '1.4' },
  '1.4.2': { level: 'A', title: 'Audio Control', principle: '1', guideline: '1.4' },
  '1.4.3': { level: 'AA', title: 'Contrast (Minimum)', principle: '1', guideline: '1.4' },
  '1.4.4': { level: 'AA', title: 'Resize Text', principle: '1', guideline: '1.4' },
  '1.4.5': { level: 'AA', title: 'Images of Text', principle: '1', guideline: '1.4' },
  '1.4.6': { level: 'AAA', title: 'Contrast (Enhanced)', principle: '1', guideline: '1.4' },
  '1.4.7': { level: 'AAA', title: 'Low or No Background Audio', principle: '1', guideline: '1.4' },
  '1.4.8': { level: 'AAA', title: 'Visual Presentation', principle: '1', guideline: '1.4' },
  '1.4.9': { level: 'AAA', title: 'Images of Text (No Exception)', principle: '1', guideline: '1.4' },
  '1.4.10': { level: 'AA', title: 'Reflow', principle: '1', guideline: '1.4' },
  '1.4.11': { level: 'AA', title: 'Non-text Contrast', principle: '1', guideline: '1.4' },
  '1.4.12': { level: 'AA', title: 'Text Spacing', principle: '1', guideline: '1.4' },
  '1.4.13': { level: 'AA', title: 'Content on Hover or Focus', principle: '1', guideline: '1.4' },
  '2.1.1': { level: 'A', title: 'Keyboard', principle: '2', guideline: '2.1' },
  '2.1.2': { level: 'A', title: 'No Keyboard Trap', principle: '2', guideline: '2.1' },
  '2.1.3': { level: 'AAA', title: 'Keyboard (No Exception)', principle: '2', guideline: '2.1' },
  '2.1.4': { level: 'A', title: 'Character Key Shortcuts', principle: '2', guideline: '2.1' },
  '2.2.1': { level: 'A', title: 'Timing Adjustable', principle: '2', guideline: '2.2' },
  '2.2.2': { level: 'A', title: 'Pause, Stop, Hide', principle: '2', guideline: '2.2' },
  '2.2.3': { level: 'AAA', title: 'No Timing', principle: '2', guideline: '2.2' },
  '2.2.4': { level: 'AAA', title: 'Interruptions', principle: '2', guideline: '2.2' },
  '2.2.5': { level: 'AAA', title: 'Re-authenticating', principle: '2', guideline: '2.2' },
  '2.2.6': { level: 'AAA', title: 'Timeouts', principle: '2', guideline: '2.2' },
  '2.3.1': { level: 'A', title: 'Three Flashes or Below Threshold', principle: '2', guideline: '2.3' },
  '2.3.2': { level: 'AAA', title: 'Three Flashes', principle: '2', guideline: '2.3' },
  '2.3.3': { level: 'AAA', title: 'Animation from Interactions', principle: '2', guideline: '2.3' },
  '2.4.1': { level: 'A', title: 'Bypass Blocks', principle: '2', guideline: '2.4' },
  '2.4.2': { level: 'A', title: 'Page Titled', principle: '2', guideline: '2.4' },
  '2.4.3': { level: 'A', title: 'Focus Order', principle: '2', guideline: '2.4' },
  '2.4.4': { level: 'A', title: 'Link Purpose (In Context)', principle: '2', guideline: '2.4' },
  '2.4.5': { level: 'AA', title: 'Multiple Ways', principle: '2', guideline: '2.4' },
  '2.4.6': { level: 'AA', title: 'Headings and Labels', principle: '2', guideline: '2.4' },
  '2.4.7': { level: 'AA', title: 'Focus Visible', principle: '2', guideline: '2.4' },
  '2.4.8': { level: 'AAA', title: 'Location', principle: '2', guideline: '2.4' },
  '2.4.9': { level: 'AAA', title: 'Link Purpose (Link Only)', principle: '2', guideline: '2.4' },
  '2.4.10': { level: 'AAA', title: 'Section Headings', principle: '2', guideline: '2.4' },
  '2.5.1': { level: 'A', title: 'Pointer Gestures', principle: '2', guideline: '2.5' },
  '2.5.2': { level: 'A', title: 'Pointer Cancellation', principle: '2', guideline: '2.5' },
  '2.5.3': { level: 'A', title: 'Label in Name', principle: '2', guideline: '2.5' },
  '2.5.4': { level: 'A', title: 'Motion Actuation', principle: '2', guideline: '2.5' },
  '2.5.5': { level: 'AAA', title: 'Target Size', principle: '2', guideline: '2.5' },
  '2.5.6': { level: 'AAA', title: 'Concurrent Input Mechanisms', principle: '2', guideline: '2.5' },
  '3.1.1': { level: 'A', title: 'Language of Page', principle: '3', guideline: '3.1' },
  '3.1.2': { level: 'AA', title: 'Language of Parts', principle: '3', guideline: '3.1' },
  '3.1.3': { level: 'AAA', title: 'Unusual Words', principle: '3', guideline: '3.1' },
  '3.1.4': { level: 'AAA', title: 'Abbreviations', principle: '3', guideline: '3.1' },
  '3.1.5': { level: 'AAA', title: 'Reading Level', principle: '3', guideline: '3.1' },
  '3.1.6': { level: 'AAA', title: 'Pronunciation', principle: '3', guideline: '3.1' },
  '3.2.1': { level: 'A', title: 'On Focus', principle: '3', guideline: '3.2' },
  '3.2.2': { level: 'A', title: 'On Input', principle: '3', guideline: '3.2' },
  '3.2.3': { level: 'AA', title: 'Consistent Navigation', principle: '3', guideline: '3.2' },
  '3.2.4': { level: 'AA', title: 'Consistent Identification', principle: '3', guideline: '3.2' },
  '3.2.5': { level: 'AAA', title: 'Change on Request', principle: '3', guideline: '3.2' },
  '3.3.1': { level: 'A', title: 'Error Identification', principle: '3', guideline: '3.3' },
  '3.3.2': { level: 'A', title: 'Labels or Instructions', principle: '3', guideline: '3.3' },
  '3.3.3': { level: 'AA', title: 'Error Suggestion', principle: '3', guideline: '3.3' },
  '3.3.4': { level: 'AA', title: 'Error Prevention (Legal, Financial, Data)', principle: '3', guideline: '3.3' },
  '3.3.5': { level: 'AAA', title: 'Help', principle: '3', guideline: '3.3' },
  '3.3.6': { level: 'AAA', title: 'Error Prevention (All)', principle: '3', guideline: '3.3' },
  '4.1.1': { level: 'A', title: 'Parsing', principle: '4', guideline: '4.1' },
  '4.1.2': { level: 'A', title: 'Name, Role, Value', principle: '4', guideline: '4.1' },
  '4.1.3': { level: 'AA', title: 'Status Messages', principle: '4', guideline: '4.1' },
};

function getCriterionInfo(criterionId) {
  const criterion = WCAG_CRITERIA[criterionId];
  if (!criterion) return null;
  const principle = WCAG_PRINCIPLES[criterion.principle];
  return {
    ...criterion,
    criterionId,
    principleName: principle?.name || 'Unknown',
    principleDescription: principle?.description || '',
    fullTitle: `${criterionId} ${criterion.title}`,
  };
}

function getPrincipleFromCriterion(criterionId) {
  const parts = criterionId.split('.');
  return WCAG_PRINCIPLES[parts[0]] || null;
}

module.exports = { WCAG_PRINCIPLES, WCAG_CRITERIA, getCriterionInfo, getPrincipleFromCriterion };
