import { useState, useMemo } from 'react';
import { Search, Filter, X } from 'lucide-react';
import ViolationCard from './ViolationCard';

export default function ViolationList({ violations }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [confidenceFilter, setConfidenceFilter] = useState('all');
  const [engineFilter, setEngineFilter] = useState('all');

  const filteredViolations = useMemo(() => {
    return violations.filter((v) => {
      // Search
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

      // Severity
      if (severityFilter !== 'all' && v.severity !== severityFilter) return false;

      // WCAG Level
      if (levelFilter !== 'all' && v.wcagLevel !== levelFilter) return false;

      // Confidence
      if (confidenceFilter !== 'all' && v.confidence !== confidenceFilter) return false;

      // Engine
      if (engineFilter !== 'all' && !v.detectedBy?.includes(engineFilter)) return false;

      return true;
    });
  }, [violations, searchQuery, severityFilter, levelFilter, confidenceFilter, engineFilter]);

  const hasActiveFilters =
    severityFilter !== 'all' ||
    levelFilter !== 'all' ||
    confidenceFilter !== 'all' ||
    engineFilter !== 'all' ||
    searchQuery !== '';

  const clearFilters = () => {
    setSearchQuery('');
    setSeverityFilter('all');
    setLevelFilter('all');
    setConfidenceFilter('all');
    setEngineFilter('all');
  };

  return (
    <div>
      {/* Filters bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search issues..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none"
              aria-label="Search accessibility issues"
            />
          </div>

          {/* Severity */}
          <FilterSelect
            label="Severity"
            value={severityFilter}
            onChange={setSeverityFilter}
            options={[
              { value: 'all', label: 'All Severities' },
              { value: 'critical', label: 'Critical' },
              { value: 'major', label: 'Major' },
              { value: 'minor', label: 'Minor' },
              { value: 'best_practice', label: 'Best Practice' },
            ]}
          />

          {/* Level */}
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

          {/* Confidence */}
          <FilterSelect
            label="Confidence"
            value={confidenceFilter}
            onChange={setConfidenceFilter}
            options={[
              { value: 'all', label: 'All Confidence' },
              { value: 'confirmed', label: 'Confirmed' },
              { value: 'likely', label: 'Likely' },
              { value: 'needs_review', label: 'Needs Review' },
            ]}
          />

          {/* Engine */}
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

          {/* Clear filters */}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 px-3 py-2 text-xs text-slate-500 hover:text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <X className="w-3 h-3" />
              Clear
            </button>
          )}
        </div>

        {/* Results count */}
        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
          <Filter className="w-3 h-3" />
          Showing {filteredViolations.length} of {violations.length} issues
        </div>
      </div>

      {/* Violation cards */}
      <div className="space-y-3">
        {filteredViolations.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
            <p className="text-slate-500">No issues match your filters.</p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="mt-2 text-sm text-indigo-600 hover:text-indigo-800 cursor-pointer"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          filteredViolations.map((violation, idx) => (
            <ViolationCard key={violation.id} violation={violation} index={idx} />
          ))
        )}
      </div>
    </div>
  );
}

function FilterSelect({ label, value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none cursor-pointer"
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
