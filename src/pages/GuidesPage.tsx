import { Link, useRouter } from '../lib/router';
import { SeoHead } from '../components/SeoHead';
import { ArrowRight, ArrowLeft } from 'lucide-react';

export interface GuideMeta {
  slug: string;
  path: string;
  category: string;
  readTime: string;
  title: string;
  summary: string;
  relatedToolLabel: string;
  relatedToolPath: string;
  hubCategory?: 'Research' | 'Statistics' | 'Probability';
}

export const GUIDE_CATALOG: GuideMeta[] = [
  {
    slug: 'what-is-a-p-value',
    path: '/guides/what-is-a-p-value',
    category: 'Hypothesis Testing',
    readTime: '6 min read',
    title: 'What Is a P-Value (And What It Isn’t)?',
    summary:
      'Formal definition, worked t-test example, the three cardinal misconceptions, assumptions, and APA 7th edition reporting conventions.',
    relatedToolLabel: 'P-Value Calculator',
    relatedToolPath: '/calculators/p-value',
    hubCategory: 'Research',
  },
  {
    slug: 'confidence-interval-guide',
    path: '/guides/confidence-interval-guide',
    category: 'Parameter Estimation',
    readTime: '6 min read',
    title: 'How to Calculate & Interpret a Confidence Interval',
    summary:
      'Step-by-step exact Student’s t vs. Z intervals, a worked numeric example, frequentist interpretation, and relationship to hypothesis tests.',
    relatedToolLabel: 'Confidence Interval Calculator',
    relatedToolPath: '/calculators/confidence-interval',
    hubCategory: 'Research',
  },
  {
    slug: 'sample-size-guide',
    path: '/guides/sample-size-guide',
    category: 'Study Design & Power',
    readTime: '7 min read',
    title: 'How to Determine Sample Size & Statistical Power',
    summary:
      'Balance Type I error (α), statistical power (1 − β), effect size (Cohen’s d), and survey margin of error with worked planning formulas.',
    relatedToolLabel: 'Sample Size & Power Calculator',
    relatedToolPath: '/calculators/sample-size',
    hubCategory: 'Research',
  },
  {
    slug: 'odds-ratio-vs-risk-ratio',
    path: '/guides/odds-ratio-vs-risk-ratio',
    category: 'Epidemiology & 2×2 Tables',
    readTime: '7 min read',
    title: 'Understanding Odds Ratios vs. Risk Ratios',
    summary:
      'Exact algebraic difference between odds and probability, a worked 2×2 clinical cohort example, the rare-disease assumption, and Fisher’s Exact test.',
    relatedToolLabel: 'Odds Ratio & Risk Ratio Calculator',
    relatedToolPath: '/calculators/odds-ratio-calculator',
    hubCategory: 'Research',
  },
  {
    slug: 'sample-vs-population',
    path: '/guides/sample-vs-population',
    category: 'Descriptive Statistics',
    readTime: '5 min read',
    title: 'Sample vs. Population Standard Deviation: Why Bessel’s Correction Matters',
    summary:
      'Conceptual and numerical walkthrough showing why dividing sample squared deviations by n − 1 removes downward variance bias.',
    relatedToolLabel: 'Standard Deviation Calculator',
    relatedToolPath: '/calculators/standard-deviation',
    hubCategory: 'Statistics',
  },
  {
    slug: 'normal-distribution-guide',
    path: '/guides/normal-distribution-guide',
    category: 'Probability & Distributions',
    readTime: '7 min read',
    title: 'Understanding the Gaussian Normal Distribution & The Empirical Rule',
    summary:
      'How bell-curve standardization works, the 68–95–99.7 empirical rule, worked z-score conversion, and when normality assumptions fail.',
    relatedToolLabel: 'Normal Distribution Calculator',
    relatedToolPath: '/calculators/normal-distribution',
    hubCategory: 'Probability',
  },
];

export function GuidesPage() {
  const { currentPath } = useRouter();
  const pathName = currentPath.split('?')[0];

  if (pathName === '/guides/what-is-a-p-value') return <PValueGuide />;
  if (pathName === '/guides/sample-vs-population') return <StandardDevGuide />;
  if (pathName === '/guides/normal-distribution-guide') return <NormalDistGuide />;
  if (pathName === '/guides/confidence-interval-guide') return <ConfidenceIntervalGuide />;
  if (pathName === '/guides/sample-size-guide') return <SampleSizeGuide />;
  if (pathName === '/guides/odds-ratio-vs-risk-ratio') return <OddsRatioGuide />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <SeoHead
        title="Statistical & Quantitative Research Guides"
        description="Clear, mathematically rigorous guides explaining p-values, confidence intervals, sample size & power, odds ratios vs. risk ratios, Bessel's correction, and normal distributions."
        path="/guides"
        schemaType="CollectionPage"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Guides', path: '/guides' },
        ]}
      />

      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
          Statistical &amp; Quantitative Research Guides
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
          Rigorous educational references with formulas, worked numerical examples, statistical assumptions, and direct links to matching client-side calculators.
        </p>
      </div>

      <div className="space-y-4">
        {GUIDE_CATALOG.map((guide) => (
          <article
            key={guide.slug}
            className="p-6 bg-white border border-slate-200 rounded-xl hover:border-slate-300 transition-colors"
          >
            <div className="text-xs text-slate-500 mb-1.5 flex items-center gap-2">
              <span>{guide.category}</span>
              <span aria-hidden="true">·</span>
              <span>{guide.readTime}</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              <Link to={guide.path} className="hover:text-blue-700 transition-colors">
                {guide.title}
              </Link>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
              {guide.summary}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
              <Link
                to={guide.relatedToolPath}
                className="text-xs text-slate-600 hover:text-slate-900 transition-colors"
              >
                Calculator: {guide.relatedToolLabel} →
              </Link>
              <Link
                to={guide.path}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
              >
                <span>Read Guide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function GuideShell({
  title,
  seoTitle,
  seoDescription,
  path,
  breadcrumbLabel,
  metaLine,
  ctaTitle,
  ctaDesc,
  ctaPath,
  relatedGuides,
  children,
}: {
  title: string;
  seoTitle: string;
  seoDescription: string;
  path: string;
  breadcrumbLabel: string;
  metaLine: string;
  ctaTitle: string;
  ctaDesc: string;
  ctaPath: string;
  relatedGuides: { label: string; path: string }[];
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        path={path}
        schemaType="Article"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Guides', path: '/guides' },
          { name: breadcrumbLabel, path },
        ]}
      />

      <Link
        to="/guides"
        className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to all guides</span>
      </Link>

      <article className="space-y-5 text-sm leading-relaxed text-slate-700">
        <header className="pb-4 border-b border-slate-200">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
            {title}
          </h1>
          <div className="text-xs text-slate-500">{metaLine}</div>
        </header>

        {children}

        <div className="mt-8 p-5 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-slate-900 text-sm">{ctaTitle}</div>
            <div className="text-xs text-slate-600 mt-0.5">{ctaDesc}</div>
          </div>
          <Link
            to={ctaPath}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0"
          >
            <span>Open Calculator</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <section className="pt-6 border-t border-slate-200">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Related Guides</h2>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
            {relatedGuides.map((g) => (
              <Link
                key={g.path}
                to={g.path}
                className="text-blue-700 hover:text-blue-900 underline decoration-blue-200 underline-offset-4"
              >
                {g.label}
              </Link>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}

function PValueGuide() {
  return (
    <GuideShell
      title="What Is a P-Value (And What It Isn’t)?"
      seoTitle="What Is a P-Value (And What It Isn’t)? — Complete Guide"
      seoDescription="A clear, mathematically sound guide explaining what p-values mean in hypothesis testing, worked t-test example, common fallacies, and APA reporting rules."
      path="/guides/what-is-a-p-value"
      breadcrumbLabel="What Is a P-Value?"
      metaLine="Hypothesis Testing · 6 min read · StatMetric Reference Editorial"
      ctaTitle="Compute Your Exact P-Value"
      ctaDesc="Supports Z, Student’s t, Chi-Square, and F distributions with tail shading and APA 7 output."
      ctaPath="/calculators/p-value"
      relatedGuides={[
        { label: 'Confidence Intervals Guide', path: '/guides/confidence-interval-guide' },
        { label: 'Sample Size & Power Guide', path: '/guides/sample-size-guide' },
      ]}
    >
      <p>
        The p-value is one of the most widely used—and most frequently misinterpreted—metrics in empirical research, clinical evaluation, and quantitative analysis.
      </p>

      <h2 className="text-lg font-bold text-slate-900 pt-2">Formal Definition</h2>
      <p>
        A <strong>p-value</strong> is the probability of observing a test statistic at least as extreme as the value obtained in your sample, <em>assuming that the null hypothesis (H₀) and all model assumptions hold true</em>.
      </p>
      <div className="p-4 bg-slate-100 rounded-lg font-mono text-xs text-slate-900">
        p = P(T as extreme or more extreme than t_obs | H₀ is true)
      </div>

      <h2 className="text-lg font-bold text-slate-900 pt-2">Worked Example</h2>
      <p>
        Suppose a two-tailed one-sample Student’s <em>t</em>-test with <span className="font-mono">df = 24</span> yields <span className="font-mono">t = 2.064</span>. The combined area in both outer tails (<span className="font-mono">|T| ≥ 2.064</span>) equals <span className="font-mono">p = 0.050</span>. If <span className="font-mono">t = 2.797</span> with the same degrees of freedom, the two-tailed p-value drops to <span className="font-mono">p = 0.010</span>—indicating the result would be rare under the null model.
      </p>

      <h2 className="text-lg font-bold text-slate-900 pt-2">Three Cardinal Misconceptions</h2>
      <ul className="space-y-2.5 list-disc list-inside">
        <li>
          <strong>&ldquo;The p-value is the probability that H₀ is true.&rdquo;</strong> In frequentist inference, H₀ is not assigned a probability; the p-value is computed assuming H₀ is true, not P(H₀ | data).
        </li>
        <li>
          <strong>&ldquo;p &gt; 0.05 proves there is no effect.&rdquo;</strong> Non-significance can stem from small sample sizes or high measurement noise rather than a true zero difference.
        </li>
        <li>
          <strong>&ldquo;Smaller p means a larger practical effect.&rdquo;</strong> In very large samples, tiny differences can yield p &lt; 0.001. Always pair p-values with effect sizes (Cohen’s <em>d</em>, η², Odds Ratio) and confidence intervals.
        </li>
      </ul>

      <h2 className="text-lg font-bold text-slate-900 pt-2">Assumptions &amp; Limitations</h2>
      <p>
        A p-value is valid only when sampling is unbiased, observations meet independence assumptions, and hypotheses were not selected after viewing the data (<em>p-hacking</em>). Report exact p-values (e.g., <span className="font-mono">p = .034</span>) rather than only <span className="font-mono">p &lt; .05</span>, following APA 7th edition standards.
      </p>
    </GuideShell>
  );
}

function ConfidenceIntervalGuide() {
  return (
    <GuideShell
      title="How to Calculate & Interpret a Confidence Interval"
      seoTitle="How to Calculate & Interpret a Confidence Interval — Guide"
      seoDescription="Step-by-step guide to calculating exact Student's t and Z confidence intervals with worked examples, assumptions, and proper frequentist interpretation."
      path="/guides/confidence-interval-guide"
      breadcrumbLabel="Confidence Intervals"
      metaLine="Parameter Estimation · 6 min read · StatMetric Reference Editorial"
      ctaTitle="Calculate Exact Confidence Intervals"
      ctaDesc="Supports 80%–99% exact Student’s t or Z intervals for means and proportions."
      ctaPath="/calculators/confidence-interval"
      relatedGuides={[
        { label: 'What Is a P-Value?', path: '/guides/what-is-a-p-value' },
        { label: 'Sample Size & Power Guide', path: '/guides/sample-size-guide' },
      ]}
    >
      <p>
        A point estimate (such as a sample mean <span className="font-mono">x̄ = 74.2</span>) tells you your best single guess for a population parameter, but conveys nothing about sampling uncertainty. A <strong>confidence interval (CI)</strong> pairs that estimate with a Margin of Error that reflects precision.
      </p>

      <h2 className="text-lg font-bold text-slate-900 pt-2">Core Formula (Unknown Population SD)</h2>
      <div className="p-4 bg-slate-100 rounded-lg font-mono text-xs text-slate-900">
        CI = x̄ ± t*(α/2, df = n − 1) × (s / √n)
      </div>
      <p>
        When the population standard deviation σ is unknown (the standard case in real studies), use Student’s <em>t</em> critical value <span className="font-mono">t*</span> rather than <span className="font-mono">z* = 1.96</span>, especially when <span className="font-mono">n &lt; 30</span>.
      </p>

      <h2 className="text-lg font-bold text-slate-900 pt-2">Worked Example</h2>
      <p>
        Suppose a sample of <span className="font-mono">n = 16</span> battery packs shows a mean runtime of <span className="font-mono">x̄ = 12.0 hours</span> with sample SD <span className="font-mono">s = 1.6 hours</span>.
      </p>
      <ul className="space-y-1.5 list-disc list-inside font-mono text-xs text-slate-800">
        <li>Standard Error (SE) = 1.6 / √16 = 0.40 hours</li>
        <li>Degrees of freedom (df) = 16 − 1 = 15</li>
        <li>95% two-tailed t* critical value (df = 15) = 2.1314</li>
        <li>Margin of Error (ME) = 2.1314 × 0.40 = 0.85 hours</li>
        <li>95% CI = [11.15, 12.85] hours</li>
      </ul>

      <h2 className="text-lg font-bold text-slate-900 pt-2">Correct Interpretation &amp; Common Mistakes</h2>
      <p>
        A 95% confidence level describes the <em>long-run procedure</em>: if you repeated random sampling and constructed intervals the same way many times, approximately 95% of those intervals would contain the true population mean μ. It does <strong>not</strong> mean there is a 95% chance the true μ sits inside one specific already-computed interval, nor does it mean 95% of individual observations fall within [11.15, 12.85].
      </p>
    </GuideShell>
  );
}

function SampleSizeGuide() {
  return (
    <GuideShell
      title="How to Determine Sample Size & Statistical Power"
      seoTitle="How to Determine Sample Size & Statistical Power — Guide"
      seoDescription="Plan reliable studies and surveys: balance significance level (alpha), statistical power (1 - beta), effect size (Cohen's d), and finite population correction."
      path="/guides/sample-size-guide"
      breadcrumbLabel="Sample Size & Power"
      metaLine="Study Design & Power · 7 min read · StatMetric Reference Editorial"
      ctaTitle="Run Sample Size & Power Planning"
      ctaDesc="Calculate per-group experimental N and survey sample sizes with finite population correction."
      ctaPath="/calculators/sample-size"
      relatedGuides={[
        { label: 'Confidence Intervals Guide', path: '/guides/confidence-interval-guide' },
        { label: 'What Is a P-Value?', path: '/guides/what-is-a-p-value' },
      ]}
    >
      <p>
        Collecting too few observations leaves a study underpowered—likely to miss a genuine effect. Collecting far more than needed wastes budget, time, and participant burden. <em>A priori</em> power analysis determines the minimum defensible sample size before data collection begins.
      </p>

      <h2 className="text-lg font-bold text-slate-900 pt-2">Two-Sample Experiment Formula</h2>
      <div className="p-4 bg-slate-100 rounded-lg font-mono text-xs text-slate-900">
        n_per_group ≈ 2 × (z_(1−α/2) + z_(1−β))² / d²
      </div>
      <p>
        For the widely used two-tailed threshold <span className="font-mono">α = 0.05</span> (<span className="font-mono">z = 1.96</span>) and <span className="font-mono">80%</span> power (<span className="font-mono">β = 0.20, z = 0.8416</span>), detecting a medium standardized difference (<span className="font-mono">Cohen’s d = 0.50</span>) requires roughly <span className="font-mono">n ≈ 2 × (2.8016)² / 0.25 ≈ 63–64</span> participants per group (128 total).
      </p>

      <h2 className="text-lg font-bold text-slate-900 pt-2">Survey Margin of Error Formula</h2>
      <div className="p-4 bg-slate-100 rounded-lg font-mono text-xs text-slate-900">
        n = z² × p(1 − p) / E²
      </div>
      <p>
        Using the most conservative proportion <span className="font-mono">p = 0.50</span>, 95% confidence (<span className="font-mono">z = 1.96</span>), and a ±5% margin of error (<span className="font-mono">E = 0.05</span>) yields <span className="font-mono">n = 384.16 → 385</span> respondents for a large population. When sampling from a small known population <span className="font-mono">N</span>, apply the finite population correction <span className="font-mono">n_adj = n / (1 + (n − 1)/N)</span>.
      </p>

      <h2 className="text-lg font-bold text-slate-900 pt-2">Common Mistakes</h2>
      <ul className="space-y-2 list-disc list-inside">
        <li><strong>Ignoring expected attrition:</strong> Divide your target N by <span className="font-mono">(1 − dropout rate)</span> if dropouts are anticipated.</li>
        <li><strong>Guessing an unrealistically huge effect size:</strong> Choosing an inflated Cohen’s <em>d</em> artificially shrinks required N and produces inconclusive results.</li>
        <li><strong>Confusing precision with bias:</strong> A huge sample reduces random margin of error, but cannot fix non-response or selection bias.</li>
      </ul>
    </GuideShell>
  );
}

function OddsRatioGuide() {
  return (
    <GuideShell
      title="Understanding Odds Ratios vs. Risk Ratios"
      seoTitle="Odds Ratio vs. Risk Ratio Explained (With Worked 2×2 Example)"
      seoDescription="Clear breakdown of Odds Ratio (OR) vs. Relative Risk (RR), Woolf confidence intervals, the rare-disease assumption, and Fisher's Exact test."
      path="/guides/odds-ratio-vs-risk-ratio"
      breadcrumbLabel="Odds Ratio vs. Risk Ratio"
      metaLine="Epidemiology & 2×2 Tables · 7 min read · StatMetric Reference Editorial"
      ctaTitle="Analyze Your 2×2 Contingency Table"
      ctaDesc="Computes OR, RR, Woolf CIs, Risk Difference, NNT/NNH, Pearson χ², and Fisher’s Exact p."
      ctaPath="/calculators/odds-ratio-calculator"
      relatedGuides={[
        { label: 'What Is a P-Value?', path: '/guides/what-is-a-p-value' },
        { label: 'Sample Size & Power Guide', path: '/guides/sample-size-guide' },
      ]}
    >
      <p>
        In 2×2 cohort studies and clinical trials, researchers compare event frequencies between an exposed (or treated) group and an unexposed control group. Two ratios dominate reporting—<strong>Risk Ratio (RR)</strong> and <strong>Odds Ratio (OR)</strong>—and confusing them leads to exaggerated interpretations when outcomes are common.
      </p>

      <h2 className="text-lg font-bold text-slate-900 pt-2">Core Formulas</h2>
      <div className="p-4 bg-slate-100 rounded-lg font-mono text-xs text-slate-900 space-y-1">
        <div>RR = [a / (a + b)] ÷ [c / (c + d)]</div>
        <div>OR = (a / b) ÷ (c / d) = (a × d) / (b × c)</div>
      </div>

      <h2 className="text-lg font-bold text-slate-900 pt-2">Worked 2×2 Example</h2>
      <p>
        Consider 100 exposed subjects (<span className="font-mono">a = 34</span> events, <span className="font-mono">b = 66</span> non-events) and 100 unexposed controls (<span className="font-mono">c = 14</span> events, <span className="font-mono">d = 86</span> non-events):
      </p>
      <ul className="space-y-1.5 list-disc list-inside font-mono text-xs text-slate-800">
        <li>Risk (Exposed) = 34 / 100 = 0.34 (34%)</li>
        <li>Risk (Control) = 14 / 100 = 0.14 (14%)</li>
        <li>Risk Ratio (RR) = 0.34 / 0.14 = 2.43</li>
        <li>Odds Ratio (OR) = (34 × 86) / (66 × 14) = 3.16</li>
      </ul>
      <p>
        Notice that <strong>OR (3.16) is noticeably larger than RR (2.43)</strong> because the event is common (14%–34%). Describing OR = 3.16 as &ldquo;3.16 times the risk&rdquo; would overstate the true relative risk.
      </p>

      <h2 className="text-lg font-bold text-slate-900 pt-2">When to Use Which Metric</h2>
      <ul className="space-y-2 list-disc list-inside">
        <li><strong>Rare outcomes (&lt;10%):</strong> OR closely approximates RR (the rare-disease assumption).</li>
        <li><strong>Case-control studies:</strong> True incidence cannot be estimated, so report <strong>OR</strong> rather than RR.</li>
        <li><strong>Zero or sparse cells (&lt;5 expected):</strong> Apply Haldane-Anscombe (+0.5) adjustment for OR intervals and report two-sided <strong>Fisher’s Exact p-value</strong> instead of asymptotic χ².</li>
      </ul>
    </GuideShell>
  );
}

function StandardDevGuide() {
  return (
    <GuideShell
      title="Sample vs. Population Standard Deviation: Understanding Bessel’s Correction"
      seoTitle="Sample vs. Population Standard Deviation & Bessel's Correction"
      seoDescription="Comprehensive guide explaining why sample standard deviation divides by n - 1 (Bessel's correction) instead of N, with a worked numeric comparison."
      path="/guides/sample-vs-population"
      breadcrumbLabel="Sample vs Population"
      metaLine="Descriptive Statistics · 5 min read · StatMetric Reference Editorial"
      ctaTitle="Calculate Standard Deviation"
      ctaDesc="Computes sample (n − 1) and population (N) SD, variance, IQR, and full deviation tables."
      ctaPath="/calculators/standard-deviation"
      relatedGuides={[
        { label: 'Normal Distribution Guide', path: '/guides/normal-distribution-guide' },
        { label: 'Confidence Intervals Guide', path: '/guides/confidence-interval-guide' },
      ]}
    >
      <p>
        One of the most common questions in statistics is why sample variance divides by <span className="font-mono">n − 1</span> while population variance divides by <span className="font-mono">N</span>.
      </p>

      <h2 className="text-lg font-bold text-slate-900 pt-2">The Problem of Estimation Bias</h2>
      <p>
        When working with a sample, the true population mean μ is unknown, so deviations are measured from the sample mean x̄ computed from those exact observations. Mathematically, the sum of squared deviations around x̄ is always minimized compared to any other anchor—including μ:
      </p>
      <div className="p-3 bg-slate-100 rounded border border-slate-200 font-mono text-xs text-slate-900">
        Σ(x_i − x̄)² ≤ Σ(x_i − μ)²
      </div>

      <h2 className="text-lg font-bold text-slate-900 pt-2">Worked Example</h2>
      <p>
        Take the 5 observations <span className="font-mono">[10, 12, 14, 16, 18]</span> (mean <span className="font-mono">x̄ = 14</span>, sum of squared deviations <span className="font-mono">SS = 40</span>):
      </p>
      <ul className="space-y-1.5 list-disc list-inside font-mono text-xs text-slate-800">
        <li>Population Variance (σ²) = 40 / 5 = 8.00 → σ = √8.00 = 2.8284</li>
        <li>Sample Variance (s²) = 40 / (5 − 1) = 10.00 → s = √10.00 = 3.1623</li>
      </ul>
      <p>
        Notice how dividing by <span className="font-mono">n − 1</span> inflates the sample estimate modestly to compensate for the lost degree of freedom. As <span className="font-mono">n</span> grows large (e.g. <span className="font-mono">n = 1,000</span>), the difference between dividing by <span className="font-mono">1,000</span> and <span className="font-mono">999</span> shrinks to less than 0.05%.
      </p>
    </GuideShell>
  );
}

function NormalDistGuide() {
  return (
    <GuideShell
      title="Understanding the Gaussian Normal Distribution"
      seoTitle="Understanding the Gaussian Normal Distribution & The Empirical Rule"
      seoDescription="Learn how the normal distribution bell curve works, how to standardize raw scores into z-scores, and how the 68-95-99.7 empirical rule applies."
      path="/guides/normal-distribution-guide"
      breadcrumbLabel="Normal Distribution Guide"
      metaLine="Probability & Distributions · 7 min read · StatMetric Reference Editorial"
      ctaTitle="Explore Interactive Bell Curve"
      ctaDesc="Calculate cumulative probabilities, bounded intervals, tail areas, and inverse percentiles."
      ctaPath="/calculators/normal-distribution"
      relatedGuides={[
        { label: 'Sample vs Population SD', path: '/guides/sample-vs-population' },
        { label: 'Confidence Intervals Guide', path: '/guides/confidence-interval-guide' },
      ]}
    >
      <p>
        The Gaussian (normal) distribution is a symmetric, unimodal continuous distribution parameterized entirely by its mean μ (center) and standard deviation σ (spread). Many sample averages approximate normality under the Central Limit Theorem.
      </p>

      <h2 className="text-lg font-bold text-slate-900 pt-2">The 68–95–99.7 Empirical Rule</h2>
      <ul className="space-y-1.5 list-disc list-inside">
        <li><strong>68.27%</strong> of observations lie within <span className="font-mono">μ ± 1σ</span>.</li>
        <li><strong>95.45%</strong> of observations lie within <span className="font-mono">μ ± 2σ</span>.</li>
        <li><strong>99.73%</strong> of observations lie within <span className="font-mono">μ ± 3σ</span>.</li>
      </ul>

      <h2 className="text-lg font-bold text-slate-900 pt-2">Worked Z-Score Example</h2>
      <p>
        Standardize any observation <span className="font-mono">x</span> using <span className="font-mono">Z = (x − μ) / σ</span>. For a score of <span className="font-mono">x = 115</span> from a distribution with <span className="font-mono">μ = 100</span> and <span className="font-mono">σ = 15</span>:
      </p>
      <div className="p-3 bg-slate-100 rounded border border-slate-200 font-mono text-xs text-slate-900">
        Z = (115 − 100) / 15 = +1.00 → ~84.13th percentile (cumulative left tail)
      </div>

      <h2 className="text-lg font-bold text-slate-900 pt-2">When Normality Does Not Apply</h2>
      <p>
        Do not assume normality for heavily skewed quantities (such as income, hospital stay lengths, or response latencies) or bounded discrete counts with low rates. Inspect skewness, box plots, or use distribution-free summaries (median and IQR).
      </p>
    </GuideShell>
  );
}
