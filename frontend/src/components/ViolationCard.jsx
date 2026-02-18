import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  AlertCircle,
  AlertTriangle,
  Info,
  Lightbulb,
  Clock,
  Code,
  ExternalLink,
  Wrench,
  User,
  Monitor,
  Copy,
  Check,
  Hash,
  Eye,
  Scale,
  MousePointer,
  Camera,
  ZoomIn,
  X,
  Users,
  ArrowRight,
  FileCode,
  Accessibility,
  Shield,
  Smartphone,
  BookOpen,
  CheckCircle,
} from 'lucide-react';
import ConfidenceBadge from './ConfidenceBadge';

const SEVERITY_CONFIG = {
  critical: {
    icon: <AlertCircle className="w-5 h-5" />,
    label: 'Critical',
    bg: 'bg-red-50',
    border: 'border-red-200/80',
    headerBg: 'bg-red-500',
    text: 'text-red-700',
    badge: 'bg-gradient-to-r from-red-500 to-rose-500 text-white',
    description: 'Must fix — this is a blocker for users with disabilities',
    accentBorder: 'border-l-red-500',
    gradient: 'from-red-500 to-rose-600',
    iconGradient: 'from-red-400 to-rose-500',
  },
  major: {
    icon: <AlertTriangle className="w-5 h-5" />,
    label: 'Major',
    bg: 'bg-orange-50',
    border: 'border-orange-200/80',
    headerBg: 'bg-orange-500',
    text: 'text-orange-700',
    badge: 'bg-gradient-to-r from-orange-500 to-amber-500 text-white',
    description: 'Should fix — significantly impacts usability',
    accentBorder: 'border-l-orange-500',
    gradient: 'from-orange-500 to-amber-600',
    iconGradient: 'from-orange-400 to-amber-500',
  },
  minor: {
    icon: <Info className="w-5 h-5" />,
    label: 'Minor',
    bg: 'bg-amber-50',
    border: 'border-amber-200/80',
    headerBg: 'bg-amber-500',
    text: 'text-amber-700',
    badge: 'bg-gradient-to-r from-amber-500 to-yellow-500 text-white',
    description: 'Good to fix — improves overall experience',
    accentBorder: 'border-l-amber-500',
    gradient: 'from-amber-500 to-yellow-600',
    iconGradient: 'from-amber-400 to-yellow-500',
  },
  best_practice: {
    icon: <Lightbulb className="w-5 h-5" />,
    label: 'Best Practice',
    bg: 'bg-blue-50',
    border: 'border-blue-200/80',
    headerBg: 'bg-blue-500',
    text: 'text-blue-700',
    badge: 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white',
    description: 'Recommended — not required but improves quality',
    accentBorder: 'border-l-blue-500',
    gradient: 'from-blue-500 to-indigo-600',
    iconGradient: 'from-blue-400 to-indigo-500',
  },
};

const PRINCIPLE_INFO = {
  Perceivable: { icon: <Eye className="w-3 h-3" />, description: 'Users must be able to see or hear the content' },
  Operable: { icon: <MousePointer className="w-3 h-3" />, description: 'Users must be able to use the interface' },
  Understandable: { icon: <Info className="w-3 h-3" />, description: 'Users must be able to understand the content' },
  Robust: { icon: <Monitor className="w-3 h-3" />, description: 'Content must work with assistive technologies' },
};

// Map affected user text to icons
const AFFECTED_USER_ICONS = [
  { keyword: 'blind', icon: '👁', label: 'Blind users' },
  { keyword: 'low-vision', icon: '🔍', label: 'Low-vision users' },
  { keyword: 'deaf', icon: '🦻', label: 'Deaf users' },
  { keyword: 'hard-of-hearing', icon: '🦻', label: 'Hard-of-hearing users' },
  { keyword: 'keyboard', icon: '⌨️', label: 'Keyboard users' },
  { keyword: 'motor', icon: '🖐', label: 'Motor disability users' },
  { keyword: 'cognitive', icon: '🧠', label: 'Cognitive disability users' },
  { keyword: 'dyslexia', icon: '📖', label: 'Users with dyslexia' },
  { keyword: 'color-blind', icon: '🎨', label: 'Color-blind users' },
  { keyword: 'screen reader', icon: '📢', label: 'Screen reader users' },
  { keyword: 'voice control', icon: '🎙', label: 'Voice control users' },
  { keyword: 'elderly', icon: '👤', label: 'Elderly users' },
  { keyword: 'seo', icon: '🔎', label: 'SEO impact' },
  { keyword: 'all users', icon: '👥', label: 'All users' },
  { keyword: 'everyone', icon: '👥', label: 'Everyone' },
];

function parseAffectedUsers(text) {
  if (!text) return [];
  const found = [];
  const lower = text.toLowerCase();
  for (const item of AFFECTED_USER_ICONS) {
    if (lower.includes(item.keyword)) {
      found.push(item);
    }
  }
  return found.length > 0 ? found : [{ icon: '👥', label: 'Users with disabilities' }];
}

// Determine who can fix this
function getFixerInfo(estimatedEffort) {
  if (!estimatedEffort) return { label: 'Team member', icon: <User className="w-3.5 h-3.5" />, color: 'bg-slate-100 text-slate-600' };
  const effort = estimatedEffort.toLowerCase();
  if (effort.includes('developer') || effort.includes('dev')) {
    return { label: 'Needs developer', icon: <Code className="w-3.5 h-3.5" />, color: 'bg-purple-100 text-purple-700' };
  }
  if (effort.includes('varies')) {
    return { label: 'Team member', icon: <User className="w-3.5 h-3.5" />, color: 'bg-slate-100 text-slate-600' };
  }
  const minutes = parseInt(effort);
  if (!isNaN(minutes) && minutes <= 5) {
    return { label: 'Quick fix (anyone)', icon: <Check className="w-3.5 h-3.5" />, color: 'bg-emerald-100 text-emerald-700' };
  }
  return { label: 'Content editor', icon: <User className="w-3.5 h-3.5" />, color: 'bg-sky-100 text-sky-700' };
}

// Parse fix instructions into numbered steps
function parseFixSteps(howToFix) {
  if (!howToFix) return [];

  // If it has "Step N:" format, split by those
  if (howToFix.includes('Step 1:')) {
    return howToFix
      .split(/Step \d+:\s*/)
      .map(s => s.trim())
      .filter(s => s.length > 3);
  }

  // Otherwise split by sentences
  const sentences = howToFix
    .split(/(?<=\.)\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 5);
  return sentences.length > 0 ? sentences : [howToFix];
}

export default function ViolationCard({ violation, index }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const v = violation;
  const pl = v.plainLanguage || {};
  const severity = SEVERITY_CONFIG[v.severity] || SEVERITY_CONFIG.minor;
  const fixerInfo = getFixerInfo(pl.estimatedEffort);
  const fixSteps = parseFixSteps(pl.howToFix);
  const principleInfo = PRINCIPLE_INFO[v.principle];
  const affectedUsers = parseAffectedUsers(pl.affectedUsers);

  const handleCopyFix = () => {
    const text = [
      `Issue: ${pl.title || 'Accessibility Issue'}`,
      `Severity: ${severity.label}`,
      `WCAG: ${v.wcagCriterion || 'N/A'} (Level ${v.wcagLevel || '?'})`,
      '',
      `What's wrong: ${pl.whatIsWrong || ''}`,
      '',
      `Why it matters: ${pl.whyItMatters || ''}`,
      '',
      `Who's affected: ${pl.affectedUsers || 'Users with disabilities'}`,
      '',
      `How to fix:`,
      ...fixSteps.map((s, i) => `  ${i + 1}. ${s}`),
      '',
      `Element: ${v.element?.selector || 'N/A'}`,
      `Estimated effort: ${pl.estimatedEffort || 'Unknown'}`,
    ].join('\n');

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className={`bg-white rounded-2xl border ${severity.border} border-l-4 ${severity.accentBorder} overflow-hidden transition-all card-hover`}>

      {/* ========== HEADER (always visible, clickable) ========== */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-5 cursor-pointer"
        aria-expanded={expanded}
        aria-label={`${pl.title || 'Accessibility Issue'} - ${severity.label} - click to ${expanded ? 'collapse' : 'expand'} details`}
      >
        <div className="flex items-start gap-4">
          {/* Priority number + severity icon */}
          <div className="flex flex-col items-center gap-1">
            {index !== undefined && (
              <span className="text-[10px] font-bold text-slate-400 uppercase">#{index + 1}</span>
            )}
            <div className={`p-2.5 rounded-xl bg-gradient-to-br ${severity.iconGradient} text-white shadow-sm`}>
              {severity.icon}
            </div>
          </div>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <h3 className="text-base font-bold text-slate-900">
                {pl.title || 'Accessibility Issue'}
              </h3>
            </div>

            {/* Badges row */}
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <ConfidenceBadge confidence={v.confidence} detectedBy={v.detectedBy} />
              <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${severity.badge} shadow-sm uppercase tracking-wider`}>
                {severity.label}
              </span>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full ${fixerInfo.color}`}>
                {fixerInfo.icon}
                {fixerInfo.label}
              </span>
              {pl.estimatedEffort && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-slate-100 text-slate-600">
                  <Clock className="w-3 h-3" />
                  {pl.estimatedEffort}
                </span>
              )}
            </div>

            {/* What's wrong - always visible */}
            <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
              {pl.whatIsWrong || v.technical?.messages?.[0]?.message || ''}
            </p>

            {/* Meta info */}
            <div className="flex items-center gap-3 mt-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1 text-xs text-slate-400 bg-slate-50 px-2 py-0.5 rounded">
                <Scale className="w-3 h-3" />
                WCAG {v.wcagCriterion || 'N/A'} &middot; Level {v.wcagLevel || '?'}
              </span>
              {v.wcagTitle && (
                <span className="text-xs text-slate-400">{v.wcagTitle}</span>
              )}
              {principleInfo && (
                <span className="inline-flex items-center gap-1 text-xs text-slate-400" title={principleInfo.description}>
                  {principleInfo.icon}
                  {v.principle}
                </span>
              )}
              {v.pageUrl && v.pageUrl !== v.url && (
                <span className="inline-flex items-center gap-1 text-xs text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded truncate max-w-[200px]" title={v.pageUrl}>
                  <ExternalLink className="w-3 h-3 flex-shrink-0" />
                  {(() => { try { return new URL(v.pageUrl).pathname || '/'; } catch { return v.pageUrl; } })()}
                </span>
              )}
              {v.viewportLabel && (
                <span className="inline-flex items-center gap-1 text-xs text-slate-400 bg-slate-50 px-2 py-0.5 rounded">
                  <Monitor className="w-3 h-3" />
                  {v.viewportLabel}
                </span>
              )}
            </div>
          </div>

          {/* Screenshot thumbnail (collapsed preview) */}
          {!expanded && v.element?.screenshot && (
            <div className="flex-shrink-0 hidden md:block">
              <div className="w-28 h-20 rounded-lg overflow-hidden border-2 border-red-200 bg-slate-100 shadow-sm">
                <img
                  src={`data:image/jpeg;base64,${v.element.screenshot}`}
                  alt=""
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          )}

          {/* Expand chevron */}
          <div className="flex-shrink-0 mt-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
              expanded ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400'
            }`}>
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </div>
        </div>
      </button>

      {/* ========== EXPANDED DETAILS ========== */}
      {expanded && (
        <div className="border-t border-slate-100 animate-fade-in">

          {/* ===== Section 1: Screenshot — WHERE on the page ===== */}
          {v.element?.screenshot && (
            <div className="px-5 pt-5 pb-3">
              <SectionTitle icon={<Camera className="w-4 h-4" />} title="Where on the Page" color="red" />
              <ElementScreenshot
                screenshot={v.element.screenshot}
                selector={v.element.selector}
                title={pl.title}
              />
            </div>
          )}

          {/* ===== Section 2: What's wrong — THE PROBLEM ===== */}
          <div className="px-5 pt-4 pb-3">
            <SectionTitle icon={<AlertCircle className="w-4 h-4" />} title="What's Wrong" color="red" />
            <div className="bg-gradient-to-br from-red-50 to-rose-50 border border-red-100/80 rounded-2xl p-5">
              <p className="text-sm text-red-900 leading-relaxed">
                {pl.whatIsWrong || v.technical?.messages?.[0]?.message || ''}
              </p>

              {/* Severity explanation */}
              <div className={`mt-4 flex items-center gap-2 px-3 py-2.5 rounded-xl ${severity.bg} border border-${severity.text.replace('text-', '')}/10`}>
                {severity.icon}
                <span className={`text-xs font-semibold ${severity.text}`}>{severity.label}:</span>
                <span className={`text-xs ${severity.text}`}>{severity.description}</span>
              </div>
            </div>
          </div>

          {/* ===== Section 3: Who's affected ===== */}
          {pl.affectedUsers && (
            <div className="px-5 pt-3 pb-3">
              <SectionTitle icon={<Users className="w-4 h-4" />} title="Who's Affected" color="amber" />
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100/80 rounded-2xl p-5">
                <p className="text-sm text-amber-900 mb-3 leading-relaxed">{pl.affectedUsers}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  {affectedUsers.map((user, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-amber-200/80 rounded-full text-xs font-medium text-amber-800 shadow-sm card-hover">
                      <span className="text-sm">{user.icon}</span>
                      {user.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ===== Section 4: Why it matters ===== */}
          {pl.whyItMatters && (
            <div className="px-5 pt-3 pb-3">
              <SectionTitle icon={<Lightbulb className="w-4 h-4" />} title="Why This Matters" color="amber" />
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100 rounded-xl p-5">
                <p className="text-sm text-amber-900 leading-relaxed">{pl.whyItMatters}</p>
              </div>
            </div>
          )}

          {/* ===== Section 5: How to fix — STEP-BY-STEP GUIDE ===== */}
          {fixSteps.length > 0 && (
            <div className="px-5 pt-3 pb-3">
              <div className="flex items-center justify-between mb-3">
                <SectionTitle icon={<Wrench className="w-4 h-4" />} title="How to Fix This" color="emerald" />
                <button
                  onClick={(e) => { e.stopPropagation(); handleCopyFix(); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-100 hover:bg-emerald-200 rounded-lg transition-colors cursor-pointer"
                  title="Copy fix instructions to clipboard"
                >
                  {copied ? (
                    <><Check className="w-3.5 h-3.5" /> Copied!</>
                  ) : (
                    <><Copy className="w-3.5 h-3.5" /> Copy Steps</>
                  )}
                </button>
              </div>

              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100/80 rounded-2xl p-5">
                {/* Steps timeline */}
                <div className="space-y-0">
                  {fixSteps.map((step, i) => (
                    <div key={i} className="flex items-start gap-3 relative">
                      {/* Timeline connector */}
                      {i < fixSteps.length - 1 && (
                        <div className="absolute left-[13px] top-[28px] w-0.5 h-[calc(100%-8px)] bg-emerald-200/70" />
                      )}
                      {/* Step number circle */}
                      <div className="w-7 h-7 bg-gradient-to-br from-emerald-400 to-teal-500 text-white text-xs font-bold rounded-lg flex items-center justify-center flex-shrink-0 z-10 shadow-sm">
                        {i + 1}
                      </div>
                      {/* Step text */}
                      <div className="flex-1 pb-4">
                        <p className="text-sm text-emerald-900 leading-relaxed pt-0.5">{step}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Who can fix + estimated time footer */}
                <div className="flex items-center gap-4 pt-3 border-t border-emerald-200 mt-1">
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg ${fixerInfo.color}`}>
                    {fixerInfo.icon}
                    {fixerInfo.label}
                  </div>
                  {pl.estimatedEffort && (
                    <div className="flex items-center gap-1 text-xs text-emerald-700">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Estimated time: <strong>{pl.estimatedEffort}</strong></span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ===== Section 6: Before / After code example ===== */}
          {pl.beforeAfter && (
            <div className="px-5 pt-3 pb-3">
              <SectionTitle icon={<FileCode className="w-4 h-4" />} title="Before & After (Code Example)" color="indigo" />
              <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
                {/* Explanation banner */}
                <div className="px-5 py-3 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-indigo-100/80">
                  <p className="text-xs text-indigo-700 font-medium flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 flex-shrink-0 text-indigo-500" />
                    {pl.beforeAfter.explanation}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200/80">
                  {/* Before */}
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="w-5 h-5 bg-gradient-to-br from-red-400 to-rose-500 rounded-md flex items-center justify-center flex-shrink-0 shadow-sm">
                        <X className="w-3 h-3 text-white" />
                      </span>
                      <span className="text-[10px] font-bold text-red-700 uppercase tracking-widest">Before (Problem)</span>
                    </div>
                    <pre className="text-xs bg-slate-900 text-red-300 p-4 rounded-xl overflow-x-auto font-mono leading-relaxed border border-slate-800">
                      <code>{pl.beforeAfter.before}</code>
                    </pre>
                  </div>

                  {/* After */}
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="w-5 h-5 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-md flex items-center justify-center flex-shrink-0 shadow-sm">
                        <Check className="w-3 h-3 text-white" />
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest">After (Fixed)</span>
                    </div>
                    <pre className="text-xs bg-slate-900 text-emerald-300 p-4 rounded-xl overflow-x-auto font-mono leading-relaxed border border-slate-800">
                      <code>{pl.beforeAfter.after}</code>
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===== Section 7: Affected element (CSS selector + HTML) ===== */}
          {v.element?.selector && (
            <div className="px-5 pt-3 pb-3">
              <SectionTitle icon={<Code className="w-4 h-4" />} title="Affected Element" color="slate" />
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div>
                  <p className="text-xs text-slate-400 mb-1.5 font-medium">CSS Selector (for developers)</p>
                  <code className="block text-xs bg-white text-slate-700 p-3 rounded-lg border border-slate-200 overflow-x-auto font-mono">
                    {v.element.selector}
                  </code>
                </div>
                {v.element.html && (
                  <div>
                    <p className="text-xs text-slate-400 mb-1.5 font-medium">HTML Code</p>
                    <pre className="text-xs bg-slate-800 text-emerald-400 p-3 rounded-lg overflow-x-auto font-mono leading-relaxed">
                      <code>{v.element.html.substring(0, 500)}</code>
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===== Section 8: WCAG Details ===== */}
          <div className="px-5 pt-3 pb-3">
            <SectionTitle icon={<Shield className="w-4 h-4" />} title="WCAG Standard Reference" color="indigo" />
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100/80 rounded-2xl p-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mb-1">Criterion</p>
                  <p className="text-sm font-bold text-indigo-900">WCAG {v.wcagCriterion || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mb-1">Level</p>
                  <p className="text-sm font-bold text-indigo-900">{v.wcagLevel || '?'}</p>
                </div>
                {v.wcagTitle && (
                  <div>
                    <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mb-1">Title</p>
                    <p className="text-sm font-bold text-indigo-900">{v.wcagTitle}</p>
                  </div>
                )}
                {v.principle && (
                  <div>
                    <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mb-1">Principle</p>
                    <p className="text-sm font-bold text-indigo-900">{v.principle}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ===== Section 9: Detected by engines ===== */}
          <div className="px-5 pt-3 pb-3">
            <SectionTitle icon={<Accessibility className="w-4 h-4" />} title="Detected By" color="indigo" />
            <div className="flex gap-2 flex-wrap">
              {(v.detectedBy || []).map((engine) => {
                const engineNames = {
                  axe: { name: 'axe-core', desc: 'Deque Systems', gradient: 'from-blue-500 to-indigo-600' },
                  lighthouse: { name: 'Lighthouse', desc: 'Google', gradient: 'from-amber-500 to-orange-600' },
                  pa11y: { name: 'HTML_CodeSniffer', desc: 'pa11y', gradient: 'from-purple-500 to-violet-600' },
                  shopify: { name: 'Shopify Checks', desc: 'Custom', gradient: 'from-emerald-500 to-teal-600' },
                };
                const eng = engineNames[engine] || { name: engine, desc: '', gradient: 'from-slate-400 to-slate-500' };
                return (
                  <div
                    key={engine}
                    className="inline-flex items-center gap-2.5 px-4 py-2.5 bg-white text-slate-700 text-xs font-medium rounded-xl border border-slate-200/80 shadow-sm card-hover"
                  >
                    <div className={`w-6 h-6 rounded-lg bg-gradient-to-br ${eng.gradient} flex items-center justify-center`}>
                      <CheckCircle className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-800">{eng.name}</span>
                      <span className="text-slate-400 ml-1 font-normal">by {eng.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ===== Section 10: Technical details (collapsible) ===== */}
          <div className="px-5 pt-2 pb-5">
            <TechnicalDetails violation={v} />
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== SUB-COMPONENTS ====================

function SectionTitle({ icon, title, color }) {
  const gradientMap = {
    red: 'from-red-400 to-rose-500',
    amber: 'from-amber-400 to-orange-500',
    emerald: 'from-emerald-400 to-teal-500',
    indigo: 'from-indigo-400 to-purple-500',
    slate: 'from-slate-400 to-slate-500',
  };
  const gradient = gradientMap[color] || gradientMap.slate;

  return (
    <div className="flex items-center gap-2.5 mb-3">
      <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${gradient} text-white flex items-center justify-center shadow-sm`}>
        {icon}
      </div>
      <h4 className="text-sm font-bold text-slate-800 tracking-tight">{title}</h4>
    </div>
  );
}

function ElementScreenshot({ screenshot, selector, title }) {
  const [zoomed, setZoomed] = useState(false);

  if (!screenshot) return null;

  const imgSrc = `data:image/jpeg;base64,${screenshot}`;

  return (
    <div>
      {/* Screenshot card */}
      <div
        className="relative group rounded-xl overflow-hidden border-2 border-red-200 bg-white cursor-pointer hover:border-red-400 transition-all shadow-sm hover:shadow-md"
        onClick={(e) => { e.stopPropagation(); setZoomed(true); }}
        role="button"
        tabIndex={0}
        aria-label="Click to zoom screenshot"
        onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); setZoomed(true); } }}
      >
        {/* Top label bar */}
        <div className="bg-gradient-to-r from-red-600 to-rose-600 text-white px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4" />
            <span className="text-xs font-semibold">Red highlight shows the problem area</span>
          </div>
          <span className="text-[10px] bg-white/20 px-2.5 py-0.5 rounded-full font-medium border border-white/10">Click to zoom</span>
        </div>

        {/* Image */}
        <div className="relative">
          <img
            src={imgSrc}
            alt={`Screenshot highlighting: ${title || selector || 'accessibility issue'}`}
            className="w-full h-auto max-h-80 object-contain bg-slate-50"
            loading="lazy"
          />
          {/* Zoom overlay hint */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center">
            <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/70 text-white text-sm font-medium px-4 py-2 rounded-full flex items-center gap-2 shadow-lg">
              <ZoomIn className="w-4 h-4" />
              Click to zoom in
            </span>
          </div>
        </div>

        {/* Bottom info bar */}
        {selector && (
          <div className="px-4 py-2 bg-slate-50 border-t border-slate-200">
            <p className="text-xs text-slate-500 truncate font-mono">
              <span className="text-slate-400">Element: </span>{selector}
            </p>
          </div>
        )}
      </div>

      {/* Fullscreen zoom modal */}
      {zoomed && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
          onClick={(e) => { e.stopPropagation(); setZoomed(false); }}
          role="dialog"
          aria-label="Zoomed screenshot"
        >
          <div
            className="relative max-w-6xl w-full max-h-[92vh] animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={(e) => { e.stopPropagation(); setZoomed(false); }}
              className="absolute -top-3 -right-3 w-10 h-10 bg-white rounded-full shadow-xl flex items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer z-10 transition-colors"
              aria-label="Close zoom"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Title bar */}
            <div className="bg-red-600 text-white px-5 py-3 rounded-t-xl flex items-center gap-3">
              <Camera className="w-5 h-5" />
              <div className="flex-1 min-w-0">
                <span className="text-base font-bold">{title || 'Accessibility Issue'}</span>
                <p className="text-red-200 text-xs mt-0.5">Red highlight marks the exact element with the issue — look at the labeled area</p>
              </div>
            </div>

            {/* Image */}
            <div className="bg-white rounded-b-xl overflow-auto max-h-[calc(92vh-80px)] border-2 border-red-300">
              <img
                src={imgSrc}
                alt={`Zoomed screenshot highlighting: ${title || 'accessibility issue'}`}
                className="w-full h-auto"
              />
            </div>

            {/* Caption below */}
            {selector && (
              <div className="mt-2 text-center">
                <p className="text-xs text-white/60 font-mono">{selector}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function TechnicalDetails({ violation }) {
  const [show, setShow] = useState(false);
  const tech = violation.technical;

  if (!tech) return null;

  return (
    <div className="border-t border-slate-100 pt-3">
      <button
        onClick={(e) => { e.stopPropagation(); setShow(!show); }}
        className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 transition-colors cursor-pointer font-medium"
      >
        <Code className="w-3.5 h-3.5" />
        {show ? 'Hide' : 'Show'} Technical Details (for developers)
        {show ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>

      {show && (
        <div className="mt-3 bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3 animate-fade-in">
          {tech.ruleIds?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1">Rule IDs</p>
              <div className="flex gap-1.5 flex-wrap">
                {tech.ruleIds.map((id, i) => (
                  <code key={i} className="text-xs bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700 font-mono">{id}</code>
                ))}
              </div>
            </div>
          )}
          {tech.messages?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1">Raw Messages from Each Engine</p>
              <div className="space-y-1.5">
                {tech.messages.map((msg, i) => (
                  <div key={i} className="bg-white rounded-lg p-2.5 border border-slate-200">
                    <span className="text-xs font-bold text-indigo-600 uppercase">{msg.engine}</span>
                    <p className="text-xs text-slate-600 mt-0.5">{msg.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {tech.tags?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1">Tags</p>
              <div className="flex gap-1 flex-wrap">
                {tech.tags.map((tag, i) => (
                  <span key={i} className="text-xs bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-500">{tag}</span>
                ))}
              </div>
            </div>
          )}
          {tech.helpUrls?.filter(Boolean).length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1">Learn More</p>
              {tech.helpUrls.filter(Boolean).map((url, i) => (
                <a
                  key={i}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-700 font-medium"
                >
                  <BookOpen className="w-3 h-3" />
                  Documentation <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
