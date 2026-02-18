import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from 'recharts';

const SEVERITY_COLORS = {
  critical: '#ef4444',
  major: '#f97316',
  minor: '#eab308',
  best_practice: '#3b82f6',
};

const PRINCIPLE_COLORS = {
  Perceivable: '#6366f1',
  Operable: '#8b5cf6',
  Understandable: '#a855f7',
  Robust: '#d946ef',
  Unknown: '#94a3b8',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900 text-white text-xs px-4 py-3 rounded-xl shadow-xl border border-slate-700">
      <p className="font-semibold mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-slate-300">
          {p.name}: <span className="font-bold text-white">{p.value}</span>
        </p>
      ))}
    </div>
  );
};

const renderCustomLabel = ({ name, value, cx, cy, midAngle, innerRadius, outerRadius }) => {
  const RADIAN = Math.PI / 180;
  const radius = outerRadius + 25;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text
      x={x}
      y={y}
      fill="#475569"
      textAnchor={x > cx ? 'start' : 'end'}
      dominantBaseline="central"
      className="text-xs font-medium"
    >
      {name} ({value})
    </text>
  );
};

export default function ComplianceChart({ summary }) {
  if (!summary) return null;

  const principleData = Object.entries(summary.principleBreakdown || {}).map(([name, data]) => ({
    name,
    total: data.total,
    critical: data.critical || 0,
    major: data.major || 0,
    minor: data.minor || 0,
  }));

  const severityData = [
    { name: 'Critical', value: summary.bySeverity?.critical || 0, color: SEVERITY_COLORS.critical },
    { name: 'Major', value: summary.bySeverity?.major || 0, color: SEVERITY_COLORS.major },
    { name: 'Minor', value: summary.bySeverity?.minor || 0, color: SEVERITY_COLORS.minor },
    { name: 'Best Practice', value: summary.bySeverity?.best_practice || 0, color: SEVERITY_COLORS.best_practice },
  ].filter(d => d.value > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Issues by WCAG Principle */}
      {principleData.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 card-hover">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Issues by WCAG Principle</h3>
          <p className="text-xs text-slate-500 mb-5">Distribution across the 4 WCAG pillars</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={principleData} layout="vertical" margin={{ left: 10, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#475569', fontWeight: 500 }} width={100} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }} />
              <Bar dataKey="total" radius={[0, 6, 6, 0]} barSize={20}>
                {principleData.map((entry) => (
                  <Cell key={entry.name} fill={PRINCIPLE_COLORS[entry.name] || PRINCIPLE_COLORS.Unknown} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Issues by Severity */}
      {severityData.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 card-hover">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Issues by Severity</h3>
          <p className="text-xs text-slate-500 mb-5">Proportion of issues at each severity level</p>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={severityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                  label={renderCustomLabel}
                  stroke="none"
                >
                  {severityData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Legend */}
          <div className="flex flex-wrap justify-center gap-4 mt-3">
            {severityData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5">
                <span
                  className="w-3 h-3 rounded-full shadow-sm"
                  style={{ backgroundColor: d.color }}
                />
                <span className="text-xs text-slate-600 font-medium">{d.name} <span className="text-slate-400">({d.value})</span></span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
