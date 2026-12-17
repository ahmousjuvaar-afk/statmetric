import type { ToolId } from '../components/ToolIcon';

export type CalculatorCategory =
  | 'Mathematics'
  | 'Statistics'
  | 'Research'
  | 'Probability'
  | 'Finance'
  | 'Health'
  | 'Education'
  | 'Converters'
  | 'Date & Time';

export interface CalculatorCatalogItem {
  id: ToolId;
  name: string;
  category: CalculatorCategory;
  subCategory: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  path: string;
  inputs: string;
  outputs: string;
  formula: string;
  keywords: string[];
}

export interface CategoryHubMeta {
  slug: string;
  path: string;
  category: CalculatorCategory;
  h1: string;
  seoTitle: string;
  seoDescription: string;
  shortDesc: string;
  intro: string;
  featuredLabel: string;
  faqs: { question: string; answer: string }[];
}

export const CATEGORY_HUBS: CategoryHubMeta[] = [
  {
    slug: 'research',
    path: '/calculators/research',
    category: 'Research',
    h1: 'Inferential Research & Biostatistics Calculators',
    seoTitle: 'Research & Biostatistics Calculators — P-Value, T-Test, ANOVA, OR/RR',
    seoDescription:
      'Peer-reviewed hypothesis testing and biostatistics calculators: P-values, Student/Welch/Paired T-Tests, ANOVA, Chi-Square, Sample Size, Odds Ratio, and Cronbach’s Alpha.',
    shortDesc:
      'Hypothesis tests, sample size & power, effect sizes, epidemiological 2×2 tables, and psychometric reliability.',
    intro:
      'Run verified frequentist hypothesis tests, confidence intervals, epidemiological association metrics, and psychometric scale reliability checks completely inside your browser with APA 7th edition report wording and CSV exports.',
    featuredLabel: 'P-Value, T-Test, CI, ANOVA, Chi-Square, Odds Ratio, Alpha',
    faqs: [
      {
        question: 'Do StatMetric research calculators transmit experimental datasets to a server?',
        answer:
          'No. Every statistical calculation, contingency table evaluation, and survey matrix reliability calculation executes 100% client-side in your browser.',
      },
      {
        question: 'Which effect sizes are included across Research tools?',
        answer:
          'StatMetric pairs significance tests with standardized effect magnitudes: Cohen’s d and Hedges’ g for t-tests, η² for ANOVA, Cramér’s V for Chi-Square, and Woolf confidence intervals for Odds & Risk Ratios.',
      },
    ],
  },
  {
    slug: 'statistics',
    path: '/calculators/statistics',
    category: 'Statistics',
    h1: 'Descriptive & Bivariate Statistics Calculators',
    seoTitle: 'Descriptive Statistics Calculators — Standard Deviation, Z-Score & Regression',
    seoDescription:
      'Compute Bessel-corrected sample standard deviation, z-scores, quartiles, skewness, Pearson r correlation, and OLS linear regression with residual diagnostics.',
    shortDesc:
      'Sample/population dispersion, z-score standardization, exploratory 5-number summaries, and OLS regression.',
    intro:
      'Inspect raw numerical datasets cleanly with Bessel-corrected variance, outlier detection, interactive OLS scatter plots, slope confidence intervals, and formula-safe CSV exports.',
    featuredLabel: 'Standard Deviation, Z-Score, Descriptive Stats, Regression',
    faqs: [
      {
        question: 'When should I use sample (n − 1) vs. population (N) standard deviation?',
        answer:
          'Use sample standard deviation (n − 1) whenever your observations are drawn from a larger population and you want an unbiased variance estimate. Use population (N) only when you have measured every member of the full target group.',
      },
    ],
  },
  {
    slug: 'probability',
    path: '/calculators/probability',
    category: 'Probability',
    h1: 'Probability & Statistical Distribution Calculators',
    seoTitle: 'Probability & Distribution Calculators — Normal, Binomial, Poisson & nCr',
    seoDescription:
      'Compute Gaussian bell curve tail probabilities, Binomial & Poisson distributions, Bayes theorem posteriors, two-event probability algebra, and BigInt combinatorics.',
    shortDesc:
      'Gaussian bell curves, Binomial/Poisson models, Bayes’ rule, event algebra, and BigInt nCr/nPr.',
    intro:
      'Model continuous and discrete uncertainty accurately—from Gaussian percentiles and Bernoulli trials to exact two-event union/intersection algebra and arbitrary-precision combinatorics.',
    featuredLabel: 'Normal Curve, Binomial, Poisson, Bayes, nCr/nPr',
    faqs: [
      {
        question: 'How accurate are StatMetric continuous and discrete probability engines?',
        answer:
          'Continuous CDFs use Lanczos Log-Gamma and Lentz continued fractions for incomplete Beta/Gamma integrals; combinatorics use arbitrary-precision BigInt arithmetic up to n = 500.',
      },
    ],
  },
  {
    slug: 'mathematics',
    path: '/calculators/mathematics',
    category: 'Mathematics',
    h1: 'Mathematics & Graphing Calculators',
    seoTitle: 'Mathematics Calculators — Scientific, Fractions, Percentages, Ratios & Graphing',
    seoDescription:
      'Free quantitative math tools: high-precision scientific calculator, GCD-simplified fraction arithmetic, percentage change, ratio proportions, and interactive function grapher.',
    shortDesc:
      'Scientific algebraic evaluator, GCD fractions, percentage modes, ratios, and interactive SVG curve plotting.',
    intro:
      'Solve everyday arithmetic, algebraic functions, rational fractions, and proportional equations cleanly with transparent intermediate steps and zero black-box guesswork.',
    featuredLabel: 'Scientific, Fractions, Percentages, Ratios, Graphing',
    faqs: [
      {
        question: 'Does the Scientific Calculator follow standard PEMDAS order of operations?',
        answer:
          'Yes. Expressions are parsed using a safe recursive algebraic evaluator supporting parentheses, exponents, roots, factorials, logarithms, and degree/radian trigonometry.',
      },
    ],
  },
  {
    slug: 'finance',
    path: '/calculators/finance',
    category: 'Finance',
    h1: 'Finance, Compounding & Loan Amortization Calculators',
    seoTitle: 'Finance Calculators — Compound Interest & Loan Amortization Schedules',
    seoDescription:
      'Model compound interest growth across compounding frequencies and monthly/annual contributions, or compute fixed-rate loan payments, extra principal savings, and full amortization schedules.',
    shortDesc:
      'Compound growth projections with recurring contributions and fixed-rate loan amortization with CSV schedules.',
    intro:
      'Evaluate long-term compounding trajectories, real inflation-adjusted balances, monthly loan payments, and extra-principal payoff acceleration with full downloadable schedules.',
    featuredLabel: 'Compound Interest, Loan & Mortgage Amortization',
    faqs: [
      {
        question: 'Do the finance calculators handle 0% APR and extra monthly principal payments?',
        answer:
          'Yes. The Loan Amortization engine computes exact principal division at 0% APR without division-by-zero errors and simulates accelerated payoff months saved from extra monthly principal payments.',
      },
    ],
  },
  {
    slug: 'health',
    path: '/calculators/health',
    category: 'Health',
    h1: 'Health, Anthropometric & Energy Expenditure Calculators',
    seoTitle: 'Health Calculators — Adult BMI & Calorie / TDEE Energy Expenditure',
    seoDescription:
      'Free adult BMI (WHO Global & Asia-Pacific) and Mifflin-St Jeor / Katch-McArdle Calorie TDEE calculators with metric/imperial unit support and clear educational disclaimers.',
    shortDesc:
      'Adult Body Mass Index (BMI) thresholds and BMR / Total Daily Energy Expenditure (TDEE) targets.',
    intro:
      'Calculate anthropometric indices and basal metabolic / daily caloric expenditure targets using published Mifflin-St Jeor, Katch-McArdle, and WHO equations in both metric and US imperial units.',
    featuredLabel: 'Adult BMI Calculator, Calorie / TDEE Calculator',
    faqs: [
      {
        question: 'Are StatMetric health calculators intended for clinical diagnosis?',
        answer:
          'No. BMI and TDEE equations are educational reference estimates for adults and do not replace individualized assessment by a licensed physician or registered dietitian.',
      },
    ],
  },
  {
    slug: 'education',
    path: '/calculators/education',
    category: 'Education',
    h1: 'Academic GPA & Final Grade Calculators',
    seoTitle: 'Education Calculators — GPA, CGPA & Final Exam Grade Calculator',
    seoDescription:
      'Calculate credit-weighted semester GPA, cumulative CGPA projections (4.0, 5.0 & percentage scales), and required final exam scores.',
    shortDesc:
      'Credit-weighted semester GPA, cumulative CGPA projections, and weighted final exam target scores.',
    intro:
      'Plan semester course loads and final exam targets accurately across 4.0, 5.0, and percentage institutional scales with instant client-side privacy.',
    featuredLabel: 'GPA & CGPA Calculator, Final Grade Calculator',
    faqs: [
      {
        question: 'Are my course grades or GPA entries stored anywhere online?',
        answer:
          'No. All course titles, credits, and grade inputs stay strictly inside your browser session.',
      },
    ],
  },
  {
    slug: 'converters',
    path: '/calculators/converters',
    category: 'Converters',
    h1: 'Scientific & Everyday Unit Converters',
    seoTitle: 'Unit Converter Suite — Length, Mass, Temperature, Volume & Data Storage',
    seoDescription:
      'Convert metric and US customary units across 8 physical domains (Length, Mass, Temperature, Area, Volume, Speed, Time, Digital Storage) with exact SI conversion factors.',
    shortDesc:
      'Exact SI-referenced conversion across Length, Mass, Temperature, Area, Volume, Velocity, Time, and Data.',
    intro:
      'Convert physical measurements and digital storage quantities accurately with transparent conversion factors and simultaneous multi-unit comparison tables.',
    featuredLabel: '8 Physical & Digital Domains · Exact SI Factors',
    faqs: [
      {
        question: 'What temperature and digital storage conventions are used?',
        answer:
          'Temperature conversions compute exact Celsius, Fahrenheit, and Kelvin offsets; digital storage supports decimal SI prefixes (KB/MB/GB) clearly.',
      },
    ],
  },
  {
    slug: 'date-time',
    path: '/calculators/date-time',
    category: 'Date & Time',
    h1: 'Date, Age & Time Duration Calculators',
    seoTitle: 'Date, Chronological Age & Business Days Calculator',
    seoDescription:
      'Calculate exact chronological age (with Feb 29 leap-year options), O(1) weekday business days, calendar differences, and clock durations across midnight.',
    shortDesc:
      'Exact chronological age, UTC-invariant calendar diffs, weekday business days, and clock intervals.',
    intro:
      'Perform timezone-invariant calendar arithmetic—including Feb 29 leap-year birthday policies, weekday counts, and overnight time durations.',
    featuredLabel: 'Age Calculator, Business Days, Elapsed Clock Duration',
    faqs: [
      {
        question: 'How does the Age Calculator handle February 29 leap-year birthdays?',
        answer:
          'You can toggle between the two standard civil conventions: observing non-leap birthdays on March 1 or February 28.',
      },
    ],
  },
];

export const CALCULATOR_CATALOG: CalculatorCatalogItem[] = [
  // --- RESEARCH (9) ---
  {
    id: 'p-value',
    name: 'P-Value Calculator',
    category: 'Research',
    subCategory: 'Hypothesis Testing',
    description:
      'Calculate exact p-values for Z, Student’s t, Chi-Square, and Snedecor’s F tests with tail area shading.',
    seoTitle: 'P-Value Calculator — Z, Student’s t, Chi-Square & F Tests',
    seoDescription:
      'Free exact P-Value calculator for Z, Student t, Chi-Square, and F statistics. Supports one-tailed and two-tailed tests, visual tail shading, and APA 7th reporting.',
    path: '/calculators/p-value',
    inputs: 'Test statistic, degrees of freedom (df), tail direction, alpha level',
    outputs: 'P-value, significance decision, APA 7 report text, distribution plot',
    formula: 'p = P(T ≥ t | H₀)',
    keywords: ['p value', 'hypothesis', 't test', 'z score', 'chi square', 'f test', 'significance', 'alpha', 'null hypothesis'],
  },
  {
    id: 't-test',
    name: 'T-Test Calculator (Independent & Paired)',
    category: 'Research',
    subCategory: 'Hypothesis Testing',
    description:
      'Compare two independent groups (Student or Welch) or matched pairs with Cohen’s d, Hedges’ g, confidence intervals, and CSV export.',
    seoTitle: 'T-Test Calculator — Independent (Welch/Student) & Paired Samples',
    seoDescription:
      'Compute independent two-sample (Student or Welch) and paired-sample t-tests with exact p-values, dynamic CI, Cohen’s d, Hedges’ g, and APA 7th edition output.',
    path: '/calculators/t-test',
    inputs: 'Raw data arrays, group summary statistics, or paired differences',
    outputs: 't-statistic, df, p-value, Cohen’s d / Hedges’ g, CI of difference',
    formula: 't = (x̄₁ − x̄₂) / SE_diff',
    keywords: ['t test', 't-test', 'paired t test', 'welch', 'independent t test', 'cohen d', 'hedges g', 'compare two groups'],
  },
  {
    id: 'confidence-interval',
    name: 'Confidence Interval & Margin of Error Calculator',
    category: 'Research',
    subCategory: 'Parameter Estimation',
    description:
      'Construct 80%–99% confidence intervals and margins of error for means (exact Student’s t or Z) and proportions.',
    seoTitle: 'Confidence Interval & Margin of Error Calculator (Mean & Proportion)',
    seoDescription:
      'Calculate exact 80%, 90%, 95%, 98%, and 99% confidence intervals and Margin of Error (ME) for population means (exact Student t or Z) and proportions.',
    path: '/calculators/confidence-interval',
    inputs: 'Point estimate (mean or successes), SD, sample size, confidence level',
    outputs: 'Margin of Error (ME), standard error, lower/upper bounds, visual interval bar',
    formula: 'CI = Estimate ± CritVal × SE',
    keywords: ['confidence interval', 'margin of error', 'interval estimate', 'ci', 'standard error', 'mean interval', 'proportion interval'],
  },
  {
    id: 'anova',
    name: 'One-Way ANOVA Calculator',
    category: 'Research',
    subCategory: 'Variance Analysis',
    description:
      'Omnibus test for difference in means across three or more treatment groups with between/within MS partition and eta-squared.',
    seoTitle: 'One-Way ANOVA Calculator — F-Ratio, Eta-Squared & Source Table',
    seoDescription:
      'Free One-Way ANOVA calculator with full Between/Within Sum of Squares source table, F-statistic, exact p-value, eta-squared effect size, and CSV export.',
    path: '/calculators/anova',
    inputs: 'Treatment groups with continuous numeric observations',
    outputs: 'ANOVA source table (SS, df, MS, F-ratio), p-value, eta-squared (η²), APA 7',
    formula: 'F = MS_between / MS_within',
    keywords: ['anova', 'analysis of variance', 'three groups', 'f ratio', 'f test', 'eta squared', 'compare 3 groups'],
  },
  {
    id: 'chi-square',
    name: 'Chi-Square Test of Independence',
    category: 'Research',
    subCategory: 'Categorical Analysis',
    description:
      'Evaluate association between two categorical variables in r × c contingency tables with expected counts and Cramér’s V.',
    seoTitle: 'Chi-Square Test of Independence Calculator (r × c & Cramér’s V)',
    seoDescription:
      'Free Chi-Square independence calculator for r × c contingency tables. Computes expected frequencies, exact p-value, Cramér’s V, and APA 7 report.',
    path: '/calculators/chi-square',
    inputs: 'Observed contingency table counts (2×2 to 5×5)',
    outputs: 'χ² statistic, degrees of freedom, p-value, expected frequencies matrix, Cramér’s V',
    formula: 'χ² = Σ (O − E)² / E',
    keywords: ['chi square', 'contingency table', 'independence', 'cramer v', 'frequencies', 'categorical test'],
  },
  {
    id: 'sample-size',
    name: 'Sample Size & Power Calculator',
    category: 'Research',
    subCategory: 'Power Analysis & Surveys',
    description:
      'Determine required sample size for independent two-sample t-tests (power analysis) and surveys with finite population correction.',
    seoTitle: 'Sample Size & Statistical Power Calculator (Experiments & Surveys)',
    seoDescription:
      'Calculate required sample size per group for experimental t-tests (80%–95% power) and survey margin-of-error sample sizes with finite population correction.',
    path: '/calculators/sample-size',
    inputs: 'Target effect size (Cohen’s d) or survey margin of error, confidence level, power',
    outputs: 'Required sample size per group, total study N, finite population correction',
    formula: 'n = 2(z_{α/2} + z_β)² / d²',
    keywords: ['sample size', 'power analysis', 'how many subjects', 'margin of error', 'survey sample', 'finite population correction'],
  },
  {
    id: 'test-selector',
    name: 'Statistical Test Selector',
    category: 'Research',
    subCategory: 'Methodology Guidance',
    description:
      'Interactive diagnostic decision wizard matching research design questions and variable scales to appropriate statistical tests.',
    seoTitle: 'Statistical Test Selector — Choose the Right Hypothesis Test',
    seoDescription:
      'Interactive methodology guide helping researchers select parametric and non-parametric statistical tests based on data scale, group count, and study design.',
    path: '/calculators/test-selector',
    inputs: 'Research goal, measurement scale, number of groups, normality',
    outputs: 'Recommended parametric test, non-parametric alternative, assumptions checklist',
    formula: 'Decision Tree Matrix',
    keywords: ['which test to use', 'test selector', 'statistical test', 'decision tree', 'parametric vs non parametric'],
  },
  {
    id: 'odds-ratio-calculator',
    name: 'Odds Ratio & Risk Ratio Calculator',
    category: 'Research',
    subCategory: 'Epidemiology & 2×2 Tables',
    description:
      'Compute Odds Ratio (OR), Risk Ratio (RR), Woolf confidence intervals, Risk Difference, NNT/NNH, and Fisher’s Exact p-value.',
    seoTitle: 'Odds Ratio & Risk Ratio Calculator (2×2 Table + Fisher Exact)',
    seoDescription:
      'Calculate Odds Ratio, Relative Risk, Woolf confidence intervals, Risk Difference, NNT/NNH, Haldane-Anscombe zero-cell adjustment, and Fisher exact p-value.',
    path: '/calculators/odds-ratio-calculator',
    inputs: '2×2 integer contingency counts (a, b, c, d), significance threshold α',
    outputs: 'OR & RR with CI, group risks, NNT/NNH, Pearson χ², Fisher Exact p-value',
    formula: 'OR = (a·d)/(b·c)',
    keywords: ['odds ratio', 'risk ratio', 'relative risk', 'fisher exact', '2x2 table', 'nnt', 'woolf ci', 'epidemiology'],
  },
  {
    id: 'cronbach-alpha-calculator',
    name: "Cronbach's Alpha Reliability Calculator",
    category: 'Research',
    subCategory: 'Psychometrics & Scale Reliability',
    description:
      'Measure survey internal consistency from pasted or uploaded CSV item matrices with reverse-coding and alpha-if-deleted tables.',
    seoTitle: "Cronbach's Alpha Calculator — Internal Consistency & Item Diagnostics",
    seoDescription:
      'Compute raw & standardized Cronbach’s alpha from CSV/TSV item matrices with reverse-scored items, corrected item-total correlations, and alpha-if-item-deleted diagnostics.',
    path: '/calculators/cronbach-alpha-calculator',
    inputs: 'Pasted or uploaded CSV/TSV item-response matrix, reverse-coded item toggles',
    outputs: 'Raw α, standardized α, mean inter-item r, item-deleted diagnostics table',
    formula: 'α = [k/(k−1)] · [1 − Σs_i² / s_total²]',
    keywords: ['cronbach alpha', 'internal consistency', 'likert scale', 'reliability', 'psychometrics', 'reverse score', 'item total correlation'],
  },

  // --- STATISTICS (4) ---
  {
    id: 'standard-deviation',
    name: 'Standard Deviation Calculator',
    category: 'Statistics',
    subCategory: 'Descriptive Dispersion',
    description:
      'Calculate sample (n − 1 with Bessel correction) and population (N) standard deviation and variance from raw data.',
    seoTitle: 'Standard Deviation & Variance Calculator (Sample n-1 & Population N)',
    seoDescription:
      'Calculate Bessel-corrected sample (n−1) and population (N) standard deviation, variance, mean, sum of squares, and IQR with deviation tables.',
    path: '/calculators/standard-deviation',
    inputs: 'Raw dataset values (comma, space, or newline separated)',
    outputs: 'Mean, SD, variance, sum of squares, range, IQR, step-by-step table',
    formula: 's = √[Σ(x − x̄)² / (n − 1)]',
    keywords: ['standard deviation', 'variance', 'mean', 'sample', 'population', 'spread', 'iqr', 'bessel correction'],
  },
  {
    id: 'z-score',
    name: 'Z-Score Calculator',
    category: 'Statistics',
    subCategory: 'Standardized Scores',
    description:
      'Convert raw scores into standard deviations from the mean (z = (x − μ) / σ) or compute reverse raw values from z-scores.',
    seoTitle: 'Z-Score & Percentile Rank Calculator (Forward & Reverse)',
    seoDescription:
      'Convert raw observations to standardized z-scores and cumulative percentiles, or solve backward from a z-score to a raw score.',
    path: '/calculators/z-score',
    inputs: 'Raw score x or z-score, distribution mean μ, standard deviation σ',
    outputs: 'Z-score, cumulative percentile, left/right/two-tail probabilities',
    formula: 'z = (x − μ) / σ',
    keywords: ['z score', 'z-score', 'standard score', 'percentile', 'standardize'],
  },
  {
    id: 'descriptive-statistics',
    name: 'Descriptive Statistics Suite',
    category: 'Statistics',
    subCategory: 'Exploratory Data Analysis',
    description:
      'Comprehensive exploratory summary metrics: Mean, Median, Mode, Variance, SD, Range, Quartiles, Skewness, and 5-number summary.',
    seoTitle: 'Descriptive Statistics Calculator — Mean, Median, IQR, Skewness & CSV',
    seoDescription:
      'Compute complete descriptive summary metrics: mean, median, mode, quartiles, IQR, skewness, kurtosis, outliers, and downloadable CSV summary.',
    path: '/calculators/descriptive-statistics',
    inputs: 'Raw numerical dataset values',
    outputs: 'Mean, median, mode, sample/pop variance, 5-number summary, skewness, CSV export',
    formula: '[Min, Q₁, Med, Q₃, Max]',
    keywords: ['descriptive statistics', 'mean', 'median', 'mode', 'summary statistics', 'skewness', 'quartiles', '5 number summary'],
  },
  {
    id: 'correlation-regression',
    name: 'Correlation & Linear Regression Calculator',
    category: 'Statistics',
    subCategory: 'Bivariate Association',
    description:
      'Measure Pearson r & R², fit OLS regression y = mx + b with interactive residual scatter plot, 95% slope CI, and ŷ(x₀) predictions.',
    seoTitle: 'Pearson Correlation & Linear Regression Calculator (Scatter & Residuals)',
    seoDescription:
      'Compute Pearson r, R², OLS slope & intercept, 95% slope CI, interactive SVG scatter & residual plot, ŷ(x₀) prediction, and residual CSV export.',
    path: '/calculators/correlation-regression',
    inputs: 'Paired (x, y) coordinates or CSV data columns, optional x₀ prediction',
    outputs: 'Pearson r, r², slope CI, interactive residual scatter plot, CSV residuals',
    formula: 'ŷ = β₀ + β₁x',
    keywords: ['correlation', 'regression', 'linear regression', 'pearson r', 'scatter plot', 'residuals', 'slope ci', 'predict y'],
  },

  // --- PROBABILITY (3) ---
  {
    id: 'normal-distribution',
    name: 'Normal Distribution Calculator',
    category: 'Probability',
    subCategory: 'Continuous Distributions',
    description:
      'Calculate cumulative probabilities, tail intervals, z-scores, and reverse percentiles under any Gaussian bell curve.',
    seoTitle: 'Normal Distribution (Bell Curve) & Inverse Percentile Calculator',
    seoDescription:
      'Interactive Gaussian normal distribution calculator for cumulative probabilities, bounded intervals, tail areas, z-scores, and inverse quantiles.',
    path: '/calculators/normal-distribution',
    inputs: 'Mean (μ), standard deviation (σ), raw cutoff x or bounds [a, b]',
    outputs: 'Probability %, Z-score, percentile rank, interactive bell curve',
    formula: 'Z = (X − μ) / σ',
    keywords: ['normal distribution', 'bell curve', 'gaussian', 'z score', 'percentile', 'inverse normal'],
  },
  {
    id: 'binomial-distribution',
    name: 'Binomial & Poisson Probability',
    category: 'Probability',
    subCategory: 'Discrete Distributions',
    description:
      'Compute exact and cumulative probabilities for Bernoulli trials (Binomial), arrival counts (Poisson), and Bayes’ theorem.',
    seoTitle: 'Binomial, Poisson & Bayes Theorem Probability Calculator',
    seoDescription:
      'Compute exact and cumulative Binomial trial probabilities, Poisson rate models, and Bayes theorem posterior updates.',
    path: '/calculators/binomial-distribution',
    inputs: 'Trials n, success probability p, target count k (or Poisson λ)',
    outputs: 'P(X = k), cumulative P(X ≤ k), mean, variance, Bayes posterior',
    formula: 'P(X=k) = C(n,k)p^k(1−p)^{n−k}',
    keywords: ['binomial', 'poisson', 'bayes theorem', 'discrete probability', 'bernoulli', 'trials'],
  },
  {
    id: 'probability-calculator',
    name: 'Probability & Combinatorics Calculator',
    category: 'Probability',
    subCategory: 'Event Algebra & Counting',
    description:
      'Solve two-event probability algebra (union, intersection, conditional probability) and exact BigInt combinatorics (nCr, nPr, n!).',
    seoTitle: 'Probability & Combinatorics Calculator — Events, nCr, nPr & Factorials',
    seoDescription:
      'Compute P(A∪B), P(A∩B), conditional P(A|B), independence checks, and arbitrary-precision BigInt combinations (nCr), permutations (nPr), and factorials.',
    path: '/calculators/probability-calculator',
    inputs: 'Event probabilities P(A), P(B) or integers n and r (up to 500)',
    outputs: 'Union, intersection, complements, conditionals, exact BigInt nCr & nPr',
    formula: 'P(A∪B) = P(A) + P(B) − P(A∩B)',
    keywords: ['probability', 'combinatorics', 'ncr', 'npr', 'combinations', 'permutations', 'factorial', 'conditional probability', 'bayes'],
  },

  // --- FINANCE (2) ---
  {
    id: 'compound-interest-calculator',
    name: 'Compound Interest Calculator',
    category: 'Finance',
    subCategory: 'Investment & Growth',
    description:
      'Project compound growth across daily, monthly, quarterly, annual, or continuous compounding with recurring deposits and inflation adjustment.',
    seoTitle: 'Compound Interest Calculator — Growth, Contributions & Inflation',
    seoDescription:
      'Free compound interest calculator with monthly/daily/continuous compounding, recurring deposits, effective APY, real inflation-adjusted balance, and CSV schedule.',
    path: '/calculators/compound-interest-calculator',
    inputs: 'Principal, annual rate %, years, compounding frequency, recurring deposit',
    outputs: 'Final balance, total interest earned, effective APY, real balance, yearly schedule',
    formula: 'A = P(1 + r/n)^{nt}',
    keywords: ['compound interest', 'investment growth', 'apy', 'savings calculator', 'continuous compounding', 'inflation'],
  },
  {
    id: 'loan-calculator',
    name: 'Loan & Amortization Calculator',
    category: 'Finance',
    subCategory: 'Debt & Mortgages',
    description:
      'Calculate monthly fixed-rate payments, total interest cost, extra principal payoff acceleration, and full month-by-month amortization CSVs.',
    seoTitle: 'Loan & Mortgage Amortization Calculator (With Extra Payments)',
    seoDescription:
      'Compute exact monthly loan payments, total interest paid, months saved from extra principal payments, and downloadable amortization schedules.',
    path: '/calculators/loan-calculator',
    inputs: 'Loan principal, annual interest rate %, loan term (years), extra monthly payment',
    outputs: 'Monthly P&I payment, total interest, accelerated payoff timeline, CSV schedule',
    formula: 'M = P · r(1+r)^n / [(1+r)^n − 1]',
    keywords: ['loan calculator', 'amortization', 'mortgage payment', 'extra payment', 'principal and interest', 'apr'],
  },

  // --- HEALTH (2) ---
  {
    id: 'bmi-calculator',
    name: 'BMI Calculator (Body Mass Index)',
    category: 'Health',
    subCategory: 'Anthropometry',
    description:
      'Compute adult Body Mass Index, Ponderal Index, BMI Prime, and healthy weight range across WHO Global and Asia-Pacific cutoffs.',
    seoTitle: 'BMI Calculator — Body Mass Index (Metric & US Imperial)',
    seoDescription:
      'Free adult BMI calculator supporting kg/cm and lbs/ft/in with healthy weight intervals, WHO Global & Asia-Pacific cutoffs, BMI Prime, and Ponderal Index.',
    path: '/calculators/bmi-calculator',
    inputs: 'Weight (kg or lbs), height (cm or ft/in), reference cutoff region',
    outputs: 'BMI value, reference classification, healthy weight span, BMI Prime',
    formula: 'BMI = weight(kg) / height(m)²',
    keywords: ['bmi', 'body mass index', 'healthy weight', 'bmi prime', 'ponderal index'],
  },
  {
    id: 'calorie-tdee-calculator',
    name: 'Calorie / TDEE Calculator',
    category: 'Health',
    subCategory: 'Energy Expenditure',
    description:
      'Estimate Basal Metabolic Rate (Mifflin-St Jeor or Katch-McArdle) and Total Daily Energy Expenditure with weight goal calorie ranges.',
    seoTitle: 'Calorie & TDEE Calculator (Mifflin-St Jeor & Katch-McArdle)',
    seoDescription:
      'Calculate Basal Metabolic Rate (BMR) and Total Daily Energy Expenditure (TDEE) with activity multipliers, fat loss/gain estimates, and protein/macro splits.',
    path: '/calculators/calorie-tdee-calculator',
    inputs: 'Sex, age, weight, height, activity level (optional body fat %)',
    outputs: 'BMR, maintenance TDEE, calorie targets, balanced macro breakdown',
    formula: 'TDEE = BMR × Activity Factor',
    keywords: ['tdee', 'bmr', 'calorie calculator', 'mifflin st jeor', 'katch mcardle', 'macros', 'daily calories'],
  },

  // --- MATHEMATICS (5) ---
  {
    id: 'scientific-calculator',
    name: 'Scientific & Standard Calculator',
    category: 'Mathematics',
    subCategory: 'Arithmetic & Algebraic',
    description:
      'Safe, high-precision expression evaluator with powers, roots, trigonometry, logs, factorial, degree/radian modes, and history.',
    seoTitle: 'Scientific Calculator — Trigonometry, Logarithms & Expression Evaluator',
    seoDescription:
      'High-precision online scientific calculator with PEMDAS expression evaluation, degree/radian trig, logarithms, factorials, and history log.',
    path: '/calculators/scientific-calculator',
    inputs: 'Mathematical expressions with full operator precedence (PEMDAS)',
    outputs: 'Exact numerical result, formatted scientific notation, history stack',
    formula: 'Algebraic Syntax Evaluator',
    keywords: ['calculator', 'scientific calculator', 'arithmetic', 'trigonometry', 'sin', 'cos', 'tan', 'log', 'factorial'],
  },
  {
    id: 'fraction-calculator',
    name: 'Fraction Calculator',
    category: 'Mathematics',
    subCategory: 'Rational Numbers',
    description:
      'Add, subtract, multiply, and divide fractions with automatic greatest common divisor (GCD) reduction and mixed numbers.',
    seoTitle: 'Fraction Calculator — Add, Subtract, Multiply, Divide & Simplify',
    seoDescription:
      'Add, subtract, multiply, and divide fractions with step-by-step LCD/GCD simplification, mixed numbers, and decimal equivalents.',
    path: '/calculators/fraction-calculator',
    inputs: 'Two fractional numerators and denominators',
    outputs: 'Simplified fraction, mixed number, decimal equivalent, step-by-step LCM/GCD',
    formula: 'a/b ± c/d = (ad ± bc)/bd',
    keywords: ['fraction', 'fractions', 'divide fractions', 'simplify fraction', 'mixed numbers', 'lcd', 'gcd'],
  },
  {
    id: 'percentage-calculator',
    name: 'Percentage Calculator',
    category: 'Mathematics',
    subCategory: 'Proportions & Rates',
    description:
      'Calculate percent of a number, percentage increase/decrease, percentage difference, and reverse original values.',
    seoTitle: 'Percentage Calculator — Percent Change, Difference & Reverse Percent',
    seoDescription:
      'Calculate percent of a number, percentage increase or decrease, percent difference, and reverse original values across 5 quantitative modes.',
    path: '/calculators/percentage-calculator',
    inputs: 'Base numbers and percentages across 5 distinct quantitative modes',
    outputs: 'Calculated percentage, absolute difference, rate of change %, reverse base',
    formula: 'Result = (P / 100) × X',
    keywords: ['percentage', 'percent', 'percent change', 'percent increase', 'percent decrease', 'discount', 'reverse percent'],
  },
  {
    id: 'ratio-calculator',
    name: 'Ratio & Proportion Calculator',
    category: 'Mathematics',
    subCategory: 'Proportions',
    description:
      'Simplify ratios A:B:C to lowest whole numbers and solve for unknown terms in proportion equations (A/B = C/D).',
    seoTitle: 'Ratio & Proportion Calculator — Simplify & Solve A/B = C/D',
    seoDescription:
      'Simplify multi-term ratios to lowest whole numbers and solve missing terms in proportional equations with cross-multiplication steps.',
    path: '/calculators/ratio-calculator',
    inputs: 'Ratio terms (A:B or A:B:C) or 3 terms of proportion A/B = C/D',
    outputs: 'Simplified ratio, solved missing term, cross-multiplication steps',
    formula: 'A × D = B × C',
    keywords: ['ratio', 'proportion', 'simplify ratio', 'cross multiplication', 'equivalent ratio'],
  },
  {
    id: 'graphing-calculator',
    name: 'Graphing Calculator',
    category: 'Mathematics',
    subCategory: 'Functions & Plots',
    description:
      'Interactive SVG function grapher for y = f(x) with live coordinate inspection, zoom, pan, grid lines, and preset functions.',
    seoTitle: 'Graphing Calculator — Interactive Function Plotter y = f(x)',
    seoDescription:
      'Interactive online SVG function grapher for algebraic and trigonometric equations y = f(x) with coordinate tracing, zoom, and pan.',
    path: '/calculators/graphing-calculator',
    inputs: 'Mathematical function f(x), x-domain and y-range boundaries',
    outputs: 'Continuous SVG curve, coordinate trace on mouseover, zero-crossings',
    formula: 'y = f(x)',
    keywords: ['graph', 'graphing calculator', 'plot function', 'curve', 'parabola', 'sine wave'],
  },

  // --- CONVERTERS (1) ---
  {
    id: 'unit-converter',
    name: 'Unit Converter Suite',
    category: 'Converters',
    subCategory: 'Physical & Digital Units',
    description:
      'Comprehensive conversion across 8 domains: Length, Mass, Temperature, Area, Volume, Velocity, Time, and Data storage.',
    seoTitle: 'Unit Converter Suite — Length, Mass, Temperature, Volume & Data',
    seoDescription:
      'Convert metric and US customary measurements across 8 scientific domains with exact SI factors and complete reference conversion tables.',
    path: '/calculators/unit-converter',
    inputs: 'Source quantity, source unit, target unit',
    outputs: 'Converted value, exact formula, full domain conversion table',
    formula: 'Value_target = Value_base × Factor',
    keywords: ['converter', 'unit converter', 'metric to imperial', 'celsius to fahrenheit', 'kg to lbs', 'meters to feet'],
  },

  // --- DATE & TIME (1) ---
  {
    id: 'date-calculator',
    name: 'Date, Age & Time Calculator',
    category: 'Date & Time',
    subCategory: 'Chronometry',
    description:
      'Calculate exact chronological age (with Feb 29 leap-year policy), O(1) weekday business days, calendar diffs, and clock durations.',
    seoTitle: 'Date, Age & Business Days Calculator (UTC-Invariant Chronometry)',
    seoDescription:
      'Calculate exact chronological age, weekday business days excluding weekends, calendar differences, and elapsed clock durations across midnight.',
    path: '/calculators/date-calculator',
    inputs: 'Calendar dates (YYYY-MM-DD), Feb 29 convention, or clock times (HH:MM)',
    outputs: 'Years/months/days, next birthday countdown, business days (Mon–Fri), clock span',
    formula: 'Δt = t_end − t_start',
    keywords: ['date calculator', 'age calculator', 'how old am i', 'business days', 'date difference', 'time duration'],
  },

  // --- EDUCATION (2) ---
  {
    id: 'gpa',
    name: 'GPA & CGPA Calculator',
    category: 'Education',
    subCategory: 'Academic Standing',
    description:
      'Calculate credit-weighted semester Grade Point Average (GPA) and project cumulative CGPA across 4.0, 5.0, and percentage scales.',
    seoTitle: 'GPA & CGPA Calculator — 4.0, 5.0 & Percentage Scales',
    seoDescription:
      'Calculate credit-weighted semester GPA and cumulative CGPA projections across US 4.0, 5.0, and percentage institutional grading scales.',
    path: '/calculators/gpa',
    inputs: 'Course titles, credit hours, letter grades, optional prior CGPA',
    outputs: 'Semester GPA, cumulative CGPA, total credits, academic standing',
    formula: 'GPA = Σ(Credits · GradePoints) / ΣCredits',
    keywords: ['gpa', 'cgpa', 'grade point average', 'cumulative gpa', 'semester gpa', 'college gpa'],
  },
  {
    id: 'grade-calculator',
    name: 'Final Grade Calculator',
    category: 'Education',
    subCategory: 'Course Grades',
    description:
      'Find out exactly what score you need on your final exam to pass or achieve your target course grade, or compute weighted averages.',
    seoTitle: 'Final Grade Calculator — What Score Do I Need on My Final?',
    seoDescription:
      'Calculate the exact percentage score required on your final exam to reach your target course grade, plus weighted category average mode.',
    path: '/calculators/grade-calculator',
    inputs: 'Current grade %, target final grade %, final exam weight %',
    outputs: 'Required final exam score %, feasibility check, weighted course grade',
    formula: 'Required = [Target − Current(1 − w)] / w',
    keywords: ['grade calculator', 'final grade calculator', 'what grade do i need', 'final exam', 'target grade', 'weighted grade'],
  },
];

export function getCategoryHubBySlug(slug: string): CategoryHubMeta | undefined {
  return CATEGORY_HUBS.find((h) => h.slug === slug);
}

export function getCategoryHubByName(name: CalculatorCategory): CategoryHubMeta | undefined {
  return CATEGORY_HUBS.find((h) => h.category === name);
}
