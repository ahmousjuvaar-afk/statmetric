import { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from '../lib/router';
import { trackAnalyticsEvent } from '../lib/analytics/clarity';
import { ToolIcon } from './ToolIcon';
import { CALCULATOR_CATALOG, CalculatorCategory, CATEGORY_HUBS } from '../data/calculators';
import { searchCalculators, SEARCH_SUGGESTIONS } from '../lib/search/calculatorSearch';
import { Search, X, ArrowRight, CornerDownLeft } from 'lucide-react';

export function SearchModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | CalculatorCategory>('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const { navigate } = useRouter();
  const listRef = useRef<HTMLDivElement>(null);
  const lastTrackedQueryRef = useRef<string>('');

  const matches = useMemo(
    () => searchCalculators(query, categoryFilter),
    [query, categoryFilter]
  );

  const displayedMatches = useMemo(
    () => (query.trim() ? matches : matches.slice(0, 10)),
    [matches, query]
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, categoryFilter, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (trimmed.length < 3 || trimmed === lastTrackedQueryRef.current) return;

    const timer = window.setTimeout(() => {
      lastTrackedQueryRef.current = trimmed;
      // Only send non-PII aggregate result counts & category — never full sensitive numeric expressions
      trackAnalyticsEvent('calculator_search', {
        result_count: matches.length,
        query_length: trimmed.length,
        category_filter: categoryFilter,
      });
    }, 500);

    return () => window.clearTimeout(timer);
  }, [query, matches.length, categoryFilter, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (displayedMatches.length ? (prev + 1) % displayedMatches.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          displayedMatches.length ? (prev - 1 + displayedMatches.length) % displayedMatches.length : 0
        );
      } else if (e.key === 'Enter' && displayedMatches[activeIndex]) {
        e.preventDefault();
        handleSelect(displayedMatches[activeIndex].item.path, displayedMatches[activeIndex].item.id);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  useEffect(() => {
    const activeEl = listRef.current?.querySelector<HTMLElement>(`[data-search-index="${activeIndex}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  if (!isOpen) return null;

  const handleSelect = (path: string, toolId: string) => {
    trackAnalyticsEvent('calculator_search_result_clicked', {
      calculator_id: toolId,
      had_query: Boolean(query.trim()),
      category_filter: categoryFilter,
    });
    navigate(path);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search quantitative tools and calculators"
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-4 bg-slate-900/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center px-4 border-b border-slate-200">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search all ${CALCULATOR_CATALOG.length} calculators or describe your problem (e.g. 'how spread out is my data')...`}
            className="w-full px-3 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
            aria-label="Search calculators by name, formula, or problem description"
            role="combobox"
            aria-expanded="true"
            aria-controls="statmetric-search-results"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mr-1 px-2 py-1 text-xs font-medium text-slate-500 hover:text-slate-800 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              aria-label="Clear search query"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            aria-label="Close search dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Category Filter Buttons */}
        <div className="flex items-center gap-1 px-3 py-2 bg-slate-50/90 border-b border-slate-100 overflow-x-auto">
          <button
            type="button"
            onClick={() => setCategoryFilter('All')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              categoryFilter === 'All'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
            }`}
          >
            All ({CALCULATOR_CATALOG.length})
          </button>
          {CATEGORY_HUBS.map((hub) => (
            <button
              key={hub.slug}
              type="button"
              onClick={() => setCategoryFilter(hub.category)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                categoryFilter === hub.category
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              {hub.category}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div
          ref={listRef}
          id="statmetric-search-results"
          role="listbox"
          className="max-h-96 overflow-y-auto p-2 divide-y divide-slate-100"
        >
          {displayedMatches.length === 0 ? (
            <div className="py-8 px-4 text-center space-y-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  No calculators matched &ldquo;{query}&rdquo;
                  {categoryFilter !== 'All' ? ` in ${categoryFilter}` : ''}.
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Try another term, switch to All categories, or pick one of these common tasks:
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {SEARCH_SUGGESTIONS.slice(0, 6).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setCategoryFilter('All');
                      setQuery(s);
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            displayedMatches.map(({ item, matchHint }, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  data-search-index={idx}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(item.path, item.id)}
                  className={`w-full text-left p-2.5 rounded-lg transition-colors flex items-center justify-between gap-3 group focus-visible:outline-none ${
                    isSelected ? 'bg-slate-100' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ToolIcon toolId={item.id} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-0.5">
                        <span>{item.category}</span>
                        {matchHint && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-sky-700 font-medium truncate">{matchHint}</span>
                          </>
                        )}
                      </div>
                      <div className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors truncate">
                        {item.name}
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-1">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isSelected ? 'text-blue-600' : 'text-slate-300 group-hover:text-blue-600'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span className="tabular-nums">
              {query.trim()
                ? `${matches.length} result${matches.length === 1 ? '' : 's'}`
                : `Showing top ${displayedMatches.length} of ${matches.length}`}
            </span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[10px]">↑↓</kbd>
              <span>navigate</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[10px] inline-flex items-center">
                <CornerDownLeft className="w-2.5 h-2.5" />
              </kbd>
              <span>open</span>
            </span>
          </div>
          <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[10px]">
            ESC to close
          </kbd>
        </div>
      </div>
    </div>
  );
}
