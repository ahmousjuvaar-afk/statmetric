import { useState, useMemo } from 'react';
import { Link, useRouter } from '../lib/router';
import { trackAnalyticsEvent } from '../lib/analytics/clarity';
import { SeoHead } from '../components/SeoHead';
import { ToolIcon, CategoryIcon } from '../components/ToolIcon';
import { FaqAccordion } from '../components/FaqAccordion';
import {
  CALCULATOR_CATALOG,
  CATEGORY_HUBS,
  CalculatorCategory,
  getCategoryHubByName,
  getCategoryHubBySlug,
} from '../data/calculators';
import { GUIDE_CATALOG } from './GuidesPage';
import { searchCalculators } from '../lib/search/calculatorSearch';
import { Search, ArrowRight, BookOpen } from 'lucide-react';

export type MainCategory = 'All' | CalculatorCategory;

const DIRECTORY_FAQS = [
  {
    question: 'Are all 29 calculators on StatMetric completely free with no account required?',
    answer:
      'Yes. Every calculator across Statistics, Research, Probability, Mathematics, Finance, Health, Education, Converters, and Date & Time runs directly in your browser without registration, subscriptions, or usage caps.',
  },
  {
    question: 'How does StatMetric protect sensitive data entered into calculators?',
    answer:
      'All numerical computations execute 100% client-side in JavaScript within your browser tab. Datasets, survey matrices, loan figures, and personal measurements are never transmitted to remote calculation servers.',
  },
];

export function DirectoryPage({ categorySlug }: { categorySlug?: string }) {
  const { currentPath, navigate } = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const activeCategory: MainCategory = useMemo(() => {
    if (categorySlug) {
      const hub = getCategoryHubBySlug(categorySlug);
      if (hub) return hub.category;
    }
    const [pathname, queryStr] = currentPath.split('?');
    if (pathname.startsWith('/calculators/')) {
      const slug = pathname.replace('/calculators/', '').split('/')[0];
      const hub = getCategoryHubBySlug(slug);
      if (hub) return hub.category;
    }
    if (queryStr) {
      const params = new URLSearchParams(queryStr);
      const catParam = params.get('cat');
      const matched = CATEGORY_HUBS.find((h) => h.category === catParam);
      if (matched) return matched.category;
    }
    return 'All';
  }, [categorySlug, currentPath]);

  const activeHub = activeCategory === 'All' ? undefined : getCategoryHubByName(activeCategory);

  const filteredMatches = useMemo(
    () => searchCalculators(searchQuery, activeCategory),
    [searchQuery, activeCategory]
  );

  const relatedGuides = useMemo(() => {
    if (activeCategory === 'All') return GUIDE_CATALOG.slice(0, 3);
    return GUIDE_CATALOG.filter((g) => g.hubCategory === activeCategory);
  }, [activeCategory]);

  const seoTitle = activeHub
    ? activeHub.seoTitle
    : 'Calculators Directory — All 29 Quantitative, Finance, Health & Research Tools';
  const seoDesc = activeHub
    ? activeHub.seoDescription
    : 'Complete directory of 29 free client-side calculators across Research, Statistics, Probability, Mathematics, Finance, Health, Education, Converters, and Date & Time.';
  const canonicalPath = activeHub ? activeHub.path : '/calculators';
  const pageFaqs = activeHub ? activeHub.faqs : DIRECTORY_FAQS;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <SeoHead
        title={seoTitle}
        description={seoDesc}
        path={canonicalPath}
        schemaType="CollectionPage"
        breadcrumbs={
          activeHub
            ? [
                { name: 'Home', path: '/' },
                { name: 'Calculators', path: '/calculators' },
                { name: activeHub.category, path: activeHub.path },
              ]
            : [
                { name: 'Home', path: '/' },
                { name: 'Calculators', path: '/calculators' },
              ]
        }
        faqItems={pageFaqs}
      />

      {activeHub && (
        <nav aria-label="Breadcrumbs" className="mb-4 text-xs text-slate-500 flex items-center gap-1.5">
          <Link to="/" className="hover:text-slate-900 transition-colors">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/calculators" className="hover:text-slate-900 transition-colors">Calculators</Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 font-medium">{activeHub.category}</span>
        </nav>
      )}

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start gap-3.5">
          {activeHub && <CategoryIcon category={activeHub.category} size="lg" />}
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
              {activeHub ? activeHub.h1 : 'Calculators Directory'}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
              {activeHub
                ? activeHub.intro
                : `Explore all ${CALCULATOR_CATALOG.length} peer-reviewed quantitative calculators organized across Research, Statistics, Probability, Mathematics, Finance, Health, Education, Converters, and Date & Time.`}
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Smart Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-8 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter tools by name, formula, or problem (e.g. 'spread of data', 'odds ratio', 'mortgage', 'bmi')..."
            aria-label="Filter calculators"
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        {/* Category Hub Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                trackAnalyticsEvent('category_selected', { category: 'all' });
                navigate('/calculators');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                activeCategory === 'All'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
              }`}
            >
              <CategoryIcon category="All" size="sm" showBackground={false} />
              <span>All ({CALCULATOR_CATALOG.length})</span>
            </button>

            {CATEGORY_HUBS.map((hub) => (
              <button
                key={hub.slug}
                type="button"
                onClick={() => {
                  trackAnalyticsEvent('category_selected', { category: hub.slug });
                  navigate(hub.path);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  activeCategory === hub.category
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                <CategoryIcon category={hub.category} size="sm" showBackground={false} />
                <span>{hub.category}</span>
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-500 font-medium tabular-nums">
            Showing {filteredMatches.length} tool{filteredMatches.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {/* Tools List */}
      <div className="space-y-4 mb-10">
        {filteredMatches.length === 0 ? (
          <div className="p-8 bg-white border border-slate-200 rounded-xl text-center">
            <p className="text-sm font-semibold text-slate-800 mb-1">No matching calculators</p>
            <p className="text-xs text-slate-500 mb-4">
              Try clearing your filter or browsing all {CALCULATOR_CATALOG.length} tools across StatMetric.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                navigate('/calculators');
              }}
              className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-colors"
            >
              Show All Calculators
            </button>
          </div>
        ) : (
          filteredMatches.map(({ item: tool, matchHint }) => (
            <div
              key={tool.id}
              className="bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-colors flex flex-col justify-between"
            >
              <div className="flex items-start gap-3 mb-2">
                <ToolIcon toolId={tool.id} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mb-0.5">
                    <span className="font-semibold text-slate-700">{tool.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{tool.subCategory}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-600">{tool.formula}</span>
                    {matchHint && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-sky-700 font-medium">{matchHint}</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-base font-bold text-slate-900">
                    <Link to={tool.path} className="hover:text-blue-700 transition-colors">
                      {tool.name}
                    </Link>
                  </h2>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 mb-3 leading-relaxed pl-0 sm:pl-12">
                {tool.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-slate-50/80 p-2.5 rounded-lg border border-slate-100 mb-3 ml-0 sm:ml-12">
                <div>
                  <strong className="text-slate-700 font-semibold">Inputs: </strong>
                  <span className="text-slate-600">{tool.inputs}</span>
                </div>
                <div>
                  <strong className="text-slate-700 font-semibold">Outputs: </strong>
                  <span className="text-slate-600">{tool.outputs}</span>
                </div>
              </div>

              <div className="flex items-center justify-end">
                <Link
                  to={tool.path}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-blue-700 transition-colors"
                >
                  <span>Open {tool.name}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Topical Authority Guides Strip inside Category Hubs */}
      {relatedGuides.length > 0 && (
        <section className="mb-10 p-5 bg-slate-50 border border-slate-200 rounded-xl">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-sm font-bold text-slate-900 inline-flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-slate-500" />
              <span>
                {activeHub ? `${activeHub.category} Reference Guides` : 'Featured Educational Guides'}
              </span>
            </h2>
            <Link to="/guides" className="text-xs font-semibold text-blue-700 hover:text-blue-900">
              All guides →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {relatedGuides.map((g) => (
              <Link
                key={g.slug}
                to={g.path}
                className="p-3 bg-white border border-slate-200/80 rounded-lg hover:border-slate-300 transition-colors group"
              >
                <div className="text-[11px] text-slate-500 mb-0.5">
                  {g.category} · {g.readTime}
                </div>
                <div className="text-xs font-semibold text-slate-900 group-hover:text-blue-700 leading-snug">
                  {g.title}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <FaqAccordion
        items={pageFaqs}
        title={activeHub ? `${activeHub.category} Category FAQs` : 'Directory Frequently Asked Questions'}
      />
    </div>
  );
}
