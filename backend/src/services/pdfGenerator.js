/**
 * PDF Report Generator
 * Creates professional PDF accessibility reports using PDFKit.
 */
const PDFDocument = require('pdfkit');

const COLORS = {
  primary: '#1a1a2e',
  accent: '#0f3460',
  critical: '#dc2626',
  major: '#ea580c',
  minor: '#ca8a04',
  best_practice: '#2563eb',
  confirmed: '#dc2626',
  likely: '#ea580c',
  needs_review: '#ca8a04',
  pass: '#16a34a',
  text: '#1f2937',
  lightText: '#6b7280',
  border: '#d1d5db',
  sectionHeader: '#4f46e5',
  white: '#ffffff',
};

const SEVERITY_META = {
  critical: { label: 'CRITICAL', color: COLORS.critical, desc: 'Must fix — blocks users with disabilities' },
  major: { label: 'MAJOR', color: COLORS.major, desc: 'Should fix — significantly impacts usability' },
  minor: { label: 'MINOR', color: COLORS.minor, desc: 'Good to fix — improves overall experience' },
  best_practice: { label: 'BEST PRACTICE', color: COLORS.best_practice, desc: 'Recommended for quality improvement' },
};

const LEFT = 50; // fixed left margin

function generatePDF(report) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 50, bottom: 50, left: LEFT, right: 50 },
        bufferPages: true,
        info: {
          Title: `ADA Accessibility Report - ${report.url}`,
          Author: 'AccessiScan PRO',
          Subject: 'WCAG 2.1 AA & AAA Compliance Report',
        },
      });

      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      const W = doc.page.width - 100; // usable content width

      // ===== PAGE 1: TITLE & SUMMARY =====
      writeTitlePage(doc, report, W);

      // ===== PAGE 2: SEVERITY OVERVIEW =====
      doc.addPage();
      writeSeverityPage(doc, report, W);

      // ===== PAGE SCREENSHOT =====
      if (report.screenshot) {
        doc.addPage();
        writeScreenshotPage(doc, report, W);
      }

      // ===== DETAILED FINDINGS =====
      doc.addPage();
      writeFindings(doc, report, W);

      // ===== ABOUT =====
      doc.addPage();
      writeAboutPage(doc, W);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

/* ================================================================
   PAGE 1 — TITLE & EXECUTIVE SUMMARY
   ================================================================ */
function writeTitlePage(doc, report, W) {
  const summary = report.summary;
  const aaScore = summary.complianceScores?.aa?.score || 0;
  const aaaScore = summary.complianceScores?.aaa?.score || 0;
  const criticalCount = summary.bySeverity?.critical || 0;

  // Title block
  doc.font('Helvetica-Bold').fontSize(26).fillColor(COLORS.primary)
    .text('ADA Accessibility Report', LEFT, 50, { width: W, align: 'center' });
  doc.moveDown(0.6);
  doc.font('Helvetica').fontSize(11).fillColor(COLORS.lightText)
    .text(new Date(report.timestamp).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
    }), { width: W, align: 'center' });
  doc.moveDown(0.3);
  doc.fontSize(11).fillColor(COLORS.accent)
    .text(report.url, { width: W, align: 'center', link: report.url, underline: true });
  doc.moveDown(1.2);

  divider(doc, W);
  doc.moveDown(0.8);

  // Verdict
  let verdict, verdictColor;
  if (criticalCount === 0 && aaScore >= 95) {
    verdict = 'Looking Good — Strong Accessibility Compliance';
    verdictColor = COLORS.pass;
  } else if (criticalCount <= 2 && aaScore >= 80) {
    verdict = 'Needs Some Work — Partially Compliant';
    verdictColor = COLORS.major;
  } else {
    verdict = 'Significant Issues Found — Needs Remediation';
    verdictColor = COLORS.critical;
  }
  doc.font('Helvetica-Bold').fontSize(15).fillColor(verdictColor)
    .text(verdict, LEFT, doc.y, { width: W, align: 'center' });
  doc.font('Helvetica');
  doc.moveDown(1.4);

  // --- Compliance Scores ---
  heading2(doc, 'Compliance Scores');
  doc.moveDown(0.4);
  labelValue(doc, 'WCAG 2.1 AA Score', `${aaScore}%`, aaScore >= 80 ? COLORS.pass : COLORS.critical);
  doc.fontSize(9).fillColor(COLORS.lightText)
    .text(`     ${summary.complianceScores?.aa?.failed || 0} criteria failed out of ${summary.complianceScores?.aa?.total || 0}`, LEFT + 20, doc.y);
  doc.moveDown(0.2);
  labelValue(doc, 'WCAG 2.1 AAA Score', `${aaaScore}%`, aaaScore >= 80 ? COLORS.pass : COLORS.critical);
  doc.fontSize(9).fillColor(COLORS.lightText)
    .text(`     ${summary.complianceScores?.aaa?.failed || 0} criteria failed out of ${summary.complianceScores?.aaa?.total || 0}`, LEFT + 20, doc.y);
  doc.moveDown(1);

  // --- Issues Summary ---
  heading2(doc, 'Issues Summary');
  doc.moveDown(0.4);
  const rows = [
    ['Total Issues', String(summary.totalViolations), COLORS.text],
    ['Confirmed (multi-engine)', String(summary.confirmed || 0), COLORS.confirmed],
    ['Likely', String(summary.likely || 0), COLORS.likely],
    ['Needs Review', String(summary.needsReview || 0), COLORS.needs_review],
  ];
  for (const [label, val, color] of rows) {
    doc.fontSize(11).fillColor(COLORS.text).text(`    ${label}:  `, LEFT, doc.y, { continued: false });
    // write value on same line by repositioning
    const valX = LEFT + 220;
    doc.fontSize(11).font('Helvetica-Bold').fillColor(color)
      .text(val, valX, doc.y - doc.currentLineHeight());
    doc.font('Helvetica');
  }
  doc.moveDown(0.8);

  // --- Engines ---
  heading2(doc, 'Scanning Engines');
  doc.moveDown(0.4);
  const engineNames = {
    axe: 'axe-core (Deque)', lighthouse: 'Google Lighthouse',
    pa11y: 'HTML_CodeSniffer (pa11y)', shopify: 'Shopify Custom Checks',
  };
  for (const eng of (summary.engineSummaries || [])) {
    const name = engineNames[eng.engine] || eng.engine;
    const status = eng.error ? 'Error' : `${eng.violations} issues`;
    doc.fontSize(10).fillColor(COLORS.text)
      .text(`    • ${name}:  ${status}`, LEFT, doc.y);
  }
}

/* ================================================================
   PAGE 2 — SEVERITY OVERVIEW
   ================================================================ */
function writeSeverityPage(doc, report, W) {
  const summary = report.summary;

  doc.font('Helvetica-Bold').fontSize(18).fillColor(COLORS.primary)
    .text('Severity Breakdown', LEFT, 50);
  doc.font('Helvetica');
  doc.moveDown(0.3);
  doc.fontSize(10).fillColor(COLORS.lightText)
    .text('Focus on Critical issues first — they completely block users with disabilities.', LEFT, doc.y, { width: W });
  doc.moveDown(1);

  const severities = [
    { key: 'critical', count: summary.bySeverity?.critical || 0 },
    { key: 'major', count: summary.bySeverity?.major || 0 },
    { key: 'minor', count: summary.bySeverity?.minor || 0 },
    { key: 'best_practice', count: summary.bySeverity?.best_practice || 0 },
  ];

  for (const sev of severities) {
    const m = SEVERITY_META[sev.key];
    const y = doc.y;

    // Color bar
    doc.rect(LEFT, y, 5, 40).fill(m.color);

    // Label + count
    doc.font('Helvetica-Bold').fontSize(13).fillColor(m.color)
      .text(m.label, LEFT + 14, y + 3);
    doc.font('Helvetica-Bold').fontSize(20).fillColor(COLORS.text)
      .text(String(sev.count), LEFT + W - 50, y + 2, { width: 50, align: 'right' });
    doc.font('Helvetica').fontSize(9).fillColor(COLORS.lightText)
      .text(m.desc, LEFT + 14, y + 22, { width: W - 80 });

    doc.y = y + 48;
    divider(doc, W);
    doc.moveDown(0.5);
  }

  doc.moveDown(0.8);

  // WCAG level breakdown
  heading2(doc, 'WCAG Level Breakdown');
  doc.moveDown(0.4);
  doc.fontSize(11).fillColor(COLORS.text)
    .text(`    Level A:     ${summary.byLevel?.A || 0} issues  (minimum requirement)`, LEFT, doc.y)
    .text(`    Level AA:    ${summary.byLevel?.AA || 0} issues  (ADA compliance standard)`, LEFT, doc.y)
    .text(`    Level AAA:   ${summary.byLevel?.AAA || 0} issues  (gold standard)`, LEFT, doc.y);

  doc.moveDown(0.8);

  // Principle breakdown
  if (summary.principleBreakdown && Object.keys(summary.principleBreakdown).length > 0) {
    heading2(doc, 'By WCAG Principle');
    doc.moveDown(0.4);
    for (const [principle, data] of Object.entries(summary.principleBreakdown)) {
      doc.fontSize(11).fillColor(COLORS.text)
        .text(`    ${principle}:  ${data.total} issues  (${data.critical || 0} critical, ${data.major || 0} major)`, LEFT, doc.y);
    }
  }
}

/* ================================================================
   PAGE SCREENSHOT
   ================================================================ */
function writeScreenshotPage(doc, report, W) {
  doc.font('Helvetica-Bold').fontSize(18).fillColor(COLORS.primary)
    .text('Page Screenshot', LEFT, 50);
  doc.font('Helvetica');
  doc.moveDown(0.3);
  doc.fontSize(10).fillColor(COLORS.lightText)
    .text(`Full-page screenshot of ${report.url}`, LEFT, doc.y, { width: W });
  doc.moveDown(0.8);

  embedImage(doc, report.screenshot, W, 580);
}

/* ================================================================
   DETAILED FINDINGS
   ================================================================ */
function writeFindings(doc, report, W) {
  doc.font('Helvetica-Bold').fontSize(18).fillColor(COLORS.primary)
    .text('Detailed Findings', LEFT, 50);
  doc.font('Helvetica');
  doc.moveDown(0.3);
  doc.fontSize(10).fillColor(COLORS.lightText)
    .text('Each issue includes its severity, a screenshot of the problem area, and step-by-step fix instructions.', LEFT, doc.y, { width: W });
  doc.moveDown(1);

  const violations = report.violations || [];
  const sections = report.sections || [];

  if (sections.length > 0) {
    writeSectionFindings(doc, violations, sections, W);
  } else {
    writeFlatFindings(doc, violations, W);
  }
}

function writeSectionFindings(doc, violations, sections, W) {
  // Group violations by section
  const sectionMap = new Map();
  for (const sec of sections) {
    sectionMap.set(sec.id, { ...sec, violations: [] });
  }
  sectionMap.set('section-other', { id: 'section-other', name: 'Other / Page-Level', screenshot: null, violations: [] });

  for (const v of violations) {
    const sId = v.sectionId || 'section-other';
    const bucket = sectionMap.get(sId) || sectionMap.get('section-other');
    bucket.violations.push(v);
  }

  const sectionList = Array.from(sectionMap.values())
    .filter(s => s.violations.length > 0)
    .sort((a, b) => b.violations.filter(v => v.severity === 'critical').length - a.violations.filter(v => v.severity === 'critical').length);

  let sectionNum = 0;
  for (const section of sectionList) {
    sectionNum++;
    ensureSpace(doc, 100);

    // --- Section header band ---
    const bandY = doc.y;
    doc.rect(LEFT, bandY, W, 26).fill(COLORS.sectionHeader);
    doc.font('Helvetica-Bold').fontSize(12).fillColor(COLORS.white)
      .text(`${sectionNum}. ${section.name}`, LEFT + 8, bandY + 7, { width: W - 100 });
    doc.font('Helvetica').fontSize(9).fillColor('#c7d2fe')
      .text(`${section.violations.length} issue${section.violations.length !== 1 ? 's' : ''}`, LEFT + W - 90, bandY + 9, { width: 82, align: 'right' });

    doc.y = bandY + 32;

    // --- Section screenshot ---
    if (section.screenshot) {
      embedImage(doc, section.screenshot, Math.min(W, 460), 160);
      doc.moveDown(0.3);
    }

    // --- Severity summary line ---
    const counts = {
      critical: section.violations.filter(v => v.severity === 'critical').length,
      major: section.violations.filter(v => v.severity === 'major').length,
      minor: section.violations.filter(v => v.severity === 'minor').length,
      best_practice: section.violations.filter(v => v.severity === 'best_practice').length,
    };
    let summaryParts = [];
    if (counts.critical) summaryParts.push(`${counts.critical} Critical`);
    if (counts.major) summaryParts.push(`${counts.major} Major`);
    if (counts.minor) summaryParts.push(`${counts.minor} Minor`);
    if (counts.best_practice) summaryParts.push(`${counts.best_practice} Best Practice`);

    doc.fontSize(9).fillColor(COLORS.lightText)
      .text(`Severity:  ${summaryParts.join('   |   ')}`, LEFT + 4, doc.y, { width: W });
    doc.moveDown(0.6);

    // --- Individual violations ---
    for (let i = 0; i < section.violations.length; i++) {
      writeViolation(doc, section.violations[i], i + 1, W);
    }

    doc.moveDown(0.3);
  }

  // Passed sections
  const passed = Array.from(sectionMap.values()).filter(s => s.violations.length === 0);
  if (passed.length > 0) {
    ensureSpace(doc, 60);
    doc.moveDown(0.5);
    doc.font('Helvetica-Bold').fontSize(12).fillColor(COLORS.pass)
      .text('Sections That Passed All Checks', LEFT, doc.y);
    doc.font('Helvetica').moveDown(0.3);
    for (const s of passed) {
      doc.fontSize(10).fillColor(COLORS.pass).text(`    ✓  ${s.name}`, LEFT, doc.y);
    }
  }
}

function writeFlatFindings(doc, violations, W) {
  for (const sevKey of ['critical', 'major', 'minor', 'best_practice']) {
    const group = violations.filter(v => v.severity === sevKey);
    if (group.length === 0) continue;

    const m = SEVERITY_META[sevKey];
    ensureSpace(doc, 80);

    const bandY = doc.y;
    doc.rect(LEFT, bandY, W, 26).fill(m.color);
    doc.font('Helvetica-Bold').fontSize(12).fillColor(COLORS.white)
      .text(`${m.label} Issues  (${group.length})`, LEFT + 8, bandY + 7);
    doc.font('Helvetica');
    doc.y = bandY + 32;

    doc.fontSize(9).fillColor(COLORS.lightText).text(m.desc, LEFT + 4, doc.y, { width: W });
    doc.moveDown(0.5);

    for (let i = 0; i < group.length; i++) {
      writeViolation(doc, group[i], i + 1, W);
    }
    doc.moveDown(0.3);
  }
}

/* ================================================================
   SINGLE VIOLATION
   ================================================================ */
function writeViolation(doc, v, num, W) {
  ensureSpace(doc, 100);

  const title = v.plainLanguage?.title || 'Accessibility Issue';
  const sev = SEVERITY_META[v.severity] || SEVERITY_META.minor;

  // ---- Title line with severity badge ----
  const titleY = doc.y;

  // Severity color bar on the left
  doc.rect(LEFT, titleY, 4, 18).fill(sev.color);

  // Severity badge
  doc.font('Helvetica-Bold').fontSize(7).fillColor(COLORS.white);
  const badgeW = doc.widthOfString(sev.label) + 8;
  doc.roundedRect(LEFT + 10, titleY + 2, badgeW, 13, 2).fill(sev.color);
  doc.fillColor(COLORS.white).text(sev.label, LEFT + 14, titleY + 5);

  // Title text
  const titleX = LEFT + 10 + badgeW + 6;
  doc.font('Helvetica-Bold').fontSize(11).fillColor(COLORS.primary)
    .text(`#${num}  ${title}`, titleX, titleY + 2, { width: W - (titleX - LEFT) - 5 });
  doc.font('Helvetica');

  doc.y = Math.max(doc.y, titleY + 22);

  // ---- Meta line ----
  const confLabel = v.confidence === 'confirmed' ? 'Confirmed' : v.confidence === 'likely' ? 'Likely' : 'Needs Review';
  const confColor = COLORS[v.confidence] || COLORS.lightText;
  const engines = (v.detectedBy || []).join(', ');
  const metaText = `${confLabel}  |  WCAG ${v.wcagCriterion || 'N/A'} (Level ${v.wcagLevel || '?'})  |  Engines: ${engines}`;

  doc.fontSize(8).fillColor(confColor).text(confLabel, LEFT + 14, doc.y, { continued: false });
  doc.fontSize(8).fillColor(COLORS.lightText)
    .text(`WCAG ${v.wcagCriterion || 'N/A'} (Level ${v.wcagLevel || '?'})   |   Engines: ${engines}`, LEFT + 14, doc.y);
  doc.moveDown(0.4);

  // ---- Screenshot ----
  if (v.element?.screenshot) {
    ensureSpace(doc, 170);
    doc.fontSize(8).fillColor(COLORS.critical)
      .text('Screenshot — red highlight shows the problem area:', LEFT + 14, doc.y);
    doc.moveDown(0.2);

    const imgY = doc.y;
    const imgW = Math.min(W - 28, 380);
    const imgH = 130;

    // Red border around image
    doc.rect(LEFT + 13, imgY - 1, imgW + 2, imgH + 2)
      .strokeColor(COLORS.critical).lineWidth(1).stroke();

    embedImage(doc, v.element.screenshot, imgW, imgH, LEFT + 14);
    doc.y = imgY + imgH + 6;
  }

  // ---- What's Wrong ----
  if (v.plainLanguage?.whatIsWrong) {
    ensureSpace(doc, 30);
    doc.font('Helvetica-Bold').fontSize(9).fillColor(COLORS.critical)
      .text('What\'s Wrong:', LEFT + 14, doc.y);
    doc.font('Helvetica').fontSize(9).fillColor(COLORS.text)
      .text(v.plainLanguage.whatIsWrong, LEFT + 14, doc.y, { width: W - 28, lineGap: 1 });
    doc.moveDown(0.3);
  }

  // ---- Who's Affected ----
  if (v.plainLanguage?.affectedUsers) {
    ensureSpace(doc, 20);
    doc.font('Helvetica-Bold').fontSize(9).fillColor(COLORS.major)
      .text('Who\'s Affected:', LEFT + 14, doc.y);
    doc.font('Helvetica').fontSize(9).fillColor(COLORS.text)
      .text(v.plainLanguage.affectedUsers, LEFT + 14, doc.y, { width: W - 28, lineGap: 1 });
    doc.moveDown(0.3);
  }

  // ---- How to Fix ----
  if (v.plainLanguage?.howToFix) {
    ensureSpace(doc, 30);
    doc.font('Helvetica-Bold').fontSize(9).fillColor(COLORS.pass)
      .text('How to Fix:', LEFT + 14, doc.y);
    doc.font('Helvetica');

    const fix = v.plainLanguage.howToFix;
    let steps = [];
    if (fix.includes('Step 1:')) {
      steps = fix.split(/Step \d+:\s*/).map(s => s.trim()).filter(s => s.length > 3);
    } else {
      steps = fix.split(/(?<=\.)\s+/).map(s => s.trim()).filter(s => s.length > 5);
    }

    if (steps.length > 1 && steps.length <= 8) {
      for (let i = 0; i < steps.length; i++) {
        ensureSpace(doc, 14);
        doc.fontSize(9).fillColor(COLORS.text)
          .text(`${i + 1}. ${steps[i]}`, LEFT + 22, doc.y, { width: W - 40, lineGap: 1 });
      }
    } else {
      doc.fontSize(9).fillColor(COLORS.text)
        .text(fix, LEFT + 14, doc.y, { width: W - 28, lineGap: 1 });
    }
    doc.moveDown(0.3);
  }

  // ---- Effort + Element ----
  if (v.plainLanguage?.estimatedEffort) {
    doc.fontSize(8).fillColor(COLORS.lightText)
      .text(`Estimated effort: ${v.plainLanguage.estimatedEffort}`, LEFT + 14, doc.y);
  }
  if (v.element?.selector) {
    doc.fontSize(7).fillColor(COLORS.lightText)
      .text(`Element: ${v.element.selector.substring(0, 120)}`, LEFT + 14, doc.y);
  }
  if (v.sectionName && v.sectionName !== 'Other / Page-Level') {
    doc.fontSize(7).fillColor(COLORS.sectionHeader)
      .text(`Section: ${v.sectionName}`, LEFT + 14, doc.y);
  }

  doc.moveDown(0.5);
  divider(doc, W);
  doc.moveDown(0.4);
}

/* ================================================================
   ABOUT PAGE
   ================================================================ */
function writeAboutPage(doc, W) {
  doc.font('Helvetica-Bold').fontSize(18).fillColor(COLORS.primary)
    .text('About This Report', LEFT, 50);
  doc.font('Helvetica');
  doc.moveDown(0.6);

  doc.fontSize(11).fillColor(COLORS.text)
    .text('This report was generated by AccessiScan PRO, which combines four accessibility engines:', LEFT, doc.y, { width: W });
  doc.moveDown(0.4);
  doc.fontSize(10).fillColor(COLORS.text)
    .text('1.  axe-core (Deque Systems) — ARIA, form labels, keyboard accessibility', LEFT + 10, doc.y, { width: W - 10 })
    .text('2.  Google Lighthouse — color contrast, document structure, meta tags', LEFT + 10, doc.y, { width: W - 10 })
    .text('3.  HTML_CodeSniffer (pa11y) — heading hierarchy, semantic HTML, AAA rules', LEFT + 10, doc.y, { width: W - 10 })
    .text('4.  Shopify Custom Checks — product images, cart buttons, heading structure', LEFT + 10, doc.y, { width: W - 10 });

  doc.moveDown(0.8);

  heading2(doc, 'Severity Levels');
  doc.moveDown(0.4);
  for (const [, m] of Object.entries(SEVERITY_META)) {
    doc.font('Helvetica-Bold').fontSize(10).fillColor(m.color)
      .text(`${m.label}:  `, LEFT + 10, doc.y, { continued: false });
    doc.font('Helvetica').fontSize(10).fillColor(COLORS.text)
      .text(m.desc, LEFT + 120, doc.y - doc.currentLineHeight(), { width: W - 130 });
  }

  doc.moveDown(0.8);

  heading2(doc, 'Confidence Levels');
  doc.moveDown(0.4);
  const confLevels = [
    ['Confirmed', COLORS.confirmed, 'Multiple engines agree — definitely a real issue.'],
    ['Likely', COLORS.likely, 'Strong evidence from engine analysis.'],
    ['Needs Review', COLORS.needs_review, 'Only one engine flagged this — verify manually.'],
  ];
  for (const [label, color, desc] of confLevels) {
    doc.font('Helvetica-Bold').fontSize(10).fillColor(color)
      .text(`${label}:  `, LEFT + 10, doc.y, { continued: false });
    doc.font('Helvetica').fontSize(10).fillColor(COLORS.text)
      .text(desc, LEFT + 120, doc.y - doc.currentLineHeight(), { width: W - 130 });
  }

  doc.moveDown(1);
  doc.fontSize(10).fillColor(COLORS.lightText)
    .text('Note: Automated testing catches approximately 30-50% of all accessibility issues. Manual testing (keyboard navigation, screen reader testing) is also recommended for full ADA compliance.', LEFT, doc.y, { width: W, lineGap: 2 });
}

/* ================================================================
   HELPERS
   ================================================================ */
function divider(doc, W) {
  doc.strokeColor(COLORS.border).lineWidth(0.5)
    .moveTo(LEFT, doc.y).lineTo(LEFT + W, doc.y).stroke();
}

function heading2(doc, text) {
  doc.font('Helvetica-Bold').fontSize(13).fillColor(COLORS.primary)
    .text(text, LEFT, doc.y);
  doc.font('Helvetica');
}

function labelValue(doc, label, value, valueColor) {
  doc.fontSize(12).fillColor(COLORS.text).text(`    ${label}:  `, LEFT, doc.y, { continued: false });
  doc.font('Helvetica-Bold').fontSize(14).fillColor(valueColor)
    .text(value, LEFT + 220, doc.y - doc.currentLineHeight());
  doc.font('Helvetica');
}

function ensureSpace(doc, needed) {
  if (doc.y + needed > doc.page.height - 80) {
    doc.addPage();
  }
}

function embedImage(doc, base64, maxW, maxH, x) {
  try {
    if (!base64) return;
    const buf = Buffer.from(base64, 'base64');
    const imgX = x || LEFT;
    doc.image(buf, imgX, doc.y, { fit: [maxW, maxH] });
    doc.y += maxH + 4;
  } catch {
    doc.fontSize(9).fillColor(COLORS.lightText)
      .text('(Image could not be embedded)', LEFT, doc.y);
    doc.moveDown(0.3);
  }
}

module.exports = { generatePDF };
