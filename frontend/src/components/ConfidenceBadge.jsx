import { ShieldCheck, ShieldAlert, ShieldQuestion } from 'lucide-react';

export default function ConfidenceBadge({ confidence, detectedBy }) {
  const engineCount = detectedBy?.length || 0;

  const configs = {
    confirmed: {
      icon: <ShieldCheck className="w-3.5 h-3.5" />,
      label: 'Confirmed',
      count: `${engineCount}/4`,
      gradient: 'from-red-500 to-rose-500',
    },
    likely: {
      icon: <ShieldAlert className="w-3.5 h-3.5" />,
      label: 'Likely',
      count: `${engineCount}/4`,
      gradient: 'from-orange-500 to-amber-500',
    },
    needs_review: {
      icon: <ShieldQuestion className="w-3.5 h-3.5" />,
      label: 'Needs Review',
      count: `${engineCount}/4`,
      gradient: 'from-amber-500 to-yellow-500',
    },
  };

  const config = configs[confidence] || configs.needs_review;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-gradient-to-r ${config.gradient} text-white shadow-sm`}
      title={`Detected by ${engineCount} engine(s): ${detectedBy?.join(', ')}`}
    >
      {config.icon}
      {config.label}
      <span className="opacity-70 text-[10px]">({config.count})</span>
    </span>
  );
}
