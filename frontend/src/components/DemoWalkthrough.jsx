import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Search,
  Monitor,
  Smartphone,
  Globe,
  Shield,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Info,
  Loader2,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  FileSearch,
  Zap,
  Camera,
  BarChart3,
  Layers,
  ShoppingBag,
  Eye,
  Clock,
  Scan,
  Volume2,
  VolumeX,
  Download,
  Wrench,
  TrendingUp,
  Code,
  MousePointer,
  Lightbulb,
  MonitorSmartphone,
  X,
  Check,
} from 'lucide-react';

// ==================== NARRATION TEXT ====================
const NARRATIONS = {
  0: "Welcome to AccessiScan. Let's walk through how to test your website for ADA compliance. First, choose your scan type — scan a single page like your homepage or product page, or scan your entire website to test multiple pages at once. Next, select the device viewport. You can test on desktop, mobile, or both to catch responsive layout issues. Finally, type in your website URL and click Start Scan. That's all it takes to begin.",
  1: "AccessiScan now runs four powerful scanning engines simultaneously on your website. axe-core by Deque Systems checks ARIA attributes, form labels, and keyboard accessibility. Google Lighthouse tests color contrast, document structure, and meta tags. HTML CodeSniffer, the strictest engine, validates heading hierarchy, semantic HTML, and all Triple-A level rules. And our custom Shopify checks look for ecommerce-specific issues like missing product image alt text, inaccessible cart buttons, and heading structure problems. Issues found by multiple engines get marked as Confirmed for high confidence. The scan typically takes 30 to 60 seconds.",
  2: "Your accessibility report is ready. At the top, you'll see your WCAG compliance scores for both AA and Triple-A levels, along with the total number of issues found. Issues are grouped by severity — Critical issues that completely block users with disabilities, Major issues that significantly impact usability, Minor issues, and Best Practice recommendations. Each issue card shows a screenshot highlighting the exact element on your page that has the problem, with a red border showing precisely where the fix is needed. Click any issue to expand it and see plain-language fix instructions written so anyone on your team can understand them — no developer needed. You'll also see before-and-after code examples, which users are affected, and estimated fix time. When you're done, download the full report as a PDF to share with your team.",
  3: "Now it's time to fix the issues. Start with the Quick Wins — these are issues you can fix in under five minutes each, and they don't require a developer. Then address the Critical issues, which pose the highest legal risk. Follow the step-by-step instructions provided for each issue. After making your fixes, come back and run the scan again. You'll see your compliance score improve, and you can track your progress over time. Most teams see significant improvement after just one round of fixes. Let's get started — enter your URL above and run your first scan!",
};

const STEPS = [
  { key: 'configure', label: 'Configure Scan', duration: 10000 },
  { key: 'scanning', label: 'Engines Running', duration: 12000 },
  { key: 'report', label: 'Review Report', duration: 12000 },
  { key: 'fix', label: 'Fix & Rescan', duration: 9000 },
];

// ==================== AUDIO FILES (pre-recorded neural TTS) ====================
const AUDIO_FILES = {
  0: '/audio/step0.mp3',
  1: '/audio/step1.mp3',
  2: '/audio/step2.mp3',
  3: '/audio/step3.mp3',
};

// ==================== MAIN COMPONENT ====================

export default function DemoWalkthrough() {
  const [showDemo, setShowDemo] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const timerRef = useRef(null);
  const progressRef = useRef(null);
  const startTimeRef = useRef(Date.now());
  const audioRef = useRef(null);

  // ---- Pre-recorded audio playback ----
  const playAudio = useCallback((stepIndex) => {
    // Stop any currently playing audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (!voiceEnabled) return;

    const src = AUDIO_FILES[stepIndex];
    if (!src) return;

    const audio = new Audio(src);
    audio.volume = 1;
    audio.onplay = () => setIsSpeaking(true);
    audio.onended = () => { setIsSpeaking(false); audioRef.current = null; };
    audio.onpause = () => setIsSpeaking(false);
    audio.onerror = () => { setIsSpeaking(false); audioRef.current = null; };
    audioRef.current = audio;
    audio.play().catch(() => setIsSpeaking(false));
  }, [voiceEnabled]);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsSpeaking(false);
  }, []);

  // Play narration when step changes
  useEffect(() => {
    if (playing && voiceEnabled) {
      playAudio(activeStep);
    }
    return () => stopAudio();
  }, [activeStep, playing, voiceEnabled, playAudio, stopAudio]);

  // Toggle voice — if turning on mid-play, start narrating current step
  const toggleVoice = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    if (!next) {
      stopAudio();
    } else if (playing) {
      setTimeout(() => {
        // Stop any existing audio and start the current step
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
        }
        const src = AUDIO_FILES[activeStep];
        if (src) {
          const audio = new Audio(src);
          audio.volume = 1;
          audio.onplay = () => setIsSpeaking(true);
          audio.onended = () => { setIsSpeaking(false); audioRef.current = null; };
          audio.onpause = () => setIsSpeaking(false);
          audioRef.current = audio;
          audio.play().catch(() => setIsSpeaking(false));
        }
      }, 100);
    }
  };

  // ---- Auto-advance steps ----
  useEffect(() => {
    if (!playing) {
      clearTimeout(timerRef.current);
      cancelAnimationFrame(progressRef.current);
      return;
    }

    startTimeRef.current = Date.now();
    setProgress(0);

    const duration = STEPS[activeStep].duration;

    const animate = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setProgress(pct);
      if (pct < 100) {
        progressRef.current = requestAnimationFrame(animate);
      }
    };
    progressRef.current = requestAnimationFrame(animate);

    timerRef.current = setTimeout(() => {
      setActiveStep((prev) => {
        const next = prev + 1;
        if (next >= STEPS.length) {
          setPlaying(false);
          stopAudio();
          return 0;
        }
        return next;
      });
    }, duration);

    return () => {
      clearTimeout(timerRef.current);
      cancelAnimationFrame(progressRef.current);
    };
  }, [activeStep, playing, stopAudio]);

  const goToStep = (index) => {
    stopAudio();
    setActiveStep(index);
    setProgress(0);
    startTimeRef.current = Date.now();
  };

  const togglePlay = () => {
    if (playing) {
      stopAudio();
    }
    setPlaying(!playing);
  };

  const restart = () => {
    stopAudio();
    setActiveStep(0);
    setProgress(0);
    setPlaying(true);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => stopAudio();
  }, [stopAudio]);

  const handleOpenDemo = () => {
    setShowDemo(true);
    setActiveStep(0);
    setProgress(0);
    setPlaying(true);
  };

  const handleCloseDemo = () => {
    stopAudio();
    setPlaying(false);
    setShowDemo(false);
    setActiveStep(0);
    setProgress(0);
  };

  return (
    <div className="mt-14 mb-4">
      {/* ====== COLLAPSED STATE — Button to open demo ====== */}
      {!showDemo && (
        <div className="text-center">
          <button
            onClick={handleOpenDemo}
            className="group inline-flex items-center gap-3 px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl shadow-lg shadow-indigo-200/50 hover:shadow-xl hover:shadow-indigo-300/50 transition-all duration-300 cursor-pointer"
          >
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-colors">
              <Play className="w-5 h-5" />
            </div>
            <div className="text-left">
              <span className="block text-sm font-bold">Interactive Demo</span>
              <span className="block text-[11px] text-indigo-200">See how AccessiScan works in 45 seconds</span>
            </div>
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      )}

      {/* ====== EXPANDED STATE — Full demo player ====== */}
      {showDemo && (
        <>
      {/* Section header */}
      <div className="text-center mb-8 animate-fade-in">
        <span className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-600 text-xs font-semibold rounded-full mb-3">
          <Play className="w-3 h-3" />
          INTERACTIVE DEMO
        </span>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-2">
          See How It Works
        </h2>
        <p className="text-sm text-slate-500 max-w-xl mx-auto">
          Watch a guided walkthrough of the complete scanning process — from entering your URL to getting a full accessibility report. Turn on voice narration for a guided experience.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xl shadow-black/5 overflow-hidden animate-fade-in-scale">

        {/* ====== CONTROLS BAR ====== */}
        <div className="px-5 pt-4 pb-3 bg-gradient-to-r from-slate-50 to-indigo-50/30 border-b border-slate-100">
          <div className="flex items-center gap-3">
            {/* Step tabs */}
            <div className="flex items-center gap-1 flex-1 overflow-x-auto">
              {STEPS.map((step, i) => (
                <button
                  key={step.key}
                  onClick={() => goToStep(i)}
                  className={`relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeStep === i
                      ? 'bg-white text-indigo-700 shadow-md border border-indigo-100'
                      : activeStep > i
                        ? 'text-emerald-600 hover:bg-white/60'
                        : 'text-slate-400 hover:bg-white/60'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full text-[9px] font-bold flex items-center justify-center flex-shrink-0 ${
                    activeStep === i
                      ? 'bg-indigo-600 text-white'
                      : activeStep > i
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-200 text-slate-500'
                  }`}>
                    {activeStep > i ? <CheckCircle className="w-3 h-3" /> : i + 1}
                  </span>
                  <span className="hidden sm:inline">{step.label}</span>

                  {activeStep === i && playing && (
                    <div className="absolute bottom-0 left-1 right-1 h-0.5 bg-indigo-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{ width: `${progress}%`, transition: 'none' }}
                      />
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Voice + Play controls */}
            <div className="flex items-center gap-1 flex-shrink-0">
              {/* Voice toggle */}
              <button
                onClick={toggleVoice}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
                  voiceEnabled
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                }`}
                aria-label={voiceEnabled ? 'Turn off voice narration' : 'Turn on voice narration'}
                title={voiceEnabled ? 'Voice narration ON' : 'Voice narration OFF'}
              >
                {voiceEnabled ? (
                  <>
                    <Volume2 className={`w-3.5 h-3.5 ${isSpeaking ? 'animate-pulse' : ''}`} />
                    <span className="hidden sm:inline">Voice On</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Voice</span>
                  </>
                )}
              </button>

              <div className="w-px h-5 bg-slate-200 mx-0.5" />

              <button
                onClick={togglePlay}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                  playing
                    ? 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200'
                    : 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200'
                }`}
                aria-label={playing ? 'Pause demo' : 'Play demo'}
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={restart}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors cursor-pointer"
                aria-label="Restart demo"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Speaking indicator */}
          {isSpeaking && (
            <div className="flex items-center gap-2 mt-2 px-3 py-1.5 bg-indigo-50 rounded-lg border border-indigo-100">
              <Volume2 className="w-3 h-3 text-indigo-500 animate-pulse" />
              <span className="text-[10px] text-indigo-600 font-medium">Narrating...</span>
              <div className="flex items-center gap-0.5 ml-1">
                {[0, 1, 2, 3].map(i => (
                  <div key={i} className="w-0.5 bg-indigo-400 rounded-full animate-pulse" style={{
                    height: `${8 + Math.random() * 8}px`,
                    animationDelay: `${i * 0.15}s`,
                  }} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ====== DEMO SCREEN ====== */}
        <div className="relative min-h-[440px] bg-gradient-to-br from-slate-50 to-slate-100/80">
          <div className="absolute inset-0 dots-pattern opacity-20" />

          <div className="relative z-10 p-6 flex items-center justify-center min-h-[440px]">
            {activeStep === 0 && <DemoStep1 playing={playing} />}
            {activeStep === 1 && <DemoStep2 playing={playing} />}
            {activeStep === 2 && <DemoStep3 playing={playing} />}
            {activeStep === 3 && <DemoStep4 playing={playing} />}
          </div>
        </div>

        {/* ====== BOTTOM DESCRIPTION ====== */}
        <div className="px-6 py-4 bg-white border-t border-slate-100">
          <div className="flex items-start gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm flex-shrink-0 ${
              activeStep === 0 ? 'bg-gradient-to-br from-indigo-500 to-purple-600'
                : activeStep === 1 ? 'bg-gradient-to-br from-amber-500 to-orange-500'
                : activeStep === 2 ? 'bg-gradient-to-br from-emerald-500 to-teal-500'
                : 'bg-gradient-to-br from-blue-500 to-indigo-600'
            }`}>
              {activeStep === 0 && <Search className="w-4 h-4" />}
              {activeStep === 1 && <Scan className="w-4 h-4" />}
              {activeStep === 2 && <BarChart3 className="w-4 h-4" />}
              {activeStep === 3 && <TrendingUp className="w-4 h-4" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-900">
                {activeStep === 0 && 'Step 1: Choose scan options and enter your URL'}
                {activeStep === 1 && 'Step 2: Four engines scan your site simultaneously'}
                {activeStep === 2 && 'Step 3: Review your detailed accessibility report'}
                {activeStep === 3 && 'Step 4: Fix issues and track your improvement'}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                {activeStep === 0 && 'Pick single page or full website, select desktop/mobile/both viewport, and paste your URL. Scanning begins immediately.'}
                {activeStep === 1 && 'axe-core, Lighthouse, HTML_CodeSniffer, and custom Shopify checks run in parallel. Issues found by 2+ engines are marked as Confirmed.'}
                {activeStep === 2 && 'Every issue includes screenshots, plain-language explanations, step-by-step fix instructions, before/after code, and estimated fix time.'}
                {activeStep === 3 && 'Start with Quick Wins, then fix Critical issues. Rescan to verify improvements. Most teams see major progress after just one round.'}
              </p>
            </div>
          </div>

          {/* Start scanning CTA when not playing */}
          {!playing && (
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={() => { setPlaying(true); setActiveStep(0); }}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white text-xs font-semibold rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-all cursor-pointer shadow-sm"
              >
                <Play className="w-3.5 h-3.5" />
                {activeStep === 0 ? 'Start Demo' : 'Replay Demo'}
              </button>
              <span className="text-[10px] text-slate-400">~45 seconds with voice narration</span>
            </div>
          )}
        </div>
      </div>

      {/* Close demo button */}
      <div className="text-center mt-4">
        <button
          onClick={handleCloseDemo}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-all cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          Close Demo
        </button>
      </div>
        </>
      )}
    </div>
  );
}

// ==================== STEP 1: Configure Scan ====================

function DemoStep1({ playing }) {
  const [phase, setPhase] = useState(0);
  const [typedUrl, setTypedUrl] = useState('');
  const fullUrl = 'www.mystore.com/products';
  const charRef = useRef(0);

  // Sub-phases: 0=scan type, 1=viewport, 2=URL typing, 3=ready
  useEffect(() => {
    if (!playing) return;
    setPhase(0);
    charRef.current = 0;
    setTypedUrl('');

    const t1 = setTimeout(() => setPhase(1), 2000);
    const t2 = setTimeout(() => setPhase(2), 4000);
    const t3 = setTimeout(() => setPhase(3), 8000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [playing]);

  // Typing animation
  useEffect(() => {
    if (phase < 2) return;
    charRef.current = 0;
    setTypedUrl('');
    const interval = setInterval(() => {
      charRef.current += 1;
      if (charRef.current <= fullUrl.length) {
        setTypedUrl(fullUrl.slice(0, charRef.current));
      } else {
        clearInterval(interval);
      }
    }, 120);
    return () => clearInterval(interval);
  }, [phase]);

  return (
    <div className="w-full max-w-md animate-fade-in-scale">
      <div className="bg-white rounded-xl shadow-lg border border-slate-200/80 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-3 flex items-center gap-2">
          <Shield className="w-4 h-4 text-white" />
          <span className="text-xs font-bold text-white">AccessiScan</span>
          <span className="text-[9px] ml-auto text-indigo-200">Step 1 of 3</span>
        </div>

        <div className="p-5 space-y-4">
          {/* Scan type */}
          <div className={`transition-all duration-500 ${phase >= 0 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
              1. What do you want to scan?
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div className={`px-3 py-2.5 rounded-lg border-2 flex items-center gap-2 transition-all duration-500 ${
                phase >= 0 ? 'border-indigo-500 bg-indigo-50 scale-[1.02]' : 'border-slate-200'
              }`}>
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  phase >= 0 ? 'border-indigo-500 bg-indigo-500' : 'border-slate-300'
                }`}>
                  {phase >= 0 && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                </div>
                <FileSearch className="w-3.5 h-3.5 text-indigo-600" />
                <span className="text-xs font-semibold text-indigo-800">Single Page</span>
              </div>
              <div className="px-3 py-2.5 rounded-lg border border-slate-200 flex items-center gap-2 opacity-60">
                <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                <Globe className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-xs font-medium text-slate-500">Full Website</span>
              </div>
            </div>
            {phase === 0 && (
              <div className="mt-2 flex items-center gap-1.5 animate-fade-in">
                <MousePointer className="w-3 h-3 text-indigo-400" />
                <span className="text-[10px] text-indigo-500 font-medium">Select your scan type</span>
              </div>
            )}
          </div>

          {/* Viewport */}
          <div className={`transition-all duration-500 ${phase >= 1 ? 'opacity-100 translate-y-0' : 'opacity-30 translate-y-1'}`}>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
              2. Select device viewport
            </p>
            <div className="grid grid-cols-3 gap-2">
              <div className={`px-2.5 py-2 rounded-lg border-2 flex items-center justify-center gap-1.5 transition-all duration-500 ${
                phase >= 1 ? 'border-indigo-500 bg-indigo-50 scale-[1.02]' : 'border-slate-200'
              }`}>
                <Monitor className={`w-3.5 h-3.5 ${phase >= 1 ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span className={`text-[10px] font-semibold ${phase >= 1 ? 'text-indigo-800' : 'text-slate-500'}`}>Desktop</span>
              </div>
              <div className="px-2.5 py-2 rounded-lg border border-slate-200 flex items-center justify-center gap-1.5 opacity-60">
                <Smartphone className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[10px] font-medium text-slate-500">Mobile</span>
              </div>
              <div className="px-2.5 py-2 rounded-lg border border-slate-200 flex items-center justify-center gap-1.5 opacity-60">
                <MonitorSmartphone className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[10px] font-medium text-slate-500">Both</span>
              </div>
            </div>
            {phase === 1 && (
              <div className="mt-2 flex items-center gap-1.5 animate-fade-in">
                <MousePointer className="w-3 h-3 text-indigo-400" />
                <span className="text-[10px] text-indigo-500 font-medium">Choose desktop, mobile, or both</span>
              </div>
            )}
          </div>

          {/* URL input */}
          <div className={`transition-all duration-500 ${phase >= 2 ? 'opacity-100 translate-y-0' : 'opacity-30 translate-y-1'}`}>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
              3. Enter the page URL
            </p>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <div className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg bg-white font-mono text-slate-800 flex items-center transition-all duration-300 ${
                phase >= 2 ? 'border-2 border-indigo-500 ring-4 ring-indigo-50' : 'border border-slate-200'
              }`}>
                <span>{typedUrl}</span>
                {phase >= 2 && phase < 3 && <span className="w-0.5 h-4 bg-indigo-500 animate-pulse ml-0.5" />}
              </div>
            </div>
            {phase === 2 && (
              <div className="mt-2 flex items-center gap-1.5 animate-fade-in">
                <span className="text-[10px] text-indigo-500 font-medium">Typing your URL...</span>
              </div>
            )}
          </div>

          {/* Summary chips + button */}
          <div className={`transition-all duration-500 ${phase >= 3 ? 'opacity-100 translate-y-0' : 'opacity-30'}`}>
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 border border-indigo-200 rounded-full text-[10px] font-medium text-indigo-700">
                <FileSearch className="w-2.5 h-2.5" /> Single Page
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 border border-indigo-200 rounded-full text-[10px] font-medium text-indigo-700">
                <Monitor className="w-2.5 h-2.5" /> Desktop
              </span>
            </div>
            <div className={`bg-gradient-to-r from-indigo-600 to-indigo-700 text-white text-xs font-semibold rounded-lg py-2.5 flex items-center justify-center gap-2 shadow-md transition-all ${
              phase >= 3 ? 'scale-[1.02] ring-4 ring-indigo-100 animate-pulse' : ''
            }`}>
              Start Accessibility Scan <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== STEP 2: Scanning ====================

function DemoStep2({ playing }) {
  const [scanProgress, setScanProgress] = useState(0);
  const [activeEngine, setActiveEngine] = useState(0);
  const [phase, setPhase] = useState(0); // 0=browser, 1=engines, 2=consolidation, 3=screenshots

  const engines = [
    { name: 'axe-core', desc: 'ARIA, form labels, keyboard traps', icon: <Scan className="w-3 h-3" />, color: 'from-blue-500 to-indigo-600', issues: 12 },
    { name: 'Lighthouse', desc: 'Color contrast, structure, meta', icon: <BarChart3 className="w-3 h-3" />, color: 'from-amber-500 to-orange-600', issues: 8 },
    { name: 'HTML_CodeSniffer', desc: 'Headings, semantic HTML, AAA', icon: <Layers className="w-3 h-3" />, color: 'from-purple-500 to-violet-600', issues: 18 },
    { name: 'Shopify Checks', desc: 'Product images, cart, headings', icon: <ShoppingBag className="w-3 h-3" />, color: 'from-emerald-500 to-teal-600', issues: 6 },
  ];

  useEffect(() => {
    if (!playing) return;
    setScanProgress(0);
    setActiveEngine(0);
    setPhase(0);

    // Phase transitions
    const t0 = setTimeout(() => setPhase(1), 1500);
    const t1 = setTimeout(() => setPhase(2), 9000);
    const t2 = setTimeout(() => setPhase(3), 10500);

    // Progress
    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 95) { clearInterval(interval); return 95; }
        return prev + 1;
      });
    }, 105);

    // Cycle engines
    const engineInterval = setInterval(() => {
      setActiveEngine(prev => Math.min(prev + 1, engines.length - 1));
    }, 1800);

    return () => {
      clearTimeout(t0); clearTimeout(t1); clearTimeout(t2);
      clearInterval(interval); clearInterval(engineInterval);
    };
  }, [playing]);

  return (
    <div className="w-full max-w-md animate-fade-in-scale">
      <div className="bg-white rounded-xl shadow-lg border border-slate-200/80 overflow-hidden">
        {/* Banner */}
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 px-5 py-4 text-white">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 animate-pulse-slow" />
            <span className="text-xs font-bold">
              {phase < 2 ? 'Scanning for Accessibility Issues...' : phase === 2 ? 'Consolidating Results...' : 'Capturing Screenshots...'}
            </span>
          </div>
          <div className="bg-white/10 rounded-lg px-3 py-2 mb-3 flex items-center gap-2">
            <Globe className="w-3.5 h-3.5 text-indigo-200" />
            <span className="text-xs text-white/90 font-mono">www.mystore.com/products</span>
            <span className="ml-auto text-[9px] text-indigo-200 border border-indigo-300/30 px-1.5 py-0.5 rounded-full">Desktop</span>
          </div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] text-indigo-200">
              {phase < 2
                ? `Engine: ${engines[activeEngine]?.name || 'Starting...'}`
                : phase === 2 ? 'Merging & deduplicating...' : 'Highlighting issue elements...'}
            </span>
            <span className="text-xl font-extrabold tabular-nums">{scanProgress}%</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <div className="h-full bg-white rounded-full transition-all duration-200" style={{ width: `${scanProgress}%` }} />
          </div>
          <div className="flex items-center justify-between mt-1.5 text-[10px] text-indigo-200">
            <span className="flex items-center gap-1">
              <Clock className="w-2.5 h-2.5" /> Elapsed: {Math.floor(scanProgress / 3)}s
            </span>
            <span>~{Math.max(0, 35 - Math.floor(scanProgress / 3))}s remaining</span>
          </div>
        </div>

        {/* Engine list */}
        <div className="p-4 space-y-1.5">
          {/* Browser launch */}
          <div className={`flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all ${
            phase >= 1 ? 'bg-emerald-50/50' : phase === 0 ? 'bg-indigo-50 border border-indigo-200' : ''
          }`}>
            <div className={`w-5 h-5 rounded-md flex items-center justify-center text-white ${
              phase >= 1 ? 'bg-gradient-to-br from-emerald-400 to-teal-500' : 'bg-gradient-to-br from-indigo-400 to-purple-500'
            }`}>
              {phase >= 1 ? <CheckCircle className="w-3 h-3" /> : <Loader2 className="w-3 h-3 animate-spin" />}
            </div>
            <span className={`text-xs font-medium ${phase >= 1 ? 'text-emerald-700' : 'text-indigo-800'}`}>Loading page in browser</span>
            {phase >= 1 && <span className="text-[10px] text-emerald-500 ml-auto font-bold">Done</span>}
            {phase === 0 && <span className="text-[10px] text-indigo-500 ml-auto font-bold">Loading</span>}
          </div>

          {/* Engines */}
          {engines.map((eng, i) => {
            const isDone = phase >= 2 || (phase === 1 && i < activeEngine);
            const isActive = phase === 1 && i === activeEngine;
            const isPending = !isDone && !isActive;
            return (
              <div key={eng.name} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all ${
                isActive ? 'bg-indigo-50 border border-indigo-200' : isDone ? 'bg-emerald-50/50' : 'opacity-35'
              }`}>
                <div className={`w-5 h-5 rounded-md flex items-center justify-center text-white flex-shrink-0 ${
                  isDone ? 'bg-gradient-to-br from-emerald-400 to-teal-500' : isActive ? `bg-gradient-to-br ${eng.color}` : 'bg-slate-200'
                }`}>
                  {isDone ? <CheckCircle className="w-3 h-3" /> : isActive ? <Loader2 className="w-3 h-3 animate-spin" /> : eng.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <span className={`text-xs font-medium block ${isDone ? 'text-emerald-700' : isActive ? 'text-indigo-800' : 'text-slate-400'}`}>
                    {eng.name}
                  </span>
                  {(isActive || isDone) && (
                    <span className={`text-[9px] ${isDone ? 'text-emerald-500' : 'text-indigo-500'}`}>{eng.desc}</span>
                  )}
                </div>
                {isDone && <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">{eng.issues} issues <CheckCircle className="w-2.5 h-2.5" /></span>}
                {isActive && <span className="text-[10px] text-indigo-500 font-bold">Running</span>}
              </div>
            );
          })}

          {/* Consolidation */}
          <div className={`flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all ${
            phase === 2 ? 'bg-indigo-50 border border-indigo-200' : phase > 2 ? 'bg-emerald-50/50' : 'opacity-35'
          }`}>
            <div className={`w-5 h-5 rounded-md flex items-center justify-center text-white ${
              phase > 2 ? 'bg-gradient-to-br from-emerald-400 to-teal-500' : phase === 2 ? 'bg-gradient-to-br from-indigo-400 to-purple-500' : 'bg-slate-200'
            }`}>
              {phase > 2 ? <CheckCircle className="w-3 h-3" /> : phase === 2 ? <Loader2 className="w-3 h-3 animate-spin" /> : <Layers className="w-3 h-3" />}
            </div>
            <span className={`text-xs font-medium ${phase > 2 ? 'text-emerald-700' : phase === 2 ? 'text-indigo-800' : 'text-slate-400'}`}>
              Consolidate & deduplicate
            </span>
          </div>

          {/* Screenshots */}
          <div className={`flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all ${
            phase === 3 ? 'bg-indigo-50 border border-indigo-200' : 'opacity-35'
          }`}>
            <div className={`w-5 h-5 rounded-md flex items-center justify-center text-white ${
              phase === 3 ? 'bg-gradient-to-br from-indigo-400 to-purple-500' : 'bg-slate-200'
            }`}>
              {phase === 3 ? <Loader2 className="w-3 h-3 animate-spin" /> : <Camera className="w-3 h-3" />}
            </div>
            <span className={`text-xs font-medium ${phase === 3 ? 'text-indigo-800' : 'text-slate-400'}`}>
              Capture element screenshots
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== STEP 3: Report ====================

function DemoStep3({ playing }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!playing) return;
    setPhase(0);
    const t1 = setTimeout(() => setPhase(1), 1200);
    const t2 = setTimeout(() => setPhase(2), 3000);
    const t3 = setTimeout(() => setPhase(3), 5000);
    const t4 = setTimeout(() => setPhase(4), 7500);
    const t5 = setTimeout(() => setPhase(5), 9500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); clearTimeout(t5); };
  }, [playing]);

  return (
    <div className="w-full max-w-lg animate-fade-in-scale">
      <div className="bg-white rounded-xl shadow-lg border border-slate-200/80 overflow-hidden">
        {/* Score banner */}
        <div className={`bg-gradient-to-r from-amber-600 via-orange-500 to-orange-400 px-5 py-4 text-white transition-all duration-700 ${phase >= 0 ? 'opacity-100' : 'opacity-0'}`}>
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5" />
            <span className="text-sm font-bold">Needs Some Work</span>
            <span className="ml-auto px-2 py-0.5 bg-white/20 text-[10px] font-semibold rounded-full">Partially Compliant</span>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            {[
              { label: 'AA Score', val: '78%' },
              { label: 'AAA Score', val: '54%' },
              { label: 'Issues', val: '24' },
              { label: 'Critical', val: '3' },
              { label: 'Confirmed', val: '9' },
            ].map(s => (
              <div key={s.label} className="px-2.5 py-1.5 bg-white/15 rounded-lg">
                <p className="text-[8px] text-white/60 uppercase tracking-wider">{s.label}</p>
                <p className="text-base font-extrabold leading-tight">{s.val}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 space-y-2.5">
          {/* Severity breakdown */}
          {phase >= 1 && (
            <div className="animate-fade-in">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Issues by Severity</p>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: 'Critical', count: 3, color: 'from-red-400 to-rose-500', text: 'text-red-700', bg: 'bg-red-50' },
                  { label: 'Major', count: 8, color: 'from-orange-400 to-amber-500', text: 'text-orange-700', bg: 'bg-orange-50' },
                  { label: 'Minor', count: 9, color: 'from-amber-400 to-yellow-500', text: 'text-amber-700', bg: 'bg-amber-50' },
                  { label: 'Best Prac.', count: 4, color: 'from-blue-400 to-indigo-500', text: 'text-blue-700', bg: 'bg-blue-50' },
                ].map(s => (
                  <div key={s.label} className={`${s.bg} rounded-lg p-2 text-center`}>
                    <div className={`w-5 h-5 rounded-md bg-gradient-to-br ${s.color} mx-auto mb-1 flex items-center justify-center`}>
                      <span className="text-[9px] font-bold text-white">{s.count}</span>
                    </div>
                    <p className={`text-[9px] font-semibold ${s.text}`}>{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Critical issue with screenshot */}
          {phase >= 2 && (
            <div className="animate-fade-in rounded-lg border-l-4 border-l-red-500 border border-red-200/80 overflow-hidden">
              <div className="px-3 py-2.5 flex items-start gap-2">
                <div className="w-6 h-6 rounded-md bg-gradient-to-br from-red-400 to-rose-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <AlertCircle className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800">4 Images Missing Alt Text</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Screen readers can't describe these product images</p>
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    <span className="flex items-center gap-0.5 text-[9px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full font-medium">
                      <Clock className="w-2.5 h-2.5" /> 5 min
                    </span>
                    <span className="flex items-center gap-0.5 text-[9px] text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-full font-medium">
                      <Eye className="w-2.5 h-2.5" /> Screenshot
                    </span>
                    <span className="flex items-center gap-0.5 text-[9px] text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded-full font-medium">
                      <Wrench className="w-2.5 h-2.5" /> Fix guide
                    </span>
                    <span className="text-[9px] text-red-500 bg-red-50 px-1.5 py-0.5 rounded-full font-bold">
                      Critical
                    </span>
                  </div>
                </div>
              </div>

              {/* Mini screenshot mockup */}
              {phase >= 3 && (
                <div className="mx-3 mb-3 animate-fade-in">
                  <div className="bg-red-50 rounded-lg border border-red-200 p-2">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Camera className="w-3 h-3 text-red-500" />
                      <span className="text-[9px] font-semibold text-red-600">Red highlight shows the problem</span>
                    </div>
                    <div className="bg-slate-100 rounded-md h-14 flex items-center justify-center relative overflow-hidden">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-slate-300 rounded border-2 border-red-500 shadow-[0_0_0_2px_rgba(239,68,68,0.3)] flex items-center justify-center">
                          <span className="text-[7px] text-red-500 font-bold">No alt</span>
                        </div>
                        <div className="w-10 h-10 bg-slate-300 rounded border-2 border-red-500 shadow-[0_0_0_2px_rgba(239,68,68,0.3)] flex items-center justify-center">
                          <span className="text-[7px] text-red-500 font-bold">No alt</span>
                        </div>
                        <div className="w-10 h-10 bg-slate-200 rounded flex items-center justify-center">
                          <CheckCircle className="w-3 h-3 text-emerald-400" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Fix instructions preview */}
          {phase >= 4 && (
            <div className="animate-fade-in rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <Wrench className="w-3 h-3 text-emerald-600" />
                <span className="text-[10px] font-bold text-emerald-800">Step-by-Step Fix Instructions</span>
              </div>
              <div className="space-y-1.5">
                {['Open Shopify Admin > Products', 'Click the product with missing alt text', 'Click each image and add a description'].map((step, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="w-4 h-4 bg-emerald-500 text-white text-[8px] font-bold rounded flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                    <span className="text-[10px] text-emerald-900">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Before/after + PDF */}
          {phase >= 5 && (
            <div className="animate-fade-in space-y-2">
              {/* Before/after */}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-red-50 rounded-lg p-2 border border-red-100">
                  <div className="flex items-center gap-1 mb-1">
                    <X className="w-2.5 h-2.5 text-red-500" />
                    <span className="text-[8px] font-bold text-red-600 uppercase">Before</span>
                  </div>
                  <pre className="text-[8px] bg-slate-900 text-red-300 p-1.5 rounded font-mono leading-relaxed">{`<img src="hat.jpg">`}</pre>
                </div>
                <div className="bg-emerald-50 rounded-lg p-2 border border-emerald-100">
                  <div className="flex items-center gap-1 mb-1">
                    <Check className="w-2.5 h-2.5 text-emerald-500" />
                    <span className="text-[8px] font-bold text-emerald-600 uppercase">After</span>
                  </div>
                  <pre className="text-[8px] bg-slate-900 text-emerald-300 p-1.5 rounded font-mono leading-relaxed">{`<img src="hat.jpg"\n alt="Red wool hat">`}</pre>
                </div>
              </div>

              {/* PDF download */}
              <div className="flex items-center gap-2 px-3 py-2 bg-indigo-50 rounded-lg border border-indigo-100">
                <Download className="w-3.5 h-3.5 text-indigo-500" />
                <span className="text-[10px] text-indigo-700 font-semibold">Download Full PDF Report</span>
                <ArrowRight className="w-3 h-3 text-indigo-400 ml-auto" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== STEP 4: Fix & Rescan ====================

function DemoStep4({ playing }) {
  const [phase, setPhase] = useState(0);
  const [scoreAnim, setScoreAnim] = useState(78);

  useEffect(() => {
    if (!playing) return;
    setPhase(0);
    setScoreAnim(78);

    const t1 = setTimeout(() => setPhase(1), 2000);
    const t2 = setTimeout(() => setPhase(2), 4500);
    const t3 = setTimeout(() => setPhase(3), 6500);

    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [playing]);

  // Animate score going up
  useEffect(() => {
    if (phase < 2) return;
    const interval = setInterval(() => {
      setScoreAnim(prev => {
        if (prev >= 94) { clearInterval(interval); return 94; }
        return prev + 1;
      });
    }, 80);
    return () => clearInterval(interval);
  }, [phase]);

  return (
    <div className="w-full max-w-md animate-fade-in-scale">
      <div className="bg-white rounded-xl shadow-lg border border-slate-200/80 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4 text-white">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-5 h-5" />
            <span className="text-sm font-bold">Fix Issues & Track Progress</span>
          </div>
          <p className="text-xs text-blue-200">Follow the recommended order for maximum impact</p>
        </div>

        <div className="p-4 space-y-3">
          {/* Priority order */}
          <div className={`transition-all duration-500 ${phase >= 0 ? 'opacity-100' : 'opacity-0'}`}>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Recommended Fix Order</p>
            {[
              { num: '1', title: 'Quick Wins (8 issues)', desc: 'Under 5 min each — no developer needed', color: 'from-emerald-400 to-teal-500', done: phase >= 1 },
              { num: '2', title: 'Critical Issues (3 issues)', desc: 'Blockers for users with disabilities', color: 'from-red-400 to-rose-500', done: phase >= 2 },
              { num: '3', title: 'Major Issues (8 issues)', desc: 'Significantly impacts usability', color: 'from-orange-400 to-amber-500', done: false },
            ].map((item, i) => (
              <div key={i} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1.5 transition-all ${
                item.done ? 'bg-emerald-50 border border-emerald-200' : 'bg-slate-50 border border-slate-200'
              }`}>
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-white text-[10px] font-bold bg-gradient-to-br ${
                  item.done ? 'from-emerald-400 to-teal-500' : item.color
                }`}>
                  {item.done ? <CheckCircle className="w-3.5 h-3.5" /> : item.num}
                </div>
                <div className="flex-1">
                  <p className={`text-xs font-semibold ${item.done ? 'text-emerald-800 line-through' : 'text-slate-800'}`}>{item.title}</p>
                  <p className="text-[10px] text-slate-500">{item.desc}</p>
                </div>
                {item.done && <span className="text-[9px] text-emerald-600 font-bold">Fixed!</span>}
              </div>
            ))}
          </div>

          {/* Score improvement */}
          {phase >= 2 && (
            <div className="animate-fade-in bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg p-4 border border-indigo-100">
              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-2">Rescan Results</p>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-[9px] text-slate-400">Before</p>
                  <p className="text-lg font-extrabold text-red-500">78%</p>
                </div>
                <ArrowRight className="w-4 h-4 text-indigo-400" />
                <div className="text-center">
                  <p className="text-[9px] text-slate-400">After</p>
                  <p className="text-lg font-extrabold text-emerald-500 tabular-nums">{scoreAnim}%</p>
                </div>
                <div className="flex-1 text-right">
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full">
                    <TrendingUp className="w-3 h-3" /> +{scoreAnim - 78}% improvement
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Final CTA */}
          {phase >= 3 && (
            <div className="animate-fade-in text-center pt-2">
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-semibold rounded-lg py-3 flex items-center justify-center gap-2 shadow-md animate-pulse">
                <Lightbulb className="w-4 h-4" />
                Try it now — enter your URL above!
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
