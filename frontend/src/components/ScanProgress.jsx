import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  Loader2,
  CheckCircle,
  XCircle,
  Shield,
  Globe,
  Clock,
  AlertTriangle,
  RefreshCw,
  Scan,
  Layers,
  ShoppingBag,
  BarChart3,
  Search,
  Sparkles,
} from 'lucide-react';

const ENGINE_STEPS = [
  {
    key: 'Browser',
    label: 'Launching browser',
    description: 'Starting a headless Chrome browser to render the page',
    icon: <Globe className="w-4 h-4" />,
  },
  {
    key: 'Page Load',
    label: 'Loading your page',
    description: 'Navigating to the URL and waiting for all content to load',
    icon: <Search className="w-4 h-4" />,
  },
  {
    key: 'axe-core',
    label: 'Engine 1: axe-core',
    description: 'Scanning ~90 WCAG rules for ARIA, form labels, keyboard traps',
    icon: <Scan className="w-4 h-4" />,
  },
  {
    key: 'Lighthouse',
    label: 'Engine 2: Lighthouse',
    description: 'Running Google Lighthouse for color contrast, structure, meta tags',
    icon: <BarChart3 className="w-4 h-4" />,
  },
  {
    key: 'pa11y',
    label: 'Engine 3: HTML_CodeSniffer',
    description: 'Running ~250 WCAG sniff rules for heading hierarchy, semantic HTML',
    icon: <Layers className="w-4 h-4" />,
  },
  {
    key: 'Shopify',
    label: 'Shopify & ecommerce checks',
    description: 'Checking product images, cart buttons, sliders, headings, popups',
    icon: <ShoppingBag className="w-4 h-4" />,
  },
  {
    key: 'Consolidation',
    label: 'Consolidating results',
    description: 'Merging results, removing duplicates, calculating confidence',
    icon: <Layers className="w-4 h-4" />,
  },
  {
    key: 'Screenshots',
    label: 'Capturing screenshots',
    description: 'Taking screenshots of each issue with red highlights',
    icon: <Globe className="w-4 h-4" />,
  },
  {
    key: 'Enrichment',
    label: 'Preparing your report',
    description: 'Translating findings into plain language with fix instructions',
    icon: <Sparkles className="w-4 h-4" />,
  },
];

const ERROR_TIPS = {
  'net::ERR_NAME_NOT_RESOLVED': {
    title: 'Website Not Found',
    explanation: 'The URL you entered could not be found. The domain name may be misspelled or the site may be down.',
    suggestions: [
      'Double-check the URL for typos',
      'Make sure the website is accessible in a regular browser',
      'Try including "www." if you did not already',
    ],
  },
  'net::ERR_CONNECTION_REFUSED': {
    title: 'Connection Refused',
    explanation: 'The website refused the connection. It may be down, behind a firewall, or blocking automated tools.',
    suggestions: [
      'Verify the site is live by opening it in a browser',
      'Check if the site requires a VPN or is IP-restricted',
      'Try again in a few minutes',
    ],
  },
  'Navigation timeout': {
    title: 'Page Load Timeout',
    explanation: 'The page took too long to load (over 60 seconds).',
    suggestions: [
      'Check if the site loads slowly in a regular browser too',
      'Try scanning a specific inner page instead of the homepage',
      'The site may have heavy third-party scripts',
    ],
  },
  'timeout': {
    title: 'Scan Timeout',
    explanation: 'The scan took too long to complete. The page may be very large or complex.',
    suggestions: [
      'Try scanning a simpler page first',
      'Check your internet connection',
      'Try again — it may have been a temporary issue',
    ],
  },
  'default': {
    title: 'Scan Failed',
    explanation: 'Something went wrong. This can happen with sites that block automated browsers.',
    suggestions: [
      'Make sure the URL is correct and publicly accessible',
      'Try scanning a different page on the same site',
      'Sites with Cloudflare or CAPTCHA may block automated scans',
    ],
  },
};

function getErrorInfo(errorMessage) {
  if (!errorMessage) return ERROR_TIPS['default'];
  for (const [key, info] of Object.entries(ERROR_TIPS)) {
    if (key !== 'default' && errorMessage.toLowerCase().includes(key.toLowerCase())) {
      return info;
    }
  }
  return ERROR_TIPS['default'];
}

function formatTime(seconds) {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}

export default function ScanProgress({ scanId, onComplete, onError }) {
  const [status, setStatus] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const intervalRef = useRef(null);
  const timerRef = useRef(null);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    if (!scanId) return;

    const pollStatus = async () => {
      try {
        const response = await axios.get(`/api/scan/${scanId}/status`);
        const data = response.data;
        setStatus(data);

        if (data.status === 'completed') {
          clearInterval(intervalRef.current);
          clearInterval(timerRef.current);
          setTimeout(() => onComplete(scanId), 1200);
        } else if (data.status === 'error') {
          clearInterval(intervalRef.current);
          clearInterval(timerRef.current);
        }
      } catch (error) {
        // Keep polling
      }
    };

    pollStatus();
    intervalRef.current = setInterval(pollStatus, 1200);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [scanId, onComplete, onError]);

  useEffect(() => {
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const progress = status?.progress || 0;
  const currentEngine = status?.currentEngine || 'Browser';
  const message = status?.message || 'Starting scan...';
  const isError = status?.status === 'error';
  const isComplete = status?.status === 'completed';

  const getCurrentStepIndex = () => {
    const idx = ENGINE_STEPS.findIndex(s => s.key === currentEngine);
    return idx >= 0 ? idx : 0;
  };
  const currentStepIndex = getCurrentStepIndex();

  const estimatedTotal = progress > 10 ? Math.round((elapsedSeconds / progress) * 100) : 50;
  const estimatedRemaining = Math.max(0, estimatedTotal - elapsedSeconds);

  return (
    <div className="w-full max-w-3xl mx-auto animate-fade-in-up">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xl shadow-black/5 overflow-hidden">

        {/* Top banner */}
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 animate-gradient px-8 py-7 text-white relative overflow-hidden">
          {/* Subtle pattern */}
          <div className="absolute inset-0 opacity-[0.04]" style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '16px 16px'
          }} />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/10">
                <Shield className="w-6 h-6 text-white animate-pulse-slow" />
              </div>
              <div>
                <h2 className="text-lg font-bold">Scanning for Accessibility Issues</h2>
                <p className="text-indigo-200 text-xs">Testing against WCAG 2.1 AA & AAA</p>
              </div>
            </div>

            {/* URL being scanned */}
            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 flex items-center gap-3 border border-white/10">
              <Globe className="w-5 h-5 text-indigo-200 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] text-indigo-300 uppercase tracking-wider font-medium mb-0.5">
                  {status?.scanMode === 'full' ? 'Website being scanned' : 'Page being scanned'}
                </p>
                <p className="text-sm font-medium text-white truncate">{status?.url || 'Loading...'}</p>
              </div>
            </div>

            {/* Scan config chips */}
            {(status?.scanMode || status?.viewport) && (
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                {status?.scanMode && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 text-xs font-medium text-indigo-100 rounded-full border border-white/10">
                    {status.scanMode === 'full' ? 'Full Website' : 'Single Page'}
                  </span>
                )}
                {status?.viewport && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 text-xs font-medium text-indigo-100 rounded-full border border-white/10">
                    {status.viewport === 'desktop' ? 'Desktop' : status.viewport === 'mobile' ? 'Mobile' : 'Desktop + Mobile'}
                  </span>
                )}
              </div>
            )}

            {/* Progress bar */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-indigo-100 font-medium">{message}</span>
                <span className="text-2xl font-extrabold text-white tabular-nums">{progress}%</span>
              </div>
              <div className="h-2.5 bg-white/15 rounded-full overflow-hidden backdrop-blur-sm">
                <div
                  className="h-full bg-white rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between mt-2 text-xs text-indigo-200">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3 h-3" />
                  Elapsed: {formatTime(elapsedSeconds)}
                </span>
                {progress > 10 && !isComplete && !isError && (
                  <span>~{formatTime(estimatedRemaining)} remaining</span>
                )}
                {isComplete && (
                  <span className="text-emerald-300 font-semibold">Scan complete!</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Engine steps */}
        <div className="px-8 py-6">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
            Scan Progress
          </h3>
          <div className="space-y-1.5">
            {ENGINE_STEPS.map((step, index) => {
              const isActive = index === currentStepIndex && !isComplete && !isError;
              const isDone = index < currentStepIndex || isComplete;

              return (
                <div
                  key={step.key}
                  className={`flex items-start gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                    isActive
                      ? 'bg-indigo-50/80 border border-indigo-200/80 shadow-sm'
                      : isDone
                      ? 'bg-emerald-50/50 border border-emerald-100/80'
                      : 'bg-slate-50/30 border border-transparent'
                  }`}
                >
                  <div className="flex flex-col items-center pt-0.5">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                      isDone
                        ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-sm'
                        : isActive
                        ? 'bg-gradient-to-br from-indigo-400 to-purple-500 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-400'
                    }`}>
                      {isDone ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : isActive ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <span className="text-[10px] font-bold">{index + 1}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          isActive ? 'text-indigo-800' : isDone ? 'text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        {step.label}
                      </span>
                      {isActive && (
                        <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-bold rounded-full uppercase tracking-wider">
                          Running
                        </span>
                      )}
                      {isDone && (
                        <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">Done</span>
                      )}
                    </div>
                    {(isActive || isDone) && (
                      <p className={`text-xs mt-0.5 leading-relaxed ${
                        isActive ? 'text-indigo-600' : 'text-emerald-600/60'
                      }`}>
                        {step.description}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Error display */}
        {isError && (
          <div className="px-8 pb-8">
            <ErrorDisplay
              errorMessage={status.error}
              url={status.url}
              onRetry={() => window.location.reload()}
            />
          </div>
        )}

        {/* Completed state */}
        {isComplete && (
          <div className="px-8 pb-6">
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/80 rounded-2xl p-6 flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-base font-bold text-emerald-800">Scan Complete!</h3>
                <p className="text-sm text-emerald-700 mt-1">{message}</p>
                <p className="text-xs text-emerald-600 mt-1.5 font-medium">
                  Completed in {formatTime(elapsedSeconds)}. Redirecting to your report...
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tips */}
      {!isError && !isComplete && (
        <div className="mt-6 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
            While you wait
          </h4>
          <div className="space-y-3 text-sm text-slate-600">
            <TipItem text="Each scan runs 4 independent accessibility engines for maximum coverage." />
            <TipItem text="Issues flagged by 2+ engines are marked as 'Confirmed' for high confidence." />
            <TipItem text="Your report will include plain-language fix instructions anyone can follow." />
            <TipItem text="Scans typically take 30-60 seconds depending on page complexity." />
          </div>
        </div>
      )}
    </div>
  );
}

function ErrorDisplay({ errorMessage, url, onRetry }) {
  const errorInfo = getErrorInfo(errorMessage);

  return (
    <div className="bg-red-50 border border-red-200/80 rounded-2xl overflow-hidden">
      <div className="bg-gradient-to-r from-red-100 to-rose-100 px-6 py-4 flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-red-400 to-rose-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
          <XCircle className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-red-800">{errorInfo.title}</h3>
          <p className="text-xs text-red-600 mt-0.5 font-mono">{url}</p>
        </div>
      </div>

      <div className="px-6 py-5">
        <p className="text-sm text-red-800 mb-4 leading-relaxed">{errorInfo.explanation}</p>

        {errorMessage && (
          <div className="bg-red-100/60 rounded-xl px-4 py-3 mb-4 border border-red-200/50">
            <p className="text-[10px] font-bold text-red-500 uppercase tracking-wider mb-1">Error details</p>
            <p className="text-xs text-red-700 font-mono break-all">{errorMessage}</p>
          </div>
        )}

        <h4 className="text-[10px] font-bold text-red-600 uppercase tracking-widest mb-3 flex items-center gap-1.5">
          <AlertTriangle className="w-3 h-3" />
          What you can try
        </h4>
        <ul className="space-y-2.5">
          {errorInfo.suggestions.map((suggestion, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-red-800">
              <span className="w-6 h-6 bg-gradient-to-br from-red-400 to-rose-500 text-white text-xs font-bold rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                {i + 1}
              </span>
              {suggestion}
            </li>
          ))}
        </ul>

        <button
          onClick={onRetry}
          className="mt-6 w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white text-sm font-semibold rounded-xl hover:from-red-700 hover:to-rose-700 transition-all cursor-pointer shadow-sm"
        >
          <RefreshCw className="w-4 h-4" />
          Try Again
        </button>
      </div>
    </div>
  );
}

function TipItem({ text }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-1.5 h-1.5 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full mt-2 flex-shrink-0" />
      <span className="leading-relaxed">{text}</span>
    </div>
  );
}
