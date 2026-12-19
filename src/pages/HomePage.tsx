import { useEffect, useState } from 'react';
import { Link } from '../lib/router';
import { SeoHead } from '../components/SeoHead';
import { ToolIcon, CategoryIcon, ToolId } from '../components/ToolIcon';
import { CATEGORY_HUBS, CALCULATOR_CATALOG, CalculatorCatalogItem } from '../data/calculators';
import { clearRecentTools, getRecentCalculatorItems } from '../lib/storage/recentTools';
import { trackAnalyticsEvent } from '../lib/analytics/clarity';
import { ArrowRight, Search, Clock, Trash2 } from 'lucide-react';

export function HomePage({ onOpenSearch }: { onOpenSearch: () => void }) {
  const [recentTools, setRecentTools] = useState<CalculatorCatalogItem[]>([]);

  useEffect(() => {
    setRecentTools(getRecentCalculatorItems());
  }, []);

  const handleClearRecent = () => {
    clearRecentTools();
    setRecentTools([]);
  };

  const quickAccessLinks = [
    { label: 'P-Value', path: '/calculators/p-value' },
    { label: 'T-Test', path: '/calculators/t-test' },
    { label: 'Standard Deviation', path: '/calculators/standard-deviation' },
    { label: 'Confidence Interval', path: '/calculators/confidence-interval' },
    { label: 'Compound Interest', path: '/calculators/compound-interest-calculator' },
    { label: 'Loan Amortization', path: '/calculators/loan-calculator' },
    { label: 'BMI', path: '/calculators/bmi-calculator' },
    { label: 'GPA', path: '/calculators/gpa' },
  ];

  // Editorially curated tools (explicitly featured rather than fabricated popularity rankings)
  const featuredTools: {
    id: ToolId;
    title: string;
    description: string;
    path: string;
    category: string;
    meta: string;
  }[] = [
    {
      id: 'p-value',
      title: 'P-Value Calculator',
      description: 'Compute exact p-values for Z, Student’s t, Chi-Square, and F distributions with shaded tail rejection areas.',
      path: '/calculators/p-value',
      category: 'Research',
      meta: '4 distributions · APA 7',
    },
    {
      id: 't-test',
      title: 'T-Test (Independent & Paired)',
      description: 'Evaluate two independent groups (Welch/Student) or matched pairs with Cohen’s d, Hedges’ g, and dynamic CIs.',
      path: '/calculators/t-test',
      category: 'Research',
      meta: 'Welch & Paired · CSV export',
    },
    {
      id: 'correlation-regression',
      title: 'Correlation & Regression',
      description: 'Fit OLS linear regression with interactive residual scatter plot, 95% slope CI, and ŷ(x₀) prediction.',
      path: '/calculators/correlation-regression',
      category: 'Statistics',
      meta: 'Pearson r · Residual plot',
    },
    {
      id: 'odds-ratio-calculator',
      title: 'Odds Ratio & Risk Ratio',
      description: 'Analyze 2×2 clinical and cohort tables with Woolf CIs, NNT/NNH, and two-sided Fisher Exact p-values.',
      path: '/calculators/odds-ratio-calculator',
      category: 'Research',
      meta: 'OR & RR · Fisher Exact',
    },
    {
      id: 'cronbach-alpha-calculator',
      title: "Cronbach's Alpha",
      description: 'Evaluate survey internal consistency from CSV item matrices with reverse scoring and item-deleted diagnostics.',
      path: '/calculators/cronbach-alpha-calculator',
      category: 'Research',
      meta: 'CSV upload · Item diagnostics',
    },
    {
      id: 'probability-calculator',
      title: 'Probability & Combinatorics',
      description: 'Solve two-event probability algebra (union, intersection, conditional) and BigInt combinatorics (nCr, nPr, n!).',
      path: '/calculators/probability-calculator',
      category: 'Probability',
      meta: 'Event axioms · BigInt nCr',
    },
    {
      id: 'compound-interest-calculator',
      title: 'Compound Interest',
      description: 'Model investment compounding across daily to continuous intervals with deposits, APY, and inflation adjustment.',
      path: '/calculators/compound-interest-calculator',
      category: 'Finance',
      meta: 'Real return · CSV schedule',
    },
    {
      id: 'loan-calculator',
      title: 'Loan & Amortization',
      description: 'Compute fixed-rate monthly payments, extra principal payoff months saved, and full amortization schedules.',
      path: '/calculators/loan-calculator',
      category: 'Finance',
      meta: '0% APR safe · Extra payments',
    },
    {
      id: 'bmi-calculator',
      title: 'BMI Calculator',
      description: 'Calculate adult Body Mass Index, BMI Prime, and healthy weight spans across WHO Global and Asia-Pacific scales.',
      path: '/calculators/bmi-calculator',
      category: 'Health',
      meta: 'Metric & US · WHO cutoffs',
    },
    {
      id: 'calorie-tdee-calculator',
      title: 'Calorie / TDEE Calculator',
      description: 'Estimate Basal Metabolic Rate and Total Daily Energy Expenditure using Mifflin-St Jeor or Katch-McArdle.',
      path: '/calculators/calorie-tdee-calculator',
      category: 'Health',
      meta: 'BMR · Macros · Activity',
    },
    {
      id: 'normal-distribution',
      title: 'Normal Distribution',
      description: 'Calculate cumulative probabilities, tail intervals, z-scores, and reverse percentiles under any Gaussian curve.',
      path: '/calculators/normal-distribution',
      category: 'Probability',
      meta: 'Bell curve · Percentiles',
    },
    {
      id: 'gpa',
      title: 'GPA & CGPA Calculator',
      description: 'Calculate credit-weighted semester GPA and project cumulative CGPA across 4.0, 5.0, and percentage scales.',
      path: '/calculators/gpa',
      category: 'Education',
      meta: '4.0 & 5.0 scales',
    },
  ];

  const taskList: {
    query: string;
    target: string;
    path: string;
    category: string;
    toolId: ToolId;
  }[] = [
    {
      query: 'I need to calculate compound growth on savings.',
      target: 'Compound Interest Calculator',
      path: '/calculators/compound-interest-calculator',
      category: 'Finance',
      toolId: 'compound-interest-calculator',
    },
    {
      query: 'I need my monthly loan payment and payoff schedule.',
      target: 'Loan & Amortization Calculator',
      path: '/calculators/loan-calculator',
      category: 'Finance',
      toolId: 'loan-calculator',
    },
    {
      query: 'I need to check survey scale internal consistency (α).',
      target: "Cronbach's Alpha Calculator",
      path: '/calculators/cronbach-alpha-calculator',
      category: 'Research',
      toolId: 'cronbach-alpha-calculator',
    },
    {
      query: 'I need Odds Ratio, Relative Risk, or Fisher exact p-value.',
      target: 'Odds Ratio & Risk Ratio',
      path: '/calculators/odds-ratio-calculator',
      category: 'Research',
      toolId: 'odds-ratio-calculator',
    },
    {
      query: 'I need to compare two groups (independent or paired).',
      target: 'T-Test Calculator',
      path: '/calculators/t-test',
      category: 'Research',
      toolId: 't-test',
    },
    {
      query: 'I need to fit a regression line and inspect residuals.',
      target: 'Correlation & Regression',
      path: '/calculators/correlation-regression',
      category: 'Statistics',
      toolId: 'correlation-regression',
    },
    {
      query: 'I need to estimate my daily calorie needs (TDEE / BMR).',
      target: 'Calorie / TDEE Calculator',
      path: '/calculators/calorie-tdee-calculator',
      category: 'Health',
      toolId: 'calorie-tdee-calculator',
    },
    {
      query: 'I need exact combinations (nCr) or event probabilities.',
      target: 'Probability & Combinatorics',
      path: '/calculators/probability-calculator',
      category: 'Probability',
      toolId: 'probability-calculator',
    },
    {
      query: 'I am not sure which statistical test to run.',
      target: 'Statistical Test Selector',
      path: '/calculators/test-selector',
      category: 'Research',
      toolId: 'test-selector',
    },
  ];

  const featuredGuides = [
    {
      title: 'What Is a P-Value (And What It Isn’t)?',
      category: 'Hypothesis Testing',
      readTime: '6 min read',
      path: '/guides/what-is-a-p-value',
    },
    {
      title: 'How to Calculate & Interpret a Confidence Interval',
      category: 'Parameter Estimation',
      readTime: '6 min read',
      path: '/guides/confidence-interval-guide',
    },
    {
      title: 'Understanding Odds Ratios vs. Risk Ratios',
      category: 'Epidemiology',
      readTime: '7 min read',
      path: '/guides/odds-ratio-vs-risk-ratio',
    },
  ];

  const benefits = [
    {
      title: 'Calculate → Understand → Learn → Report',
      desc: 'Never an isolated number. Receive plain-English interpretations, step-by-step arithmetic, CSV exports, and APA 7th edition wording.',
    },
    {
      title: 'Peer-Reviewed Numerical Precision',
      desc: 'Algorithms utilize Lanczos Log-Gamma, Lentz continued fractions, exact Student’s t quantiles, Fisher exact tests, and BigInt combinatorics.',
    },
    {
      title: '100% Client-Side Privacy',
      desc: 'All calculations execute completely inside your browser. Datasets, financial entries, and health measurements never leave your device.',
    },
    {
      title: `${CALCULATOR_CATALOG.length} Quantitative Tools, Zero Login`,
      desc: 'Instant open access across Statistics, Research, Probability, Mathematics, Finance, Health, Education, Converters, and Date/Time.',
    },
  ];

  return (
    <div>
      <SeoHead
        title="StatMetric — Calculate. Understand. Make Better Decisions."
        description="Free, client-side quantitative platform with 29 verified calculators for statistics, research, probability, finance, health, mathematics, and education."
        path="/"
        schemaType="WebSite"
      />

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-18 text-center">
          <p className="text-xs font-medium tracking-wide text-slate-500 mb-3">
            Calculate. Understand. Make Better Decisions.
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold text-slate-900 tracking-tight max-w-3xl mx-auto leading-[1.15]">
            Free Calculators for Statistics, Research, Finance, Math &amp; Health
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            <span className="tabular-nums font-medium text-slate-900">{CALCULATOR_CATALOG.length}</span> mathematically verified, zero-login calculators with step-by-step derivations, visual plots, and report-ready exports.
          </p>

          {/* Smart Search Trigger */}
          <div className="mt-7 max-w-xl mx-auto">
            <button
              type="button"
              onClick={onOpenSearch}
              className="w-full px-4 py-3.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl border border-slate-300/80 flex items-center justify-between text-sm transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              aria-label="Open smart calculator search"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Search className="w-4 h-4 text-slate-500 shrink-0" />
                <span className="text-slate-600 truncate">
                  Search calculators or describe a problem (e.g. &lsquo;spread of data&rsquo;, &lsquo;loan&rsquo;, &lsquo;p-value&rsquo;)
                </span>
              </div>
              <kbd className="hidden sm:inline-block px-2 py-0.5 text-xs font-mono bg-white border border-slate-300 rounded text-slate-600 shrink-0 ml-2">
                ⌘K
              </kbd>
            </button>

            {/* Quick-access links (editorial selection) */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-600">
              <span className="text-slate-400">Quick start:</span>
              {quickAccessLinks.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="hover:text-blue-700 underline decoration-slate-300 underline-offset-4 hover:decoration-blue-600 transition-colors whitespace-nowrap"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span>Calculate</span>
            <span aria-hidden="true">→</span>
            <span>Understand</span>
            <span aria-hidden="true">→</span>
            <span>Verify</span>
            <span aria-hidden="true">→</span>
            <span>Learn</span>
            <span aria-hidden="true">→</span>
            <span>Report</span>
          </div>
        </div>
      </section>

      {/* Recently Used Calculators (Browser-local IDs only, hidden when empty) */}
      {recentTools.length > 0 && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-2">
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Clock className="w-4 h-4 text-slate-500" />
                <span>Recently Used</span>
                <span className="text-xs font-normal text-slate-500">· Stored locally in your browser</span>
              </div>
              <button
                type="button"
                onClick={handleClearRecent}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded px-1.5 py-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear history</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {recentTools.map((tool) => (
                <Link
                  key={tool.id}
                  to={tool.path}
                  className="flex items-center justify-between gap-2.5 p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/70 transition-colors group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ToolIcon toolId={tool.id} size="xs" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 group-hover:text-blue-700 truncate">
                        {tool.name}
                      </div>
                      <div className="text-[11px] text-slate-500">{tool.category}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Browse by All 9 Category Hubs */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Browse by Quantitative Category
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Dedicated subject hubs with formulas, methodology explanations, and curated tool suites.
            </p>
          </div>
          <Link
            to="/calculators"
            className="text-xs font-semibold text-blue-700 hover:text-blue-900 transition-colors inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>All {CALCULATOR_CATALOG.length} tools</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORY_HUBS.map((hub) => (
            <Link
              key={hub.slug}
              to={hub.path}
              onClick={() => trackAnalyticsEvent('category_selected', { category: hub.slug })}
              className="p-5 bg-white border border-slate-200 rounded-xl hover:border-slate-300 transition-colors flex flex-col justify-between group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <CategoryIcon category={hub.category} size="md" />
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                      {hub.category}
                    </h3>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 transition-colors" />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  {hub.shortDesc}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 text-[11px] font-mono text-slate-500 truncate">
                {hub.featuredLabel}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Editorially Featured Calculators */}
      <section className="bg-slate-100/70 border-y border-slate-200 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                Featured Calculators
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Editorially selected tools featuring interactive charts, worked examples, and report-ready outputs.
              </p>
            </div>
            <Link
              to="/calculators"
              className="text-xs font-semibold text-blue-700 hover:text-blue-900 transition-colors inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>View full directory</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredTools.map((calc) => (
              <Link
                key={calc.title}
                to={calc.path}
                className="bg-white border border-slate-200 rounded-xl p-4.5 hover:border-slate-300 transition-colors flex flex-col justify-between group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <ToolIcon toolId={calc.id} size="sm" />
                    <span className="text-[11px] text-slate-500">
                      {calc.category}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors mb-1.5">
                    {calc.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-3 line-clamp-3">
                    {calc.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 truncate max-w-[140px]">
                    {calc.meta}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                    <span>Open</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Task-Based Navigation & Featured Educational Guides */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-14 sm:py-18 space-y-14">
        <div>
          <div className="max-w-2xl mb-8">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Find by Analytical, Financial, or Academic Task
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Skip formula hunting. Start directly from the question you need to answer:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {taskList.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="p-4 bg-white border border-slate-200 rounded-xl hover:border-slate-300 transition-colors flex flex-col justify-between group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <div>
                  <span className="text-[11px] text-slate-500 block mb-1">
                    {item.category}
                  </span>
                  <p className="text-xs font-medium text-slate-700 group-hover:text-blue-700 transition-colors mb-2.5">
                    &ldquo;{item.query}&rdquo;
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs gap-2">
                  <div className="flex items-center gap-2 truncate">
                    <ToolIcon toolId={item.toolId} size="xs" />
                    <span className="font-semibold text-slate-900 truncate">{item.target}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Educational Guides Strip */}
        <div className="pt-10 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                Statistical &amp; Quantitative Guides
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Clear derivations, worked examples, assumptions, and common traps to avoid.
              </p>
            </div>
            <Link
              to="/guides"
              className="text-xs font-semibold text-blue-700 hover:text-blue-900 transition-colors inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Browse all 6 guides</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {featuredGuides.map((guide) => (
              <Link
                key={guide.path}
                to={guide.path}
                className="p-4 bg-white border border-slate-200 rounded-xl hover:border-slate-300 transition-colors flex flex-col justify-between group"
              >
                <div>
                  <div className="text-[11px] text-slate-500 mb-1.5 flex items-center gap-1.5">
                    <span>{guide.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{guide.readTime}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors leading-snug">
                    {guide.title}
                  </h3>
                </div>
                <span className="mt-3 pt-2 border-t border-slate-100 text-xs font-semibold text-slate-900 group-hover:text-blue-700 inline-flex items-center gap-1">
                  <span>Read guide</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Core Product Principles */}
      <section className="bg-slate-900 text-white py-14 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl font-bold text-slate-100 tracking-tight">
              Calculate. Understand. Make Better Decisions.
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Engineered for verifiable mathematical precision rather than black-box guesswork.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((b) => (
              <div key={b.title} className="p-4 bg-slate-800/80 rounded-xl border border-slate-700/60">
                <h3 className="font-bold text-sm text-slate-100 mb-2">
                  {b.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {b.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
