import { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  X,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  AlertTriangle,
  Info,
  Lightbulb,
  ShieldCheck,
  ShieldAlert,
  ShieldQuestion,
  CheckCircle,
  SlidersHorizontal,
  Layout,
  Camera,
  ZoomIn,
  MapPin,
} from 'lucide-react';
import ViolationCard from './ViolationCard';

const SEVERITY_GROUPS = [
  {
    key: 'critical',
    label: 'Critical Issues',
    subtitle: 'Must fix — these completely block users with disabilities',
    icon: <AlertCircle className="w-5 h-5" />,
    headerGradient: 'from-red-600 to-rose-600',
    expandedBorder: 'border-red-200/80',
    expandedBg: 'bg-gradient-to-b from-red-50/50 to-transparent',
    countBg: 'bg-white/25',
    emptyText: 'No critical issues found. Great job!',
    emptyIcon: <CheckCircle className="w-5 h-5 text-emerald-500" />,
  },
  {
    key: 'major',
    label: 'Major Issues',
    subtitle: 'Should fix — significantly impacts usability',
    icon: <AlertTriangle className="w-5 h-5" />,
    headerGradient: 'from-orange-500 to-amber-500',
    expandedBorder: 'border-orange-200/80',
    expandedBg: 'bg-gradient-to-b from-orange-50/50 to-transparent',
    countBg: 'bg-white/25',
    emptyText: 'No major issues found.',
    emptyIcon: <CheckCircle className="w-5 h-5 text-emerald-500" />,
  },
  {
    key: 'minor',
    label: 'Minor Issues',
    subtitle: 'Good to fix — improves overall experience',
    icon: <Info className="w-5 h-5" />,
    headerGradient: 'from-amber-500 to-yellow-500',
    expandedBorder: 'border-amber-200/80',
    expandedBg: 'bg-gradient-to-b from-amber-50/50 to-transparent',
    countBg: 'bg-white/25',
    emptyText: 'No minor issues found.',
    emptyIcon: <CheckCircle className="w-5 h-5 text-emerald-500" />,
  },
  {
    key: 'best_practice',
    label: 'Best Practices',
    subtitle: 'Recommended — improves quality and user experience',
    icon: <Lightbulb className="w-5 h-5" />,
    headerGradient: 'from-blue-500 to-indigo-500',
    expandedBorder: 'border-blue-200/80',
    expandedBg: 'bg-gradient-to-b from-blue-50/50 to-transparent',
    countBg: 'bg-white/25',
    emptyText: 'No best practice suggestions.',
    emptyIcon: <CheckCircle className="w-5 h-5 text-emerald-500" />,
  },
];

const CONFIDENCE_GROUPS = [
  {
    key: 'confirmed',
    label: 'Confirmed Issues',
    subtitle: 'Detected by multiple engines — definitely real',
    icon: <ShieldAlert className="w-5 h-5" />,
    headerGradient: 'from-red-600 to-rose-600',
    expandedBorder: 'border-red-200/80',
    expandedBg: 'bg-gradient-to-b from-red-50/50 to-transparent',
    countBg: 'bg-white/25',
    emptyText: 'No confirmed issues.',
    emptyIcon: <CheckCircle className="w-5 h-5 text-emerald-500" />,
  },
  {
    key: 'likely',
    label: 'Likely Issues',
    subtitle: 'High probability — flagged by engine analysis',
    icon: <ShieldCheck className="w-5 h-5" />,
    headerGradient: 'from-orange-500 to-amber-500',
    expandedBorder: 'border-orange-200/80',
    expandedBg: 'bg-gradient-to-b from-orange-50/50 to-transparent',
    countBg: 'bg-white/25',
    emptyText: 'No likely issues.',
    emptyIcon: <CheckCircle className="w-5 h-5 text-emerald-500" />,
  },
  {
    key: 'needs_review',
    label: 'Needs Manual Review',
    subtitle: 'Only one engine flagged these — verify manually',
    icon: <ShieldQuestion className="w-5 h-5" />,
    headerGradient: 'from-amber-500 to-yellow-500',
    expandedBorder: 'border-amber-200/80',
    expandedBg: 'bg-gradient-to-b from-amber-50/50 to-transparent',
    countBg: 'bg-white/25',
    emptyText: 'No issues need manual review.',
    emptyIcon: <CheckCircle className="w-5 h-5 text-emerald-500" />,
  },
];

export default function GroupedViolationList({ violations, sections = [] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [engineFilter, setEngineFilter] = useState('all');
  const [pageFilter, setPageFilter] = useState('all');
  const [viewportFilter, setViewportFilter] = useState('all');
  const [groupBy, setGroupBy] = useState(sections.length > 0 ? 'section' : 'severity');

  const uniquePages = useMemo(() => {
    return [...new Set(violations.map(v => v.pageUrl).filter(Boolean))];
  }, [violations]);

  const uniqueViewports = useMemo(() => {
    return [...new Set(violations.map(v => v.viewport).filter(Boolean))];
  }, [violations]);

  const hasMultiplePages = uniquePages.length > 1;
  const hasMultipleViewports = uniqueViewports.length > 1;
  const [expandedGroups, setExpandedGroups] = useState({
    critical: true,
    major: false,
    minor: false,
    best_practice: false,
    confirmed: true,
    likely: false,
    needs_review: false,
  });

  const filteredViolations = useMemo(() => {
    return violations.filter((v) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const searchable = [
          v.plainLanguage?.title,
          v.plainLanguage?.whatIsWrong,
          v.plainLanguage?.howToFix,
          v.element?.selector,
          v.wcagCriterion,
          v.principle,
          ...(v.technical?.messages?.map(m => m.message) || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!searchable.includes(q)) return false;
      }
      if (levelFilter !== 'all' && v.wcagLevel !== levelFilter) return false;
      if (engineFilter !== 'all' && !v.detectedBy?.includes(engineFilter)) return false;
      if (pageFilter !== 'all' && v.pageUrl !== pageFilter) return false;
      if (viewportFilter !== 'all' && v.viewport !== viewportFilter) return false;
      return true;
    });
  }, [violations, searchQuery, levelFilter, engineFilter, pageFilter, viewportFilter]);

  // Build section-based groups from the sections data + violations
  const sectionGroups = useMemo(() => {
    if (groupBy !== 'section' || !sections.length) return [];

    // Build a map of sectionId -> section data
    const sectionMap = new Map();
    for (const sec of sections) {
      if (!sectionMap.has(sec.id)) {
        sectionMap.set(sec.id, { ...sec, violations: [] });
      }
    }
    // Add a catch-all for violations without a section
    sectionMap.set('section-other', {
      id: 'section-other',
      name: 'Other / Page-Level',
      screenshot: null,
      violations: [],
    });

    // Assign violations to sections
    for (const v of filteredViolations) {
      const sId = v.sectionId || 'section-other';
      if (sectionMap.has(sId)) {
        sectionMap.get(sId).violations.push(v);
      } else {
        sectionMap.get('section-other').violations.push(v);
      }
    }

    // Return as array, sorted by page position, sections with issues first
    const result = Array.from(sectionMap.values());
    // Put sections with violations first, then those without
    result.sort((a, b) => {
      if (a.violations.length > 0 && b.violations.length === 0) return -1;
      if (a.violations.length === 0 && b.violations.length > 0) return 1;
      return 0;
    });
    return result;
  }, [filteredViolations, groupBy, sections]);

  const groups = useMemo(() => {
    if (groupBy === 'section') return []; // handled by sectionGroups
    const configs = groupBy === 'severity' ? SEVERITY_GROUPS : CONFIDENCE_GROUPS;
    return configs.map(config => ({
      ...config,
      violations: filteredViolations.filter(v =>
        groupBy === 'severity'
          ? v.severity === config.key
          : v.confidence === config.key
      ),
    }));
  }, [filteredViolations, groupBy]);

  const hasActiveFilters = levelFilter !== 'all' || engineFilter !== 'all' || pageFilter !== 'all' || viewportFilter !== 'all' || searchQuery !== '';

  const clearFilters = () => {
    setSearchQuery('');
    setLevelFilter('all');
    setEngineFilter('all');
    setPageFilter('all');
    setViewportFilter('all');
  };

  const toggleGroup = (key) => {
    setExpandedGroups(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const expandAll = () => {
    const allKeys = {};
    if (groupBy === 'section') {
      sectionGroups.forEach(g => { allKeys[g.id] = true; });
    } else {
      groups.forEach(g => { allKeys[g.key] = true; });
    }
    setExpandedGroups(prev => ({ ...prev, ...allKeys }));
  };

  const collapseAll = () => {
    const allKeys = {};
    if (groupBy === 'section') {
      sectionGroups.forEach(g => { allKeys[g.id] = false; });
    } else {
      groups.forEach(g => { allKeys[g.key] = false; });
    }
    setExpandedGroups(prev => ({ ...prev, ...allKeys }));
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 mb-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search issues..."
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none bg-slate-50/50 focus:bg-white transition-all"
              aria-label="Search accessibility issues"
            />
          </div>

          {/* Group by toggle */}
          <div className="flex items-center bg-slate-100 rounded-xl p-1">
            {sections.length > 0 && (
              <button
                onClick={() => setGroupBy('section')}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  groupBy === 'section'
                    ? 'bg-white text-slate-800 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Layout className="w-3.5 h-3.5" />
                By Section
              </button>
            )}
            <button
              onClick={() => setGroupBy('severity')}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                groupBy === 'severity'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              By Severity
            </button>
            <button
              onClick={() => setGroupBy('confidence')}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                groupBy === 'confidence'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              By Confidence
            </button>
          </div>

          {/* Filters */}
          <FilterSelect
            label="WCAG Level"
            value={levelFilter}
            onChange={setLevelFilter}
            options={[
              { value: 'all', label: 'All Levels' },
              { value: 'A', label: 'Level A' },
              { value: 'AA', label: 'Level AA' },
              { value: 'AAA', label: 'Level AAA' },
            ]}
          />

          <FilterSelect
            label="Engine"
            value={engineFilter}
            onChange={setEngineFilter}
            options={[
              { value: 'all', label: 'All Engines' },
              { value: 'axe', label: 'axe-core' },
              { value: 'lighthouse', label: 'Lighthouse' },
              { value: 'pa11y', label: 'pa11y' },
              { value: 'shopify', label: 'Shopify' },
            ]}
          />

          {hasMultiplePages && (
            <FilterSelect
              label="Page"
              value={pageFilter}
              onChange={setPageFilter}
              options={[
                { value: 'all', label: 'All Pages' },
                ...uniquePages.map(p => ({
                  value: p,
                  label: (() => { try { return new URL(p).pathname || '/'; } catch { return p; } })(),
                })),
              ]}
            />
          )}

          {hasMultipleViewports && (
            <FilterSelect
              label="Viewport"
              value={viewportFilter}
              onChange={setViewportFilter}
              options={[
                { value: 'all', label: 'All Viewports' },
                ...uniqueViewports.map(v => ({
                  value: v,
                  label: v === 'desktop' ? 'Desktop' : v === 'mobile' ? 'Mobile' : v,
                })),
              ]}
            />
          )}

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 px-3 py-2.5 text-xs text-red-500 hover:text-red-700 border border-red-200 rounded-xl hover:bg-red-50 transition-all cursor-pointer font-medium"
            >
              <X className="w-3 h-3" />
              Clear
            </button>
          )}
        </div>

        {/* Results count + controls */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Showing <strong className="text-slate-700">{filteredViolations.length}</strong> of <strong className="text-slate-700">{violations.length}</strong> issues
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={expandAll}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer transition-colors"
            >
              Expand All
            </button>
            <span className="w-px h-3 bg-slate-200" />
            <button
              onClick={collapseAll}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer transition-colors"
            >
              Collapse All
            </button>
          </div>
        </div>
      </div>

      {/* Grouped accordion sections */}
      <div className="space-y-4">
        {groupBy === 'section' ? (
          /* ===== SECTION-BASED VIEW ===== */
          sectionGroups.map((section) => (
            <SectionAccordion
              key={section.id}
              section={section}
              expanded={expandedGroups[section.id] ?? (section.violations.length > 0)}
              onToggle={() => toggleGroup(section.id)}
            />
          ))
        ) : (
          /* ===== SEVERITY / CONFIDENCE VIEW ===== */
          groups.map((group) => (
            <SeverityAccordion
              key={group.key}
              group={group}
              expanded={expandedGroups[group.key]}
              onToggle={() => toggleGroup(group.key)}
            />
          ))
        )}
      </div>
    </div>
  );
}

function SeverityAccordion({ group, expanded, onToggle }) {
  const count = group.violations.length;
  const hasIssues = count > 0;

  return (
    <div className={`rounded-2xl overflow-hidden border ${expanded && hasIssues ? group.expandedBorder : 'border-slate-200/80'} transition-all shadow-sm`}>
      {/* Clickable header */}
      <button
        onClick={onToggle}
        className={`w-full flex items-center gap-4 px-6 py-4 text-white transition-all cursor-pointer bg-gradient-to-r ${group.headerGradient} hover:brightness-110`}
        aria-expanded={expanded}
        aria-label={`${group.label} - ${count} issue${count !== 1 ? 's' : ''}. Click to ${expanded ? 'collapse' : 'expand'}.`}
      >
        {/* Icon */}
        <div className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 border border-white/10">
          {group.icon}
        </div>

        {/* Label + description */}
        <div className="flex-1 text-left">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-base font-bold">{group.label}</h3>
            <span className={`px-2.5 py-0.5 ${group.countBg} backdrop-blur-sm text-white text-sm font-bold rounded-full min-w-[28px] text-center border border-white/10`}>
              {count}
            </span>
          </div>
          <p className="text-white/75 text-xs mt-0.5">{group.subtitle}</p>
        </div>

        {/* Chevron */}
        <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center flex-shrink-0 border border-white/10">
          {expanded ? (
            <ChevronUp className="w-5 h-5" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </div>
      </button>

      {/* Expanded content */}
      {expanded && (
        <div className={`${group.expandedBg} bg-white transition-all`}>
          {hasIssues ? (
            <div className="p-4 space-y-3">
              {/* Quick summary bar */}
              <div className="flex items-center gap-4 px-4 py-3 bg-white rounded-xl border border-slate-200/80 text-xs text-slate-500 shadow-sm">
                <span>
                  <strong className="text-slate-700">{count}</strong> issue{count !== 1 ? 's' : ''} in this category
                </span>
                <span className="w-px h-3 bg-slate-200" />
                <span>
                  <strong className="text-slate-700">
                    {group.violations.filter(v => v.confidence === 'confirmed').length}
                  </strong> confirmed by multiple engines
                </span>
                <span className="w-px h-3 bg-slate-200" />
                <span>
                  WCAG:{' '}
                  <strong className="text-slate-700">
                    {[...new Set(group.violations.map(v => v.wcagLevel).filter(Boolean))].join(', ') || 'N/A'}
                  </strong>
                </span>
              </div>

              {/* Violation cards */}
              {group.violations.map((violation, idx) => (
                <ViolationCard key={violation.id} violation={violation} index={idx} />
              ))}
            </div>
          ) : (
            <div className="px-5 py-10 flex flex-col items-center justify-center gap-2">
              <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
                {group.emptyIcon}
              </div>
              <span className="text-sm text-slate-500 font-medium">{group.emptyText}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SectionAccordion({ section, expanded, onToggle }) {
  const count = section.violations.length;
  const hasIssues = count > 0;
  const [showSectionScreenshot, setShowSectionScreenshot] = useState(false);

  // Count severities within this section
  const criticalCount = section.violations.filter(v => v.severity === 'critical').length;
  const majorCount = section.violations.filter(v => v.severity === 'major').length;

  // Determine header color based on worst severity in this section
  const headerGradient = criticalCount > 0
    ? 'from-red-600 to-rose-600'
    : majorCount > 0
      ? 'from-orange-500 to-amber-500'
      : hasIssues
        ? 'from-amber-500 to-yellow-500'
        : 'from-emerald-500 to-teal-500';

  return (
    <div className={`rounded-2xl overflow-hidden border ${hasIssues ? 'border-slate-200/80' : 'border-emerald-200/50'} transition-all shadow-sm`}>
      {/* Clickable header */}
      <button
        onClick={onToggle}
        className={`w-full flex items-center gap-4 px-6 py-4 text-white transition-all cursor-pointer bg-gradient-to-r ${headerGradient} hover:brightness-110`}
        aria-expanded={expanded}
        aria-label={`${section.name} section - ${count} issue${count !== 1 ? 's' : ''}. Click to ${expanded ? 'collapse' : 'expand'}.`}
      >
        {/* Section icon */}
        <div className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 border border-white/10">
          <MapPin className="w-5 h-5" />
        </div>

        {/* Section name */}
        <div className="flex-1 text-left">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-base font-bold">{section.name}</h3>
            <span className="px-2.5 py-0.5 bg-white/25 backdrop-blur-sm text-white text-sm font-bold rounded-full min-w-[28px] text-center border border-white/10">
              {count}
            </span>
            {!hasIssues && (
              <span className="px-2 py-0.5 bg-white/20 text-[10px] font-semibold rounded-full">
                No Issues
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1">
            {criticalCount > 0 && (
              <span className="text-white/80 text-[11px] flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {criticalCount} critical
              </span>
            )}
            {majorCount > 0 && (
              <span className="text-white/80 text-[11px] flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> {majorCount} major
              </span>
            )}
            {!hasIssues && (
              <span className="text-white/75 text-xs">This section passed all checks</span>
            )}
          </div>
        </div>

        {/* Screenshot preview thumbnail */}
        {section.screenshot && (
          <div className="hidden md:block flex-shrink-0 w-20 h-12 rounded-lg overflow-hidden border-2 border-white/30 bg-white/10">
            <img
              src={`data:image/jpeg;base64,${section.screenshot}`}
              alt=""
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        )}

        {/* Chevron */}
        <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center flex-shrink-0 border border-white/10">
          {expanded ? (
            <ChevronUp className="w-5 h-5" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </div>
      </button>

      {/* Expanded content */}
      {expanded && (
        <div className="bg-white transition-all">
          {/* Section screenshot */}
          {section.screenshot && (
            <div className="px-4 pt-4 pb-2">
              <button
                onClick={() => setShowSectionScreenshot(!showSectionScreenshot)}
                className="w-full flex items-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200/80 text-xs font-medium text-slate-600 transition-all cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-indigo-500" />
                <span>{showSectionScreenshot ? 'Hide' : 'Show'} Section Screenshot</span>
                <span className="text-slate-400 ml-auto">See where this section is on the page</span>
                {showSectionScreenshot ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {showSectionScreenshot && (
                <div className="mt-3 rounded-xl overflow-hidden border-2 border-indigo-200 bg-slate-50 animate-fade-in">
                  <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Layout className="w-4 h-4" />
                      <span className="text-xs font-semibold">{section.name}</span>
                    </div>
                    <span className="text-[10px] text-indigo-200">
                      {count} issue{count !== 1 ? 's' : ''} in this section
                    </span>
                  </div>
                  <img
                    src={`data:image/jpeg;base64,${section.screenshot}`}
                    alt={`Screenshot of ${section.name} section`}
                    className="w-full h-auto max-h-96 object-contain"
                    loading="lazy"
                  />
                </div>
              )}
            </div>
          )}

          {hasIssues ? (
            <div className="p-4 space-y-3">
              {/* Quick summary */}
              <div className="flex items-center gap-4 px-4 py-3 bg-white rounded-xl border border-slate-200/80 text-xs text-slate-500 shadow-sm">
                <span>
                  <strong className="text-slate-700">{count}</strong> issue{count !== 1 ? 's' : ''} in <strong className="text-slate-700">{section.name}</strong>
                </span>
                <span className="w-px h-3 bg-slate-200" />
                <span>
                  <strong className="text-slate-700">
                    {section.violations.filter(v => v.confidence === 'confirmed').length}
                  </strong> confirmed
                </span>
                {criticalCount > 0 && (
                  <>
                    <span className="w-px h-3 bg-slate-200" />
                    <span className="text-red-500 font-semibold">
                      {criticalCount} critical
                    </span>
                  </>
                )}
              </div>

              {/* Violation cards */}
              {section.violations.map((violation, idx) => (
                <ViolationCard key={violation.id} violation={violation} index={idx} />
              ))}
            </div>
          ) : (
            <div className="px-5 py-8 flex flex-col items-center justify-center gap-2">
              <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-emerald-500" />
              </div>
              <span className="text-sm text-emerald-600 font-medium">No issues found in this section</span>
              <span className="text-xs text-slate-400">This section passed all accessibility checks</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function FilterSelect({ label, value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none cursor-pointer hover:bg-slate-50 transition-colors"
      aria-label={label}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
