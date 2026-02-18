import { AlertTriangle, AlertCircle, Info, Lightbulb, ShieldCheck, ShieldAlert, HelpCircle } from 'lucide-react';

export default function SummaryCards({ summary }) {
  if (!summary) return null;

  const cards = [
    {
      label: 'Total Issues',
      value: summary.totalViolations,
      icon: <AlertTriangle className="w-5 h-5" />,
      color: 'text-slate-700',
      iconBg: 'from-slate-400 to-slate-500',
      border: 'border-slate-200/80',
      bg: 'bg-white',
      tooltip: 'Total number of accessibility issues detected across all 4 engines, after deduplication',
    },
    {
      label: 'Critical',
      value: summary.bySeverity?.critical || 0,
      icon: <AlertCircle className="w-5 h-5" />,
      color: 'text-red-600',
      iconBg: 'from-red-400 to-red-500',
      border: 'border-red-200/80',
      bg: 'bg-white',
      tooltip: 'Must fix immediately — these completely block users with disabilities',
      subtitle: summary.bySeverity?.critical > 0 ? 'Fix first!' : 'None found',
      subtitleColor: summary.bySeverity?.critical > 0 ? 'text-red-500' : 'text-emerald-500',
    },
    {
      label: 'Major',
      value: summary.bySeverity?.major || 0,
      icon: <AlertTriangle className="w-5 h-5" />,
      color: 'text-orange-600',
      iconBg: 'from-orange-400 to-orange-500',
      border: 'border-orange-200/80',
      bg: 'bg-white',
      tooltip: 'Significantly impacts usability — should be fixed soon',
      subtitle: 'Should fix',
      subtitleColor: 'text-slate-500',
    },
    {
      label: 'Minor',
      value: summary.bySeverity?.minor || 0,
      icon: <Info className="w-5 h-5" />,
      color: 'text-amber-600',
      iconBg: 'from-amber-400 to-amber-500',
      border: 'border-amber-200/80',
      bg: 'bg-white',
      tooltip: 'Minor issues that degrade the experience but do not block functionality',
      subtitle: 'Good to fix',
      subtitleColor: 'text-slate-500',
    },
    {
      label: 'Best Practice',
      value: summary.bySeverity?.best_practice || 0,
      icon: <Lightbulb className="w-5 h-5" />,
      color: 'text-blue-600',
      iconBg: 'from-blue-400 to-blue-500',
      border: 'border-blue-200/80',
      bg: 'bg-white',
      tooltip: 'Not a WCAG violation, but recommended best practices',
      subtitle: 'Recommended',
      subtitleColor: 'text-slate-500',
    },
    {
      label: 'Confirmed',
      value: summary.confirmed || 0,
      icon: <ShieldAlert className="w-5 h-5" />,
      color: 'text-rose-600',
      iconBg: 'from-rose-400 to-rose-500',
      border: 'border-rose-200/80',
      bg: 'bg-white',
      tooltip: 'Detected by 2+ engines — highest confidence, definitely real issues',
      subtitle: `${summary.likely || 0} likely, ${summary.needsReview || 0} review`,
      subtitleColor: 'text-slate-500',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 stagger-children">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`${card.bg} ${card.border} border rounded-2xl p-4 card-hover relative group`}
        >
          {/* Icon */}
          <div className={`w-9 h-9 bg-gradient-to-br ${card.iconBg} rounded-xl flex items-center justify-center text-white mb-3 shadow-sm`}>
            {card.icon}
          </div>

          {/* Label */}
          <span className="text-xs font-medium text-slate-500 block mb-1">{card.label}</span>

          {/* Value */}
          <p className={`text-3xl font-extrabold ${card.color} tracking-tight`}>{card.value}</p>

          {/* Subtitle */}
          {card.subtitle && (
            <p className={`text-[11px] ${card.subtitleColor} mt-1 font-medium`}>{card.subtitle}</p>
          )}

          {/* Tooltip trigger */}
          <div className="absolute top-3 right-3">
            <HelpCircle className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-400 cursor-help transition-colors" />
            <div className="absolute bottom-full right-0 mb-2 w-56 p-3 bg-slate-900 text-white text-xs rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20 shadow-xl pointer-events-none leading-relaxed">
              {card.tooltip}
              <div className="absolute top-full right-3 -mt-1 w-2 h-2 bg-slate-900 rotate-45" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
