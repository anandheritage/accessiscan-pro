import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import axios from 'axios';
import {
  Shield,
  Search,
  Zap,
  FileText,
  ArrowRight,
  Globe,
  FileSearch,
  Monitor,
  Smartphone,
  MonitorSmartphone,
  Plus,
  Trash2,
  Info,
  Settings2,
  Sparkles,
  Eye,
  Lock,
  Target,
} from 'lucide-react';
import ScanProgress from '../components/ScanProgress';
import DemoWalkthrough from '../components/DemoWalkthrough';

export default function HomePage() {
  const [scanning, setScanning] = useState(false);
  const [scanId, setScanId] = useState(null);
  const navigate = useNavigate();

  // --- Scan options ---
  const [scanMode, setScanMode] = useState('single'); // 'single' | 'full'
  const [viewport, setViewport] = useState('desktop'); // 'desktop' | 'mobile' | 'both'
  const [singleUrl, setSingleUrl] = useState('');
  const [siteUrl, setSiteUrl] = useState('');
  const [additionalPages, setAdditionalPages] = useState(['']);
  const [maxPages, setMaxPages] = useState(10);
  // No step gating — all options always visible

  const addPageField = () => {
    if (additionalPages.length < 20) {
      setAdditionalPages([...additionalPages, '']);
    }
  };

  const removePageField = (index) => {
    setAdditionalPages(additionalPages.filter((_, i) => i !== index));
  };

  const updatePageField = (index, value) => {
    const updated = [...additionalPages];
    updated[index] = value;
    setAdditionalPages(updated);
  };

  const normalizeUrl = (raw) => {
    let u = raw.trim();
    if (!u) return '';
    if (!u.startsWith('http://') && !u.startsWith('https://')) {
      u = 'https://' + u;
    }
    return u;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (scanMode === 'single') {
      const targetUrl = normalizeUrl(singleUrl);
      if (!targetUrl) { toast.error('Please enter a URL'); return; }
      try { new URL(targetUrl); } catch { toast.error('Please enter a valid URL'); return; }
      setSingleUrl(targetUrl);
      await startScan({ url: targetUrl, scanMode: 'single', viewport });
    } else {
      const baseUrl = normalizeUrl(siteUrl);
      if (!baseUrl) { toast.error('Please enter the website URL'); return; }
      try { new URL(baseUrl); } catch { toast.error('Please enter a valid website URL'); return; }
      setSiteUrl(baseUrl);

      const pages = additionalPages
        .map(p => p.trim())
        .filter(p => p.length > 0)
        .map(p => {
          if (p.startsWith('/')) {
            const base = new URL(baseUrl);
            return `${base.origin}${p}`;
          }
          return normalizeUrl(p);
        });

      await startScan({
        url: baseUrl,
        scanMode: 'full',
        viewport,
        pages,
        maxPages,
      });
    }
  };

  const startScan = async (options) => {
    setScanning(true);
    try {
      const response = await axios.post('/api/scan', options);
      setScanId(response.data.scanId);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to start scan');
      setScanning(false);
    }
  };

  const handleScanComplete = (completedScanId) => {
    navigate(`/report/${completedScanId}`);
  };

  const handleScanError = (errorMessage) => {
    toast.error(errorMessage);
    setScanning(false);
    setScanId(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* ============ NAVIGATION BAR ============ */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-slate-200/50">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-base font-bold text-slate-900 tracking-tight">AccessiScan</span>
              <span className="hidden sm:inline text-[10px] ml-2 px-2 py-0.5 bg-indigo-50 text-indigo-600 font-semibold rounded-full">PRO</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-slate-500">
            <span className="flex items-center gap-1.5 text-xs font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              4 Engines Active
            </span>
          </div>
        </div>
      </nav>

      {/* ============ HERO SECTION ============ */}
      <div className="relative pt-16">
        {/* Dark gradient background */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900 overflow-hidden">
          {/* Decorative orbs */}
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-float" />
          <div className="absolute top-40 right-1/4 w-80 h-80 bg-purple-500/15 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-48 bg-gradient-to-t from-slate-50 to-transparent" />
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
            backgroundSize: '60px 60px'
          }} />
        </div>

        {!scanning ? (
          <div className="relative z-10">
            {/* Hero text */}
            <div className="text-center pt-16 pb-10 px-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur border border-white/10 text-indigo-200 text-xs font-medium mb-6 animate-fade-in">
                <Sparkles className="w-3.5 h-3.5" />
                Multi-engine WCAG 2.1 AA & AAA testing
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight mb-5 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                Test Any Website for
                <br />
                <span className="gradient-text">ADA Compliance</span>
              </h1>
              <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed animate-fade-in-up" style={{ animationDelay: '0.2s', opacity: 0 }}>
                Get comprehensive accessibility reports with plain-language fix instructions.
                Powered by 4 scanning engines for maximum accuracy.
              </p>
            </div>

            {/* ============ MAIN FORM CARD ============ */}
            <div className="max-w-3xl mx-auto px-6 pb-20 animate-fade-in-scale" style={{ animationDelay: '0.3s', opacity: 0 }}>
              <form onSubmit={handleSubmit}>
                <div className="bg-white rounded-2xl shadow-2xl shadow-black/10 border border-slate-200/80 overflow-hidden">

                  {/* Section 1: Scan Mode */}
                  <div className="px-6 pt-6 pb-5 border-b border-slate-100">
                    <StepLabel step={1} title="What do you want to scan?" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                      <OptionCard
                        selected={scanMode === 'single'}
                        onClick={() => setScanMode('single')}
                        icon={<FileSearch className="w-5 h-5" />}
                        title="Single Page"
                        description="Test one specific URL — homepage, product page, or checkout"
                      />
                      <OptionCard
                        selected={scanMode === 'full'}
                        onClick={() => setScanMode('full')}
                        icon={<Globe className="w-5 h-5" />}
                        title="Full Website"
                        description="Crawl & test multiple pages across the site automatically"
                      />
                    </div>
                  </div>

                  {/* Section 2: Viewport — always visible */}
                  <div className="px-6 pt-5 pb-5 border-b border-slate-100">
                    <StepLabel step={2} title="Select device viewport" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                      <OptionCard
                        selected={viewport === 'desktop'}
                        onClick={() => setViewport('desktop')}
                        icon={<Monitor className="w-5 h-5" />}
                        title="Desktop"
                        description="1440 × 900"
                        compact
                      />
                      <OptionCard
                        selected={viewport === 'mobile'}
                        onClick={() => setViewport('mobile')}
                        icon={<Smartphone className="w-5 h-5" />}
                        title="Mobile"
                        description="375 × 812"
                        compact
                      />
                      <OptionCard
                        selected={viewport === 'both'}
                        onClick={() => setViewport('both')}
                        icon={<MonitorSmartphone className="w-5 h-5" />}
                        title="Both"
                        description="Desktop + Mobile"
                        compact
                      />
                    </div>
                    {viewport === 'both' && (
                      <div className="mt-3 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2">
                        <Info className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                        <p className="text-xs text-amber-700">
                          Scanning both viewports takes roughly twice as long but catches responsive layout issues.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Section 3: URL Input — always visible */}
                  <div className="px-6 pt-5 pb-6">
                    <StepLabel
                      step={3}
                      title={scanMode === 'single' ? 'Enter the page URL' : 'Enter your website URL'}
                    />

                      {scanMode === 'single' ? (
                        <div className="mt-3">
                          <div className="relative group">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl opacity-0 group-focus-within:opacity-100 blur transition-opacity" />
                            <div className="relative">
                              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                              <input
                                type="text"
                                value={singleUrl}
                                onChange={(e) => setSingleUrl(e.target.value)}
                                placeholder="Enter page URL (e.g., mystore.com/products/jacket)"
                                className="w-full pl-12 pr-4 py-4 text-base border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-0 outline-none transition-all bg-white"
                                aria-label="Page URL to test"
                                autoFocus
                              />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 space-y-4">
                          <div>
                            <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                              Website homepage URL
                            </label>
                            <div className="relative group">
                              <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl opacity-0 group-focus-within:opacity-100 blur transition-opacity" />
                              <div className="relative">
                                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                  type="text"
                                  value={siteUrl}
                                  onChange={(e) => setSiteUrl(e.target.value)}
                                  placeholder="e.g., mystore.com"
                                  className="w-full pl-12 pr-4 py-3.5 text-base border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-0 outline-none transition-all bg-white"
                                  aria-label="Website homepage URL"
                                  autoFocus
                                />
                              </div>
                            </div>
                          </div>

                          {/* Additional pages */}
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <label className="text-sm font-medium text-slate-700">
                                Additional pages <span className="text-slate-400 font-normal">(optional)</span>
                              </label>
                              <span className="text-xs text-slate-400 tabular-nums">{additionalPages.filter(p => p.trim()).length} added</span>
                            </div>
                            <p className="text-xs text-slate-500 mb-2">
                              Add specific pages — use full URLs or paths like /collections, /products/jacket
                            </p>
                            <div className="space-y-2">
                              {additionalPages.map((page, index) => (
                                <div key={index} className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={page}
                                    onChange={(e) => updatePageField(index, e.target.value)}
                                    placeholder="/collections or /products/blue-jacket"
                                    className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none bg-white transition-all"
                                    aria-label={`Additional page ${index + 1}`}
                                  />
                                  {additionalPages.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => removePageField(index)}
                                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                                      aria-label="Remove this page"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={addPageField}
                              className="mt-2 flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer transition-colors"
                            >
                              <Plus className="w-4 h-4" />
                              Add another page
                            </button>
                          </div>

                          {/* Auto-crawl limit */}
                          <div className="bg-gradient-to-br from-slate-50 to-indigo-50/30 rounded-xl p-4 border border-slate-200">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-medium text-slate-700">Auto-discover pages</p>
                                <p className="text-xs text-slate-500 mt-0.5">
                                  We'll crawl internal links from the homepage to find more pages.
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <label className="text-xs text-slate-500" htmlFor="maxPages">Max:</label>
                                <select
                                  id="maxPages"
                                  value={maxPages}
                                  onChange={(e) => setMaxPages(parseInt(e.target.value))}
                                  className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white cursor-pointer focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none"
                                >
                                  <option value={5}>5</option>
                                  <option value={10}>10</option>
                                  <option value={15}>15</option>
                                  <option value={20}>20</option>
                                </select>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                  {/* Submit area */}
                  <div className="px-6 py-5 bg-gradient-to-r from-slate-50 to-indigo-50/30 border-t border-slate-200">
                    {/* Selected options summary */}
                    <div className="flex items-center gap-2 mb-4 flex-wrap">
                      <SummaryChip
                        icon={scanMode === 'single' ? <FileSearch className="w-3 h-3" /> : <Globe className="w-3 h-3" />}
                        label={scanMode === 'single' ? 'Single Page' : 'Full Website'}
                      />
                      <SummaryChip
                        icon={viewport === 'mobile' ? <Smartphone className="w-3 h-3" /> : viewport === 'both' ? <MonitorSmartphone className="w-3 h-3" /> : <Monitor className="w-3 h-3" />}
                        label={viewport === 'desktop' ? 'Desktop (1440×900)' : viewport === 'mobile' ? 'Mobile (375×812)' : 'Desktop + Mobile'}
                      />
                      {scanMode === 'full' && (
                        <SummaryChip
                          icon={<Settings2 className="w-3 h-3" />}
                          label={`Up to ${maxPages} pages`}
                        />
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full py-4 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-semibold rounded-xl focus:ring-4 focus:ring-indigo-200 transition-all flex items-center justify-center gap-2.5 cursor-pointer text-base shadow-lg shadow-indigo-200/50 active:scale-[0.99]"
                    >
                      <Target className="w-5 h-5" />
                      Start Accessibility Scan
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </form>

              {/* ============ FEATURE CARDS ============ */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-10 stagger-children">
                <FeatureCard
                  icon={<Zap className="w-5 h-5" />}
                  iconBg="from-amber-400 to-orange-500"
                  title="4 Engines Combined"
                  description="axe-core, Lighthouse, HTML_CodeSniffer, and custom Shopify checks run simultaneously."
                />
                <FeatureCard
                  icon={<Eye className="w-5 h-5" />}
                  iconBg="from-emerald-400 to-teal-500"
                  title="Visual Screenshots"
                  description="See exactly where each issue is on the page with highlighted element screenshots."
                />
                <FeatureCard
                  icon={<FileText className="w-5 h-5" />}
                  iconBg="from-indigo-400 to-purple-500"
                  title="Plain Language Reports"
                  description="Every issue explained in simple terms with step-by-step fix instructions anyone can follow."
                />
              </div>

              {/* ============ HOW IT WORKS DEMO ============ */}
              <DemoWalkthrough />

              {/* ============ TRUST SECTION ============ */}
              <div className="mt-12 text-center">
                <p className="text-xs text-slate-400 uppercase tracking-wider font-medium mb-4">Tests against all major standards</p>
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  {['WCAG 2.1 Level A', 'WCAG 2.1 Level AA', 'WCAG 2.1 Level AAA', 'Section 508', 'ADA'].map(text => (
                    <Badge key={text} text={text} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative z-10 pt-20 px-6">
            <ScanProgress
              scanId={scanId}
              onComplete={handleScanComplete}
              onError={handleScanError}
            />
          </div>
        )}
      </div>

      {/* ============ FOOTER ============ */}
      <footer className="py-6 text-center text-xs text-slate-400 border-t border-slate-100 bg-white">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Shield className="w-3 h-3 text-white" />
            </div>
            <span className="font-medium text-slate-500">AccessiScan</span>
          </div>
          <p>Built for QA teams to save time on accessibility testing</p>
          <div className="flex items-center gap-1 text-slate-400">
            <Lock className="w-3 h-3" />
            <span>Scans are private & secure</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// === Sub-components ===

function StepLabel({ step, title }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="w-7 h-7 text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0 bg-indigo-600 text-white shadow-md shadow-indigo-200">
        {step}
      </span>
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
    </div>
  );
}

function OptionCard({ selected, onClick, icon, title, description, compact }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left rounded-xl border-2 transition-all cursor-pointer ${
        compact ? 'p-3.5' : 'p-4'
      } ${
        selected
          ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-100 shadow-sm'
          : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
      }`}
      aria-pressed={selected}
    >
      <div className="flex items-start gap-3">
        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
          selected ? 'border-indigo-500 bg-indigo-500' : 'border-slate-300'
        }`}>
          {selected && <div className="w-2 h-2 bg-white rounded-full" />}
        </div>

        <div className="flex-1 min-w-0">
          <div className={`flex items-center gap-2 ${selected ? 'text-indigo-600' : 'text-slate-400'}`}>
            {icon}
            <span className={`font-semibold ${selected ? 'text-indigo-900' : 'text-slate-800'} ${compact ? 'text-sm' : 'text-sm'}`}>
              {title}
            </span>
          </div>
          <p className={`text-xs mt-1 leading-relaxed ${selected ? 'text-indigo-600/80' : 'text-slate-500'}`}>
            {description}
          </p>
        </div>
      </div>
    </button>
  );
}

function SummaryChip({ icon, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-600 shadow-sm">
      <span className="text-indigo-500">{icon}</span>
      {label}
    </span>
  );
}

function FeatureCard({ icon, iconBg, title, description }) {
  return (
    <div className="bg-white rounded-xl p-6 border border-slate-200/80 card-hover group">
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${iconBg} flex items-center justify-center text-white mb-4 shadow-sm group-hover:scale-105 transition-transform`}>
        {icon}
      </div>
      <h3 className="font-semibold text-slate-900 mb-1.5 text-sm">{title}</h3>
      <p className="text-xs text-slate-500 leading-relaxed">{description}</p>
    </div>
  );
}

function Badge({ text }) {
  return (
    <span className="px-3 py-1.5 bg-slate-100/80 text-slate-500 text-xs font-medium rounded-full border border-slate-200/50 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-all cursor-default">
      {text}
    </span>
  );
}
