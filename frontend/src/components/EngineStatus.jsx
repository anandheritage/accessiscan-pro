import { CheckCircle, XCircle, Scan, BarChart3, Layers, ShoppingBag } from 'lucide-react';

export default function EngineStatus({ engineSummaries }) {
  if (!engineSummaries || engineSummaries.length === 0) return null;

  const engineLabels = {
    axe: {
      name: 'axe-core',
      fullName: 'axe-core by Deque Systems',
      description: 'Tests ARIA usage, form labels, keyboard accessibility, link text, and ~90 WCAG rules.',
      icon: <Scan className="w-5 h-5" />,
      strengths: ['ARIA attributes', 'Form labels', 'Keyboard traps'],
      gradient: 'from-blue-500 to-indigo-600',
    },
    lighthouse: {
      name: 'Lighthouse',
      fullName: 'Google Lighthouse',
      description: 'Tests color contrast, document structure, meta tags, tab order, and overall accessibility score.',
      icon: <BarChart3 className="w-5 h-5" />,
      strengths: ['Color contrast', 'Document structure', 'Meta tags'],
      gradient: 'from-amber-500 to-orange-600',
    },
    pa11y: {
      name: 'HTML_CodeSniffer',
      fullName: 'pa11y (HTML_CodeSniffer)',
      description: 'Strictest engine — heading hierarchy, semantic HTML, reading order, and all AAA-level rules.',
      icon: <Layers className="w-5 h-5" />,
      strengths: ['Heading hierarchy', 'Semantic HTML', 'AAA rules'],
      gradient: 'from-purple-500 to-violet-600',
    },
    shopify: {
      name: 'Shopify Checks',
      fullName: 'Custom Ecommerce Checks',
      description: 'Custom checks for Shopify patterns: product images, cart buttons, sliders, popups, and headings.',
      icon: <ShoppingBag className="w-5 h-5" />,
      strengths: ['Product images', 'Cart buttons', 'Heading structure'],
      gradient: 'from-emerald-500 to-teal-600',
    },
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
      {engineSummaries.map((eng) => {
        const info = engineLabels[eng.engine] || {
          name: eng.engine,
          fullName: eng.engine,
          description: '',
          icon: <Scan className="w-5 h-5" />,
          strengths: [],
          gradient: 'from-slate-400 to-slate-500',
        };
        const hasError = !!eng.error;

        return (
          <div
            key={eng.engine}
            className={`bg-white rounded-2xl border overflow-hidden card-hover ${
              hasError
                ? 'border-red-200'
                : 'border-slate-200/80'
            }`}
          >
            {/* Engine header with gradient */}
            <div className={`px-5 py-4 ${hasError ? 'bg-red-50' : `bg-gradient-to-r ${info.gradient}`}`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm ${
                  hasError ? 'bg-red-100 text-red-500' : 'bg-white/20 text-white'
                }`}>
                  {info.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <span className={`text-sm font-bold block ${hasError ? 'text-red-800' : 'text-white'}`}>{info.name}</span>
                  {!hasError && (
                    <span className="text-xs text-white/70 block">{info.fullName}</span>
                  )}
                </div>
                {!hasError && (
                  <CheckCircle className="w-5 h-5 text-white/80 flex-shrink-0" />
                )}
                {hasError && (
                  <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                )}
              </div>
            </div>

            {/* Engine body */}
            <div className="px-5 py-4">
              <p className="text-xs text-slate-500 mb-4 leading-relaxed">{info.description}</p>

              {hasError ? (
                <div className="bg-red-50 rounded-xl p-3 border border-red-100">
                  <p className="text-xs font-medium text-red-700">Engine Error</p>
                  <p className="text-xs text-red-600 mt-0.5">{eng.error}</p>
                </div>
              ) : (
                <>
                  <div className="flex items-baseline gap-1.5 mb-3">
                    <span className="text-3xl font-extrabold text-slate-800 tracking-tight">{eng.violations}</span>
                    <span className="text-xs text-slate-500 font-medium">issues found</span>
                  </div>

                  {eng.score !== undefined && eng.score !== null && (
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-slate-500 font-medium">Accessibility Score</span>
                        <span className={`font-bold ${
                          eng.score >= 90 ? 'text-emerald-600' : eng.score >= 70 ? 'text-amber-600' : 'text-red-600'
                        }`}>{eng.score}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ease-out bg-gradient-to-r ${
                            eng.score >= 90 ? 'from-emerald-400 to-teal-500' : eng.score >= 70 ? 'from-amber-400 to-orange-500' : 'from-red-400 to-rose-500'
                          }`}
                          style={{ width: `${eng.score}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Strengths */}
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {info.strengths.map((s) => (
                      <span key={s} className="px-2 py-0.5 bg-slate-50 text-slate-500 text-[10px] rounded-full border border-slate-100 font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
