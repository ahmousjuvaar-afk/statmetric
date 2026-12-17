import { Link } from '../lib/router';
import { SeoHead } from '../components/SeoHead';
import { ToolIcon, CategoryIcon, ToolId } from '../components/ToolIcon';
import { CATEGORY_HUBS, CALCULATOR_CATALOG } from '../data/calculators';
import { ArrowRight, Search } from 'lucide-react';

export function HomePage({ onOpenSearch }: { onOpenSearch: () => void }) {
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
      description: 'Fit OLS linear regression with interactive residual scatter plot, 95% slope CI, and ŷ(x₀) prediction.',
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
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 sm:py-20 text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
            Calculate. Understand. Make Better Decisions.
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight max-w-3xl mx-auto leading-tight">
            Free Calculators for Statistics, Research, Finance, Math &amp; Health
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {CALCULATOR_CATALOG.length} mathematically verified, zero-login calculators with step-by-step derivations, visual plots, CSV exports, and plain-English guidance.
          </p>

          {/* Natural Language Search Trigger */}
          <div className="mt-8 max-w-xl mx-auto">
            <button
              type="button"
              onClick={onOpenSearch}
              className="w-full px-4 py-3 bg-slate-100 hover:bg-slate-200/90 text-slate-500 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between text-sm transition-all text-left"
            >
              <div className="flex items-center gap-2.5">
                <Search className="w-4 h-4 text-slate-400" />
                <span className="text-slate-600">
                  Search all {CALCULATOR_CATALOG.length} calculators (e.g. &lsquo;t-test&rsquo;, &lsquo;loan&rsquo;, &lsquo;odds ratio&rsquo;, &lsquo;bmi&rsquo;)
                </span>
              </div>
              <kbd className="hidden sm:inline-block px-2 py-0.5 text-xs font-mono bg-white border border-slate-300 rounded text-slate-600">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-500">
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

      {/* Browse by All 9 Category Hubs */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Browse by Quantitative Category
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Dedicated hubs across research, descriptive statistics, probability, finance, health, mathematics, converters, and education.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORY_HUBS.map((hub) => (
            <Link
              key={hub.slug}
              to={hub.path}
              className="p-5 bg-white border border-slate-200 rounded-xl hover:border-slate-300 hover:shadow-xs transition-all flex flex-col justify-between group"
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

      {/* Featured Tools */}
      <section className="bg-slate-100/70 border-y border-slate-200 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                Featured &amp; Newly Expanded Tools
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Interactive calculators with visual models, step-by-step arithmetic, and report-ready outputs.
              </p>
            </div>
            <Link
              to="/calculators"
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors inline-flex items-center gap-1"
            >
              <span>View all {CALCULATOR_CATALOG.length} tools</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredTools.map((calc) => (
              <div
                key={calc.title}
                className="bg-white border border-slate-200 rounded-xl p-4.5 hover:border-slate-300 hover:shadow-xs transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <ToolIcon toolId={calc.id} size="sm" />
                    <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                      {calc.category}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                    {calc.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-3 line-clamp-3">
                    {calc.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] text-slate-600 truncate max-w-[125px]">
                    {calc.meta}
                  </span>
                  <Link
                    to={calc.path}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:text-blue-600 transition-colors"
                  >
                    <span>Open</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Task-Based Navigation */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="max-w-2xl mb-8">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Find by Analytical, Financial, or Academic Task
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Skip formula hunting. Choose the problem you need to solve right now:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {taskList.map((item, idx) => (
            <Link
              key={idx}
              to={item.path}
              className="p-4 bg-white border border-slate-200 rounded-xl hover:border-slate-300 hover:shadow-xs transition-all flex flex-col justify-between group"
            >
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                  {item.category}
                </span>
                <p className="text-xs font-medium text-slate-700 group-hover:text-blue-700 transition-colors mb-2">
                  &ldquo;{item.query}&rdquo;
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 truncate">
                  <ToolIcon toolId={item.toolId} size="xs" />
                  <span className="font-semibold text-slate-900 truncate">{item.target}</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Core Product Principles */}
      <section className="bg-slate-900 text-white py-14 sm:py-18">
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
                <p className="text-xs text-slate-400 leading-relaxed">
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
