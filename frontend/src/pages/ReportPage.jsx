import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Shield,
  ArrowLeft,
  Download,
  Loader2,
  Calendar,
  Globe,
  CheckCircle,
  XCircle,
  AlertTriangle,
  AlertCircle,
  Info,
  Zap,
  Clock,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  BarChart3,
  Monitor,
  Smartphone,
  MonitorSmartphone,
  FileSearch,
  Layers,
  TrendingUp,
  Target,
  ArrowUpRight,
  MapPin,
  Camera,
  Wrench,
  ZoomIn,
  X,
  Check,
  Copy,
  Eye,
} from 'lucide-react';
import SummaryCards from '../components/SummaryCards';
import ComplianceScore from '../components/ComplianceScore';
import ComplianceChart from '../components/ComplianceChart';
import EngineStatus from '../components/EngineStatus';
import GroupedViolationList from '../components/GroupedViolationList';

export default function ReportPage() {
  const { scanId } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [showQuickWins, setShowQuickWins] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await axios.get(`/api/report/${scanId}`);
        setReport(response.data);
      } catch (error) {
        if (error.response?.status === 400) {
          toast.error('Scan is still in progress');
          navigate('/');
        } else {
          toast.error('Failed to load report');
          navigate('/');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [scanId, navigate]);

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      const response = await axios.get(`/api/report/${scanId}/pdf`, {
        responseType: 'blob',
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `accessibility-report-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);

      toast.success('PDF report downloaded!');
    } catch (error) {
      toast.error('Failed to download PDF');
    } finally {
      setDownloading(false);
    }
  };

  // Quick wins = issues that are easy to fix
  const quickWins = useMemo(() => {
    if (!report?.violations) return [];
    return report.violations.filter(v => {
      const effort = v.plainLanguage?.estimatedEffort?.toLowerCase() || '';
      return effort.includes('2 min') || effort.includes('5 min') || effort === '2 minutes' || effort === '5 minutes';
    });
  }, [report]);


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200/50 animate-pulse">
              <Shield className="w-8 h-8 text-white" />
            </div>
          </div>
          <div className="text-center">
            <p className="font-semibold text-slate-800 text-lg">Loading your report</p>
            <p className="text-sm text-slate-500 mt-1">Preparing your accessibility analysis...</p>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!report) return null;

  const { summary, violations, url, timestamp, sections } = report;
  const aaScore = summary.complianceScores?.aa?.score || 0;
  const aaaScore = summary.complianceScores?.aaa?.score || 0;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ============ STICKY HEADER ============ */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-slate-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="p-2 hover:bg-slate-100 rounded-lg transition-all cursor-pointer group"
              aria-label="Back to home"
            >
              <ArrowLeft className="w-5 h-5 text-slate-500 group-hover:text-slate-700" />
            </button>
            <div className="hidden sm:block w-px h-6 bg-slate-200" />
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-slate-900 text-sm tracking-tight">AccessiScan</span>
              <span className="hidden sm:inline text-[10px] px-1.5 py-0.5 bg-indigo-50 text-indigo-600 font-semibold rounded-full">Report</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white text-sm font-medium rounded-lg hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-50 transition-all cursor-pointer shadow-sm shadow-indigo-200/50"
            >
              {downloading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">Download PDF</span>
            </button>
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-all cursor-pointer"
            >
              <span className="hidden sm:inline">New Scan</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Report content */}
      <main className="pt-16">

        {/* ============ VERDICT BANNER ============ */}
        <VerdictBanner
          aaScore={aaScore}
          aaaScore={aaaScore}
          totalIssues={summary.totalViolations}
          criticalCount={summary.bySeverity?.critical || 0}
          confirmedCount={summary.confirmed || 0}
          url={url}
          timestamp={timestamp}
          scanMode={report.scanMode}
          viewport={report.viewport}
          viewportsScanned={report.viewportsScanned}
          pagesScanned={report.pagesScanned}
          pagesCount={summary.pagesScanned}
          viewportsCount={summary.viewportsScanned}
        />

        <div className="max-w-7xl mx-auto px-6 pb-12">

          {/* ============ COMPLIANCE SCORES ============ */}
          <section className="mb-8 animate-fade-in">
            <SectionHeader
              icon={<Target className="w-5 h-5 text-indigo-500" />}
              title="Compliance Scores"
              description="How well does this site meet WCAG standards? AA is required for ADA, AAA is the gold standard."
            />
            <ComplianceScore scores={summary.complianceScores} />
          </section>

          {/* ============ SUMMARY CARDS ============ */}
          <section className="mb-8 animate-fade-in" style={{ animationDelay: '0.05s' }}>
            <SectionHeader
              icon={<BarChart3 className="w-5 h-5 text-orange-500" />}
              title="Issue Breakdown"
              description="Total issues found across all engines, grouped by severity. Critical issues should be fixed first."
            />
            <SummaryCards summary={summary} />
          </section>

          {/* ============ QUICK WINS ============ */}
          {quickWins.length > 0 && (
            <section className="mb-8 animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <div
                className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/80 rounded-2xl overflow-hidden cursor-pointer card-hover"
                onClick={() => setShowQuickWins(!showQuickWins)}
                role="button"
                tabIndex={0}
                aria-expanded={showQuickWins}
              >
                <div className="px-6 py-5 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center shadow-sm">
                      <Zap className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-emerald-900 flex items-center gap-2">
                        Quick Wins
                        <span className="px-2.5 py-0.5 bg-emerald-200/80 text-emerald-800 text-xs font-bold rounded-full">
                          {quickWins.length} issue{quickWins.length !== 1 ? 's' : ''}
                        </span>
                      </h2>
                      <p className="text-sm text-emerald-700/80 mt-0.5">
                        Fix these in under 5 minutes each — no developer needed
                      </p>
                    </div>
                  </div>
                  <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                    {showQuickWins ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </div>

                {showQuickWins && (
                  <div className="px-6 pb-5" onClick={(e) => e.stopPropagation()}>
                    <div className="space-y-2">
                      {quickWins.map((v, i) => (
                        <QuickWinItem key={v.id} violation={v} index={i} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ============ CHARTS ============ */}
          <section className="mb-8 animate-fade-in" style={{ animationDelay: '0.15s' }}>
            <SectionHeader
              icon={<TrendingUp className="w-5 h-5 text-purple-500" />}
              title="Visual Analysis"
              description="Issues by WCAG principle and severity level for a high-level overview."
            />
            <ComplianceChart summary={summary} />
          </section>

          {/* ============ ENGINE STATUS ============ */}
          <section className="mb-8 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <SectionHeader
              icon={<Layers className="w-5 h-5 text-teal-500" />}
              title="Engine Results"
              description="Each engine specializes in different checks. Issues found by multiple engines have higher confidence."
            />
            <EngineStatus engineSummaries={summary.engineSummaries} />
          </section>

          {/* ============ ALL ISSUES ============ */}
          <section className="mb-8">
            <SectionHeader
              icon={<AlertTriangle className="w-5 h-5 text-red-500" />}
              title="Detailed Findings"
              description={sections?.length > 0
                ? 'Issues are organized by page section for easy identification. You can also switch to severity or confidence view.'
                : 'All issues grouped by severity. Click sections to expand, then click individual issues for full details.'
              }
            />
            <GroupedViolationList violations={violations || []} sections={sections || []} />
          </section>

          {/* ============ PAGE SCREENSHOT ============ */}
          {report.screenshot && (
            <section className="mb-8">
              <SectionHeader
                icon={<Monitor className="w-5 h-5 text-slate-500" />}
                title="Page Screenshot"
                description="Full-page screenshot captured during the scan."
              />
              <div className="bg-white rounded-2xl border border-slate-200 p-3 overflow-hidden shadow-sm">
                <img
                  src={`data:image/jpeg;base64,${report.screenshot}`}
                  alt={`Screenshot of ${url}`}
                  className="w-full rounded-xl border border-slate-100"
                  loading="lazy"
                />
              </div>
            </section>
          )}

          {/* ============ NEXT STEPS ============ */}
          <div className="mt-12 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm animate-fade-in">
            <div className="px-8 pt-8 pb-2">
              <h2 className="text-xl font-bold text-slate-900 mb-1">What to Do Next</h2>
              <p className="text-sm text-slate-500">Follow this recommended order to maximize impact</p>
            </div>
            <div className="px-8 py-6 grid grid-cols-1 md:grid-cols-3 gap-5">
              <NextStepCard
                number="01"
                icon={<Zap className="w-5 h-5 text-emerald-500" />}
                color="emerald"
                title="Fix Quick Wins"
                description={`Start with the ${quickWins.length} quick win${quickWins.length !== 1 ? 's' : ''} — these take under 5 minutes each and anyone on the team can do them.`}
              />
              <NextStepCard
                number="02"
                icon={<AlertTriangle className="w-5 h-5 text-red-500" />}
                color="red"
                title="Address Critical Issues"
                description={`Fix the ${summary.bySeverity?.critical || 0} critical issues next. These block users with disabilities and pose the highest legal risk.`}
              />
              <NextStepCard
                number="03"
                icon={<BarChart3 className="w-5 h-5 text-indigo-500" />}
                color="indigo"
                title="Rescan & Track"
                description="After making fixes, run the scan again to verify improvements and track your compliance score over time."
              />
            </div>

            <div className="mx-8 mb-8 p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl">
              <p className="text-sm text-amber-800 flex items-start gap-2.5">
                <Lightbulb className="w-5 h-5 mt-0.5 flex-shrink-0 text-amber-500" />
                <span>
                  <strong>Remember:</strong> Automated testing catches ~30-50% of accessibility issues.
                  Also perform manual testing — check keyboard navigation (Tab through the page),
                  test with a screen reader (VoiceOver/NVDA), and verify all interactive elements work without a mouse.
                </span>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* ============ FOOTER ============ */}
      <footer className="py-6 text-center text-xs text-slate-400 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Shield className="w-3 h-3 text-white" />
            </div>
            <span className="font-medium text-slate-500">AccessiScan</span>
          </div>
          <p>Built for QA teams to save time on accessibility testing</p>
        </div>
      </footer>
    </div>
  );
}

// === Sub-components ===

function VerdictBanner({ aaScore, aaaScore, totalIssues, criticalCount, confirmedCount, url, timestamp, scanMode, viewport, viewportsScanned, pagesScanned, pagesCount, viewportsCount }) {
  const getVerdict = () => {
    if (criticalCount === 0 && aaScore >= 95) {
      return {
        icon: <CheckCircle className="w-8 h-8" />,
        title: 'Looking Good!',
        subtitle: 'This site has strong accessibility compliance with no critical issues.',
        gradient: 'from-emerald-600 via-emerald-500 to-teal-500',
        badge: 'Passes AA',
        badgeBg: 'bg-emerald-400/30',
      };
    }
    if (criticalCount <= 2 && aaScore >= 80) {
      return {
        icon: <AlertTriangle className="w-8 h-8" />,
        title: 'Needs Some Work',
        subtitle: `${totalIssues} issues found. Focus on the ${criticalCount} critical issue${criticalCount !== 1 ? 's' : ''} first.`,
        gradient: 'from-amber-600 via-orange-500 to-orange-400',
        badge: 'Partially Compliant',
        badgeBg: 'bg-amber-400/30',
      };
    }
    return {
      icon: <XCircle className="w-8 h-8" />,
      title: 'Significant Issues Found',
      subtitle: `${totalIssues} issues detected, including ${criticalCount} critical. This site needs attention for ADA compliance.`,
      gradient: 'from-red-700 via-red-600 to-rose-500',
      badge: 'Needs Remediation',
      badgeBg: 'bg-red-400/30',
    };
  };

  const verdict = getVerdict();

  return (
    <div className={`bg-gradient-to-r ${verdict.gradient} animate-gradient relative overflow-hidden`}>
      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 opacity-[0.04]" style={{
        backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
        backgroundSize: '20px 20px'
      }} />

      <div className="max-w-7xl mx-auto px-6 py-10 relative z-10">
        <div className="flex items-start gap-5">
          <div className="w-14 h-14 bg-white/15 backdrop-blur-sm rounded-2xl flex items-center justify-center flex-shrink-0 border border-white/10 shadow-lg">
            {verdict.icon}
          </div>
          <div className="flex-1 text-white">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <h1 className="text-3xl font-extrabold tracking-tight">{verdict.title}</h1>
              <span className={`px-3 py-1 ${verdict.badgeBg} backdrop-blur-sm text-sm font-semibold rounded-full border border-white/15`}>
                {verdict.badge}
              </span>
            </div>
            <p className="text-white/85 text-base mb-4 max-w-2xl">{verdict.subtitle}</p>

            {/* URL & Date */}
            <div className="flex items-center gap-5 text-sm flex-wrap mb-4">
              <span className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-white/60" />
                <a href={url} target="_blank" rel="noopener noreferrer" className="text-white/85 hover:text-white underline underline-offset-2 truncate max-w-sm">
                  {url}
                </a>
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-white/60" />
                <span className="text-white/80">
                  {new Date(timestamp).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </span>
            </div>

            {/* Config badges */}
            <div className="flex items-center gap-2 flex-wrap mb-5">
              <ConfigBadge
                icon={scanMode === 'full' ? <Layers className="w-3 h-3" /> : <FileSearch className="w-3 h-3" />}
                label={scanMode === 'full' ? `Full Site (${pagesCount || pagesScanned?.length || 1} pages)` : 'Single Page'}
              />
              <ConfigBadge
                icon={
                  viewport === 'both' ? <MonitorSmartphone className="w-3 h-3" />
                    : viewport === 'mobile' ? <Smartphone className="w-3 h-3" />
                    : <Monitor className="w-3 h-3" />
                }
                label={
                  viewportsScanned && viewportsScanned.length > 0
                    ? viewportsScanned.join(' + ')
                    : viewport === 'desktop' ? 'Desktop' : viewport === 'mobile' ? 'Mobile' : 'Desktop + Mobile'
                }
              />
              {pagesScanned && pagesScanned.length > 1 && (
                <ConfigBadge
                  icon={<Globe className="w-3 h-3" />}
                  label={`${pagesScanned.length} URLs tested`}
                />
              )}
            </div>

            {/* Score pills */}
            <div className="flex items-center gap-3 flex-wrap">
              <ScorePill label="AA Score" value={`${aaScore}%`} />
              <ScorePill label="AAA Score" value={`${aaaScore}%`} />
              <ScorePill label="Total Issues" value={totalIssues} />
              <ScorePill label="Critical" value={criticalCount} />
              <ScorePill label="Confirmed" value={confirmedCount} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScorePill({ label, value }) {
  return (
    <div className="px-4 py-2.5 bg-white/10 backdrop-blur-sm rounded-xl border border-white/10">
      <p className="text-[10px] text-white/60 uppercase tracking-wider font-medium">{label}</p>
      <p className="text-xl font-extrabold text-white leading-tight mt-0.5">{value}</p>
    </div>
  );
}

function ConfigBadge({ icon, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 backdrop-blur-sm text-xs font-medium text-white/90 rounded-full border border-white/15">
      {icon}
      {label}
    </span>
  );
}

function SectionHeader({ icon, title, description }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      {icon && (
        <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
          {icon}
        </div>
      )}
      <div>
        <h2 className="text-lg font-bold text-slate-900 tracking-tight">{title}</h2>
        {description && (
          <p className="text-sm text-slate-500 mt-0.5 leading-relaxed">{description}</p>
        )}
      </div>
    </div>
  );
}

function QuickWinItem({ violation, index }) {
  const [expanded, setExpanded] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [copied, setCopied] = useState(false);
  const v = violation;
  const pl = v.plainLanguage || {};

  const severityConfig = {
    critical: { icon: <AlertCircle className="w-3.5 h-3.5" />, label: 'Critical', color: 'text-red-600', bg: 'bg-red-50', badge: 'bg-gradient-to-r from-red-500 to-rose-500 text-white' },
    major: { icon: <AlertTriangle className="w-3.5 h-3.5" />, label: 'Major', color: 'text-orange-600', bg: 'bg-orange-50', badge: 'bg-gradient-to-r from-orange-500 to-amber-500 text-white' },
    minor: { icon: <Info className="w-3.5 h-3.5" />, label: 'Minor', color: 'text-amber-600', bg: 'bg-amber-50', badge: 'bg-gradient-to-r from-amber-500 to-yellow-500 text-white' },
    best_practice: { icon: <Lightbulb className="w-3.5 h-3.5" />, label: 'Best Practice', color: 'text-blue-600', bg: 'bg-blue-50', badge: 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white' },
  };
  const sev = severityConfig[v.severity] || severityConfig.minor;

  const fixSteps = (() => {
    if (!pl.howToFix) return [];
    if (pl.howToFix.includes('Step 1:')) {
      return pl.howToFix.split(/Step \d+:\s*/).map(s => s.trim()).filter(s => s.length > 3);
    }
    return pl.howToFix.split(/(?<=\.)\s+/).map(s => s.trim()).filter(s => s.length > 5);
  })();

  const handleCopy = (e) => {
    e.stopPropagation();
    const text = [
      `Issue: ${pl.title || 'Accessibility Issue'}`,
      `Section: ${v.sectionName || 'N/A'}`,
      `Severity: ${sev.label}`,
      `WCAG: ${v.wcagCriterion || 'N/A'}`,
      '',
      `What's wrong: ${pl.whatIsWrong || ''}`,
      '',
      `How to fix:`,
      ...fixSteps.map((s, i) => `  ${i + 1}. ${s}`),
    ].join('\n');
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="bg-white rounded-xl border border-emerald-200/80 overflow-hidden shadow-sm card-hover">
      {/* ===== HEADER (always visible, clickable) ===== */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 cursor-pointer"
        aria-expanded={expanded}
      >
        <div className="flex items-start gap-3">
          <span className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-teal-500 text-white text-xs font-bold rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
            {index + 1}
          </span>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-slate-900">{pl.title || 'Issue'}</h4>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{pl.whatIsWrong}</p>

            {/* Badges row */}
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              {/* Section badge */}
              {v.sectionName && v.sectionName !== 'Other / Page-Level' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                  <MapPin className="w-2.5 h-2.5" />
                  {v.sectionName}
                </span>
              )}
              {/* Severity badge */}
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded-full ${sev.badge} uppercase tracking-wider shadow-sm`}>
                {sev.icon}
                {sev.label}
              </span>
              {/* Effort */}
              {pl.estimatedEffort && (
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">
                  <Clock className="w-2.5 h-2.5" />
                  {pl.estimatedEffort}
                </span>
              )}
              {/* WCAG */}
              <span className="text-[10px] text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">
                WCAG {v.wcagCriterion || 'N/A'} · Level {v.wcagLevel || '?'}
              </span>
              {/* Screenshot indicator */}
              {v.element?.screenshot && (
                <span className="inline-flex items-center gap-1 text-[10px] text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full font-medium">
                  <Camera className="w-2.5 h-2.5" />
                  Screenshot
                </span>
              )}
            </div>
          </div>

          {/* Thumbnail */}
          {!expanded && v.element?.screenshot && (
            <div className="flex-shrink-0 hidden md:block">
              <div className="w-20 h-14 rounded-lg overflow-hidden border-2 border-emerald-200 bg-slate-100">
                <img
                  src={`data:image/jpeg;base64,${v.element.screenshot}`}
                  alt=""
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          )}

          <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
            expanded ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'
          }`}>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </button>

      {/* ===== EXPANDED DETAILS ===== */}
      {expanded && (
        <div className="border-t border-emerald-100 bg-gradient-to-b from-emerald-50/30 to-white animate-fade-in">

          {/* Screenshot */}
          {v.element?.screenshot && (
            <div className="px-5 pt-4 pb-2">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-md bg-gradient-to-br from-red-400 to-rose-500 flex items-center justify-center">
                  <Camera className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-xs font-bold text-slate-700">Where on the Page</span>
                {v.sectionName && v.sectionName !== 'Other / Page-Level' && (
                  <span className="text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                    <MapPin className="w-2.5 h-2.5" />
                    {v.sectionName}
                  </span>
                )}
              </div>
              <div
                className="relative group rounded-xl overflow-hidden border-2 border-red-200 bg-white cursor-pointer hover:border-red-400 transition-all shadow-sm"
                onClick={(e) => { e.stopPropagation(); setZoomed(true); }}
              >
                <div className="bg-gradient-to-r from-red-600 to-rose-600 text-white px-3 py-1.5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-semibold">Red highlight shows the problem</span>
                  </div>
                  <span className="text-[9px] bg-white/20 px-2 py-0.5 rounded-full">Click to zoom</span>
                </div>
                <img
                  src={`data:image/jpeg;base64,${v.element.screenshot}`}
                  alt={`Screenshot: ${pl.title || ''}`}
                  className="w-full h-auto max-h-52 object-contain bg-slate-50"
                  loading="lazy"
                />
                <div className="absolute inset-0 top-7 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/70 text-white text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5">
                    <ZoomIn className="w-3.5 h-3.5" /> Zoom
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* What's wrong */}
          <div className="px-5 pt-3 pb-2">
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-5 h-5 rounded-md bg-gradient-to-br from-red-400 to-rose-500 flex items-center justify-center">
                <AlertCircle className="w-3 h-3 text-white" />
              </div>
              <span className="text-xs font-bold text-slate-700">What's Wrong</span>
            </div>
            <p className="text-xs text-red-800 bg-red-50 rounded-lg px-3 py-2.5 leading-relaxed border border-red-100">
              {pl.whatIsWrong || ''}
            </p>
          </div>

          {/* Who's affected */}
          {pl.affectedUsers && (
            <div className="px-5 pt-2 pb-2">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-5 h-5 rounded-md bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                  <Eye className="w-3 h-3 text-white" />
                </div>
                <span className="text-xs font-bold text-slate-700">Who's Affected</span>
              </div>
              <p className="text-xs text-amber-800 bg-amber-50 rounded-lg px-3 py-2.5 leading-relaxed border border-amber-100">
                {pl.affectedUsers}
              </p>
            </div>
          )}

          {/* How to fix */}
          {fixSteps.length > 0 && (
            <div className="px-5 pt-2 pb-2">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-md bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                    <Wrench className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-xs font-bold text-slate-700">How to Fix</span>
                </div>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 px-2 py-1 text-[10px] font-medium text-emerald-700 bg-emerald-100 hover:bg-emerald-200 rounded-md transition-colors cursor-pointer"
                >
                  {copied ? <><Check className="w-2.5 h-2.5" /> Copied!</> : <><Copy className="w-2.5 h-2.5" /> Copy</>}
                </button>
              </div>
              <div className="bg-emerald-50 rounded-lg px-3 py-2.5 border border-emerald-100 space-y-1.5">
                {fixSteps.map((step, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="w-5 h-5 bg-emerald-500 text-white text-[9px] font-bold rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="text-xs text-emerald-900 leading-relaxed">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Before / After code */}
          {pl.beforeAfter && (
            <div className="px-5 pt-2 pb-2">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-5 h-5 rounded-md bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center">
                  <Lightbulb className="w-3 h-3 text-white" />
                </div>
                <span className="text-xs font-bold text-slate-700">Code Example</span>
              </div>
              {pl.beforeAfter.explanation && (
                <p className="text-[10px] text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100 mb-2">
                  {pl.beforeAfter.explanation}
                </p>
              )}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    <X className="w-2.5 h-2.5 text-red-500" />
                    <span className="text-[9px] font-bold text-red-600 uppercase">Before</span>
                  </div>
                  <pre className="text-[10px] bg-slate-900 text-red-300 p-2.5 rounded-lg font-mono leading-relaxed overflow-x-auto">
                    <code>{pl.beforeAfter.before}</code>
                  </pre>
                </div>
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    <Check className="w-2.5 h-2.5 text-emerald-500" />
                    <span className="text-[9px] font-bold text-emerald-600 uppercase">After</span>
                  </div>
                  <pre className="text-[10px] bg-slate-900 text-emerald-300 p-2.5 rounded-lg font-mono leading-relaxed overflow-x-auto">
                    <code>{pl.beforeAfter.after}</code>
                  </pre>
                </div>
              </div>
            </div>
          )}

          {/* Footer meta */}
          <div className="px-5 pt-2 pb-4">
            <div className="flex items-center gap-3 flex-wrap text-[10px] text-slate-400">
              {v.element?.selector && (
                <span className="font-mono bg-slate-50 px-2 py-0.5 rounded truncate max-w-[250px]" title={v.element.selector}>
                  {v.element.selector}
                </span>
              )}
              {v.detectedBy && (
                <span>Engines: {v.detectedBy.join(', ')}</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Zoomed screenshot modal */}
      {zoomed && v.element?.screenshot && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
          onClick={() => setZoomed(false)}
        >
          <div className="relative max-w-5xl w-full max-h-[90vh] animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setZoomed(false)}
              className="absolute -top-3 -right-3 w-10 h-10 bg-white rounded-full shadow-xl flex items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="bg-red-600 text-white px-5 py-3 rounded-t-xl flex items-center gap-3">
              <Camera className="w-5 h-5" />
              <div>
                <span className="text-sm font-bold">{pl.title || 'Quick Win Issue'}</span>
                {v.sectionName && v.sectionName !== 'Other / Page-Level' && (
                  <span className="ml-3 text-xs text-red-200 bg-white/15 px-2 py-0.5 rounded-full">
                    {v.sectionName}
                  </span>
                )}
              </div>
            </div>
            <div className="bg-white rounded-b-xl overflow-auto max-h-[calc(90vh-60px)] border-2 border-red-300">
              <img
                src={`data:image/jpeg;base64,${v.element.screenshot}`}
                alt={`Zoomed: ${pl.title || ''}`}
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function NextStepCard({ number, icon, color, title, description }) {
  const colors = {
    emerald: 'from-emerald-50 to-teal-50 border-emerald-200/80',
    red: 'from-red-50 to-rose-50 border-red-200/80',
    indigo: 'from-indigo-50 to-purple-50 border-indigo-200/80',
  };

  return (
    <div className={`p-5 bg-gradient-to-br ${colors[color]} rounded-xl border card-hover`}>
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100">
          {icon}
        </div>
        <span className="text-2xl font-extrabold text-slate-200">{number}</span>
      </div>
      <h3 className="font-bold text-slate-900 text-sm mb-1.5">{title}</h3>
      <p className="text-xs text-slate-600 leading-relaxed">{description}</p>
    </div>
  );
}
