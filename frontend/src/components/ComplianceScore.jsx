import { CheckCircle, XCircle, AlertTriangle, Scale, TrendingUp, TrendingDown } from 'lucide-react';

export default function ComplianceScore({ scores }) {
  if (!scores) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <ScoreGauge
        label="WCAG 2.1 AA Compliance"
        score={scores.aa?.score || 0}
        failed={scores.aa?.failed || 0}
        total={scores.aa?.total || 0}
        description="Required for ADA compliance. US federal law expects this level."
        requirement="Required"
        requirementColor="from-red-500 to-rose-500"
      />
      <ScoreGauge
        label="WCAG 2.1 AAA Compliance"
        score={scores.aaa?.score || 0}
        failed={scores.aaa?.failed || 0}
        total={scores.aaa?.total || 0}
        description="The highest level of accessibility. Recommended for the best user experience."
        requirement="Recommended"
        requirementColor="from-amber-500 to-orange-500"
      />
    </div>
  );
}

function ScoreGauge({ label, score, failed, total, description, requirement, requirementColor }) {
  const getColor = (s) => {
    if (s >= 90) return {
      text: 'text-emerald-600',
      bg: 'bg-emerald-500',
      gradient: 'from-emerald-400 to-teal-500',
      ring: 'ring-emerald-100',
      lightBg: 'bg-gradient-to-br from-emerald-50 to-teal-50',
    };
    if (s >= 70) return {
      text: 'text-amber-600',
      bg: 'bg-amber-500',
      gradient: 'from-amber-400 to-orange-500',
      ring: 'ring-amber-100',
      lightBg: 'bg-gradient-to-br from-amber-50 to-orange-50',
    };
    return {
      text: 'text-red-600',
      bg: 'bg-red-500',
      gradient: 'from-red-400 to-rose-500',
      ring: 'ring-red-100',
      lightBg: 'bg-gradient-to-br from-red-50 to-rose-50',
    };
  };

  const colors = getColor(score);

  const getVerdict = (s) => {
    if (s >= 95) return { icon: <CheckCircle className="w-4 h-4 text-emerald-500" />, text: 'Excellent', description: 'Very few issues found.' };
    if (s >= 85) return { icon: <CheckCircle className="w-4 h-4 text-emerald-500" />, text: 'Good', description: 'Minor issues to address.' };
    if (s >= 70) return { icon: <AlertTriangle className="w-4 h-4 text-amber-500" />, text: 'Needs Work', description: 'Several criteria have issues.' };
    return { icon: <XCircle className="w-4 h-4 text-red-500" />, text: 'Poor', description: 'Many criteria not met.' };
  };

  const verdict = getVerdict(score);
  const passed = total - failed;

  // Calculate the circle dasharray for SVG gauge
  const circumference = 2 * Math.PI * 42;
  const dashOffset = circumference - (score / 100) * circumference;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 card-hover overflow-hidden relative">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1.5">
            <Scale className="w-4 h-4 text-slate-400" />
            <h3 className="text-sm font-bold text-slate-900">{label}</h3>
          </div>
          <span className={`inline-flex items-center px-2.5 py-0.5 text-[10px] font-bold text-white rounded-full bg-gradient-to-r ${requirementColor} uppercase tracking-wider`}>
            {requirement}
          </span>
          <p className="text-xs text-slate-500 mt-2 leading-relaxed">{description}</p>
        </div>

        {/* Circular gauge */}
        <div className="relative w-24 h-24 flex-shrink-0">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
            {/* Background circle */}
            <circle cx="48" cy="48" r="42" fill="none" stroke="#f1f5f9" strokeWidth="6" />
            {/* Score arc */}
            <circle
              cx="48" cy="48" r="42" fill="none"
              stroke="url(#scoreGradient)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-1000 ease-out"
            />
            <defs>
              <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={score >= 90 ? '#10b981' : score >= 70 ? '#f59e0b' : '#ef4444'} />
                <stop offset="100%" stopColor={score >= 90 ? '#14b8a6' : score >= 70 ? '#f97316' : '#f43f5e'} />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-2xl font-extrabold ${colors.text} leading-none`}>{score}%</span>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-3">
        <div
          className={`h-full bg-gradient-to-r ${colors.gradient} rounded-full transition-all duration-1000 ease-out`}
          style={{ width: `${score}%` }}
        />
      </div>

      {/* Verdict */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {verdict.icon}
          <span className="text-sm font-semibold text-slate-700">{verdict.text}</span>
          <span className="text-xs text-slate-400">&mdash; {verdict.description}</span>
        </div>
      </div>

      {/* Pass / Fail */}
      <div className="mt-3 flex items-center gap-5 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400" />
          <span className="text-slate-600"><strong>{passed}</strong> passing</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-red-400 to-rose-400" />
          <span className="text-slate-600"><strong>{failed}</strong> with issues</span>
        </div>
        <span className="text-slate-400 ml-auto">of {total} criteria</span>
      </div>
    </div>
  );
}
