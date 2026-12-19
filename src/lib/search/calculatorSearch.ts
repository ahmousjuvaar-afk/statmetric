import { CALCULATOR_CATALOG, CalculatorCatalogItem, CalculatorCategory } from '../../data/calculators';

export interface SearchMatch {
  item: CalculatorCatalogItem;
  score: number;
  matchHint?: string;
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'i', 'me', 'my', 'we', 'our', 'you', 'your', 'it', 'its', 'this', 'that',
  'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'as', 'into',
  'how', 'do', 'does', 'can', 'need', 'want', 'find', 'calculate', 'compute',
  'get', 'what', 'which', 'about', 'and', 'or', 'if', 'not', 'much', 'many',
  'calculator', 'tool', 'calc', 'online', 'free', 'data',
]);

/**
 * Natural-language intent & terminology synonyms mapped to canonical calculator IDs.
 * Allows users to search by problem description without creating duplicate calculator pages.
 */
const INTENT_SYNONYMS: { phrases: string[]; toolIds: string[]; hint: string }[] = [
  {
    phrases: ['average', 'arithmetic mean', 'mean value', 'find mean', 'sample mean', 'median', 'central tendency'],
    toolIds: ['descriptive-statistics', 'standard-deviation'],
    hint: 'Calculates mean, median & central tendency',
  },
  {
    phrases: ['standard error', 'sem', 'se mean', 'standard error of the mean'],
    toolIds: ['standard-deviation', 'descriptive-statistics', 'confidence-interval'],
    hint: 'Computes standard error of the mean (SE)',
  },
  {
    phrases: ['spread out', 'variability', 'dispersion', 'deviation', 'how spread', 'scatter', 'consistency of numbers'],
    toolIds: ['standard-deviation', 'descriptive-statistics'],
    hint: 'Measures data spread & variability',
  },
  {
    phrases: ['statistical significance', 'significant', 'hypothesis testing', 'reject null', 'alpha level', 'p value', 'pvalue'],
    toolIds: ['p-value', 't-test', 'chi-square', 'anova'],
    hint: 'Tests statistical significance',
  },
  {
    phrases: ['compare two means', 'compare two groups', 'before and after', 'matched pairs', 'paired sample', 'welch'],
    toolIds: ['t-test'],
    hint: 'Compares two groups or paired measures',
  },
  {
    phrases: ['compare three groups', 'multiple groups', 'group differences', 'between groups', 'variance analysis'],
    toolIds: ['anova'],
    hint: 'Compares 3+ independent groups',
  },
  {
    phrases: ['margin of error', 'error bar', 'interval estimate', 'confidence bound', 'plus or minus'],
    toolIds: ['confidence-interval', 'sample-size'],
    hint: 'Confidence bounds & margin of error',
  },
  {
    phrases: ['how many participants', 'how many respondents', 'how many people', 'study size', 'statistical power', 'survey size'],
    toolIds: ['sample-size'],
    hint: 'Estimates required sample size & power',
  },
  {
    phrases: ['which test', 'what test', 'choose a test', 'parametric', 'non parametric', 'help me pick'],
    toolIds: ['test-selector'],
    hint: 'Guides statistical test selection',
  },
  {
    phrases: ['contingency', 'categorical association', 'observed expected', 'cramer', 'crosstabs', 'two way table'],
    toolIds: ['chi-square', 'odds-ratio-calculator'],
    hint: 'Tests categorical table association',
  },
  {
    phrases: ['relative risk', 'odds', 'number needed to treat', 'nnt', 'fisher exact', '2x2', 'epidemiology', 'case control'],
    toolIds: ['odds-ratio-calculator'],
    hint: '2×2 epidemiological risk & odds ratios',
  },
  {
    phrases: ['likert', 'survey reliability', 'internal consistency', 'questionnaire', 'scale reliability', 'reverse code', 'psychometric'],
    toolIds: ['cronbach-alpha-calculator'],
    hint: 'Survey scale reliability (α)',
  },
  {
    phrases: ['bell curve', 'gaussian', 'normal curve', 'empirical rule', '68 95 99', 'area under curve'],
    toolIds: ['normal-distribution', 'z-score'],
    hint: 'Gaussian probability & percentiles',
  },
  {
    phrases: ['standardize', 'standard score', 'how many standard deviations', 'zscore', 'z score'],
    toolIds: ['z-score', 'normal-distribution'],
    hint: 'Standardizes raw values to z-scores',
  },
  {
    phrases: ['summary stats', 'five number', '5 number', 'quartiles', 'skewness', 'outliers', 'box plot', 'median and mode'],
    toolIds: ['descriptive-statistics'],
    hint: 'Exploratory summary metrics',
  },
  {
    phrases: ['line of best fit', 'best fit', 'linear relationship', 'slope', 'r squared', 'residuals', 'predict y', 'scatter plot'],
    toolIds: ['correlation-regression'],
    hint: 'Fits OLS line & Pearson r',
  },
  {
    phrases: ['combinations', 'permutations', 'choose', 'factorial', 'union', 'intersection', 'conditional probability', 'event chance'],
    toolIds: ['probability-calculator'],
    hint: 'Event algebra & exact BigInt nCr/nPr',
  },
  {
    phrases: ['bernoulli', 'coin flip', 'successes in trials', 'poisson', 'arrival rate', 'bayes theorem', 'posterior probability'],
    toolIds: ['binomial-distribution', 'probability-calculator'],
    hint: 'Discrete trial & rate probabilities',
  },
  {
    phrases: ['savings growth', 'investment', 'interest rate', 'apy', 'compounding', 'future value', 'inflation adjusted'],
    toolIds: ['compound-interest-calculator'],
    hint: 'Compound growth projections',
  },
  {
    phrases: ['mortgage', 'car loan', 'auto loan', 'monthly payment', 'payoff', 'extra payment', 'amortize', 'interest paid'],
    toolIds: ['loan-calculator'],
    hint: 'Fixed-rate loan payments & schedule',
  },
  {
    phrases: ['body mass', 'healthy weight', 'overweight', 'underweight', 'obesity', 'ponderal'],
    toolIds: ['bmi-calculator'],
    hint: 'Adult BMI & WHO reference ranges',
  },
  {
    phrases: ['calories', 'maintenance calories', 'weight loss', 'bmr', 'metabolism', 'energy expenditure', 'macros', 'protein'],
    toolIds: ['calorie-tdee-calculator'],
    hint: 'Daily caloric needs & BMR',
  },
  {
    phrases: ['percent change', 'percentage increase', 'percentage decrease', 'discount', 'tip', 'markup', 'reverse percent'],
    toolIds: ['percentage-calculator'],
    hint: '5 percentage & change modes',
  },
  {
    phrases: ['simplify fraction', 'mixed number', 'common denominator', 'lcd', 'gcd'],
    toolIds: ['fraction-calculator'],
    hint: 'Exact GCD fraction arithmetic',
  },
  {
    phrases: ['cross multiply', 'solve for x proportion', 'equivalent ratio', 'scale ratio'],
    toolIds: ['ratio-calculator'],
    hint: 'Simplifies & solves proportions',
  },
  {
    phrases: ['plot graph', 'function graph', 'draw curve', 'parabola', 'sine wave', 'f(x)'],
    toolIds: ['graphing-calculator'],
    hint: 'Interactive SVG curve plotter',
  },
  {
    phrases: ['convert units', 'kg to lbs', 'pounds to kg', 'celsius to fahrenheit', 'miles to km', 'meters to feet', 'mb to gb'],
    toolIds: ['unit-converter'],
    hint: '8 physical & digital unit domains',
  },
  {
    phrases: ['how old', 'age', 'birthday', 'days between', 'working days', 'weekdays', 'business days', 'hours between', 'time elapsed'],
    toolIds: ['date-calculator'],
    hint: 'Exact age, weekdays & clock spans',
  },
  {
    phrases: ['college grades', 'grade point', 'semester gpa', 'cumulative gpa', 'cgpa'],
    toolIds: ['gpa'],
    hint: 'Credit-weighted GPA & CGPA',
  },
  {
    phrases: ['final exam', 'what do i need on my final', 'pass class', 'weighted grade', 'course grade'],
    toolIds: ['grade-calculator'],
    hint: 'Required final exam score',
  },
];

function boundedLevenshtein(a: string, b: string, maxDist = 2): number {
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let i = 0; i < rows; i++) dp[i][0] = i;
  for (let j = 0; j < cols; j++) dp[0][j] = j;

  for (let i = 1; i < rows; i++) {
    let rowMin = maxDist + 1;
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (dp[i][j] < rowMin) rowMin = dp[i][j];
    }
    if (rowMin > maxDist) return maxDist + 1;
  }
  return dp[a.length][b.length];
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s%×−-]/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text: string): string[] {
  const words = normalize(text).split(' ').filter(Boolean);
  const meaningful = words.filter((w) => !STOP_WORDS.has(w) && w.length >= 2);
  return meaningful.length > 0 ? meaningful : words;
}

export function searchCalculators(
  rawQuery: string,
  categoryFilter: 'All' | CalculatorCategory = 'All'
): SearchMatch[] {
  const pool =
    categoryFilter === 'All'
      ? CALCULATOR_CATALOG
      : CALCULATOR_CATALOG.filter((item) => item.category === categoryFilter);

  const qNorm = normalize(rawQuery);
  if (!qNorm) {
    return pool.map((item) => ({ item, score: 1 }));
  }

  const qTokens = tokenize(rawQuery);

  const hasPhraseBoundary = (text: string, phrase: string): boolean => {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`).test(text);
  };

  // Pre-compute synonym boosts using whole-word/phrase boundaries to prevent false substring hits
  // (e.g., preventing 'age' inside 'average' or 'mortgage' from matching date-calculator)
  const synonymBoosts = new Map<string, { boost: number; hint: string }>();
  for (const group of INTENT_SYNONYMS) {
    const matchedPhrase = group.phrases.some(
      (p) => hasPhraseBoundary(qNorm, p) || (qNorm.length >= 4 && hasPhraseBoundary(p, qNorm))
    );
    if (matchedPhrase) {
      group.toolIds.forEach((id, idx) => {
        const boost = Math.max(20, 48 - idx * 10);
        const existing = synonymBoosts.get(id);
        if (!existing || boost > existing.boost) {
          synonymBoosts.set(id, { boost, hint: group.hint });
        }
      });
    }
  }

  const scored: SearchMatch[] = [];

  for (const item of pool) {
    let score = 0;
    let matchHint: string | undefined;

    const nameNorm = normalize(item.name);
    const catNorm = normalize(item.category);
    const subNorm = normalize(item.subCategory);
    const descNorm = normalize(item.description);
    const keywordsNorm = item.keywords.map((k) => normalize(k));
    const formulaNorm = normalize(item.formula);
    const searchableWords = Array.from(
      new Set([
        ...nameNorm.split(' '),
        ...keywordsNorm.flatMap((k) => k.split(' ')),
        ...subNorm.split(' '),
      ].filter((w) => w.length >= 4))
    );

    // 1. Direct full-phrase match boosts
    if (nameNorm === qNorm) score += 120;
    else if (nameNorm.includes(qNorm)) score += 70;

    if (keywordsNorm.some((k) => k === qNorm)) score += 85;
    else if (keywordsNorm.some((k) => k.includes(qNorm))) score += 50;

    if (catNorm === qNorm || subNorm.includes(qNorm)) score += 28;
    if (descNorm.includes(qNorm)) score += 20;
    if (formulaNorm.includes(qNorm)) score += 18;

    // 2. Intent / problem-description synonym match
    const syn = synonymBoosts.get(item.id);
    if (syn) {
      score += syn.boost;
      matchHint = syn.hint;
    }

    // 3. Token-level scoring with lightweight typo tolerance
    const qCompact = qNorm.replace(/\s+/g, '');
    const nameCompact = nameNorm.replace(/\s+/g, '');
    if (qCompact.length >= 4 && nameCompact.includes(qCompact)) {
      score += 45;
    }

    let matchedTokens = 0;
    for (const token of qTokens) {
      if (hasPhraseBoundary(nameNorm, token)) {
        score += 24;
        matchedTokens++;
      } else if (nameNorm.includes(token) && token.length >= 4) {
        score += 18;
        matchedTokens++;
      } else if (keywordsNorm.some((k) => hasPhraseBoundary(k, token))) {
        score += 20;
        matchedTokens++;
      } else if (keywordsNorm.some((k) => k.includes(token) && token.length >= 4)) {
        score += 14;
        matchedTokens++;
      } else if (hasPhraseBoundary(subNorm, token) || hasPhraseBoundary(catNorm, token)) {
        score += 10;
        matchedTokens++;
      } else if (hasPhraseBoundary(descNorm, token)) {
        score += 7;
        matchedTokens++;
      } else if (token.length >= 4) {
        const maxDist = token.length >= 7 ? 2 : 1;
        const fuzzyHit = searchableWords.some((w) => boundedLevenshtein(token, w, maxDist) <= maxDist);
        if (fuzzyHit) {
          score += 12;
          matchedTokens++;
          if (!matchHint) matchHint = 'Close spelling match';
        }
      }
    }

    // Bonus when all meaningful tokens match
    if (qTokens.length > 1 && matchedTokens === qTokens.length) {
      score += 24;
    }

    // Require all meaningful tokens for multi-word queries unless a synonym or strong exact phrase matched
    if (qTokens.length > 1 && matchedTokens < qTokens.length && !syn && !nameNorm.includes(qNorm) && !keywordsNorm.some((k) => k.includes(qNorm))) {
      score = 0;
    }

    if (score > 0) {
      scored.push({ item, score, matchHint });
    }
  }

  return scored.sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
}

export const SEARCH_SUGGESTIONS: string[] = [
  'how spread out is my data',
  'statistical significance',
  'compare two groups',
  'mortgage payment',
  'survey reliability',
  'how many participants',
  'daily calories',
  'odds ratio',
];
