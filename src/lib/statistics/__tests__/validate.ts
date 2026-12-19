/**
 * Automated Statistical & Educational Validation Test Suite.
 * Validates distribution algorithms, hypothesis tests, descriptive metrics, and educational engines.
 */

import {
  normalCdf,
  erfc,
  inverseNormalCdf,
  tCdf,
  tPdf,
  inverseTCdf,
  chiSquareCdf,
  fCdf,
  fPdf,
} from '../distributions';
import { calculatePValue } from '../pvalue';
import { calculateNormalDist } from '../normalDist';
import { calculateStandardDeviation, parseDatasetInput } from '../standardDev';
import { calculateSemesterGpa, getGradePoints } from '../../education/gpa';
import { calculateFinalExamNeeded, calculateWeightedGrade } from '../../education/gradeCalculator';
import { calculateTTest } from '../ttest';
import { calculateConfidenceInterval } from '../confidenceInterval';
import { calculateZScore } from '../zscore';
import { calculateDescriptiveStats } from '../descriptive';
import { MathExpressionEvaluator } from '../../math/calculatorEngine';
import { calculateFractions, simplifyFraction } from '../../math/fractions';
import { calculatePercentage } from '../../math/percentages';
import { simplifyRatio, solveProportion } from '../../math/ratios';
import { convertUnits } from '../../converters/units';
import { calculateAge, calculateDateDifference, calculateTimeDuration } from '../../datetime/dateEngine';
import { calculateBinomial, calculatePoisson, calculateBayes } from '../binomial';
import { calculateCorrelationRegression, predictRegressionValue } from '../correlation';
import { calculateOneWayAnova } from '../anova';
import { calculateChiSquareIndependence } from '../chisquare';
import { calculateSampleSizeTwoMeans, calculateSurveySampleSize } from '../samplesize';
import { sanitizeCsvCell, buildSafeCsv } from '../../export/reportExport';
import { calculateBmi } from '../../health/bmi';
import { calculateTdee } from '../../health/tdee';
import { calculateCompoundInterest } from '../../finance/compoundInterest';
import { calculateLoanAmortization } from '../../finance/loan';
import { calculateTwoEventProbability, calculateCombinatorics } from '../probability';
import { calculateOddsAndRiskRatio } from '../oddsRatio';
import { parseItemResponseMatrix, calculateCronbachAlpha } from '../cronbachAlpha';
import { CALCULATOR_CATALOG, CATEGORY_HUBS } from '../../../data/calculators';
import { TOOL_ICON_MAP } from '../../../components/ToolIcon';
import { searchCalculators } from '../../search/calculatorSearch';
import { isProductionAnalyticsHost } from '../../analytics/ga4';

interface TestResult {
  name: string;
  expected: string | number;
  actual: string | number;
  passed: boolean;
  delta?: number;
}

export function runStatisticalTests(): { total: number; passed: number; results: TestResult[] } {
  const results: TestResult[] = [];

  function assertClose(name: string, actual: number, expected: number, tolerance = 1e-3) {
    const delta = Math.abs(actual - expected);
    const passed = delta <= tolerance;
    results.push({
      name,
      expected,
      actual: Number(actual.toFixed(6)),
      passed,
      delta,
    });
  }

  function assertEqual(name: string, actual: string | number | boolean, expected: string | number | boolean) {
    results.push({
      name,
      expected: String(expected),
      actual: String(actual),
      passed: actual === expected,
    });
  }

  // --- 1. Standard Normal CDF ---
  assertClose('Normal CDF: z = 0 -> 0.5000', normalCdf(0), 0.5, 1e-4);
  assertClose('Normal CDF: z = 1.96 -> 0.9750', normalCdf(1.95996), 0.975, 1e-4);
  assertClose('Normal CDF: z = -1.96 -> 0.0250', normalCdf(-1.95996), 0.025, 1e-4);
  assertClose('Normal CDF: z = 2.576 -> 0.9950', normalCdf(2.5758), 0.995, 1e-4);
  assertClose('Normal CDF: z = -2.576 -> 0.0050', normalCdf(-2.5758), 0.005, 1e-4);
  assertClose('Normal CDF: extreme right z = 6 -> ~1.0', normalCdf(6), 1.0, 1e-4);

  // --- 2. Inverse Normal CDF (Acklam Algorithm) ---
  assertClose('Inverse Normal: p = 0.5 -> z = 0', inverseNormalCdf(0.5), 0, 1e-5);
  assertClose('Inverse Normal: p = 0.975 -> z = 1.95996', inverseNormalCdf(0.975), 1.95996, 1e-4);
  assertClose('Inverse Normal: p = 0.025 -> z = -1.95996', inverseNormalCdf(0.025), -1.95996, 1e-4);
  assertClose('Inverse Normal: p = 0.995 -> z = 2.5758', inverseNormalCdf(0.995), 2.5758, 1e-3);
  assertClose('Inverse Normal: p = 0.95 -> z = 1.64485', inverseNormalCdf(0.95), 1.64485, 1e-3);

  // --- 3. Student's t CDF ---
  assertClose('Student t CDF: t = 0, df = 10 -> 0.5', tCdf(0, 10), 0.5, 1e-4);
  assertClose('Student t CDF: t = 2.0639, df = 24 -> 0.975', tCdf(2.0639, 24), 0.975, 1e-3);
  assertClose('Student t CDF: t = 1.8125, df = 10 -> 0.95', tCdf(1.8125, 10), 0.95, 1e-3);

  // --- 4. Chi-Square CDF ---
  assertClose('Chi-Square CDF: x = 5.991, df = 2 -> 0.95', chiSquareCdf(5.991, 2), 0.95, 1e-3);
  assertClose('Chi-Square CDF: x = 3.841, df = 1 -> 0.95', chiSquareCdf(3.841, 1), 0.95, 1e-3);

  // --- 5. Snedecor's F CDF ---
  assertClose('F CDF: F = 3.340, df1 = 2, df2 = 28 -> 0.95', fCdf(3.340, 2, 28), 0.95, 2e-3);

  // --- 6. P-Value Calculations ---
  const zPVal = calculatePValue({
    distribution: 'z',
    statistic: 1.95996,
    tail: 'two_tailed',
    alpha: 0.05,
  });
  assertClose('P-Value: Z = 1.96 two-tailed -> 0.05', zPVal.pValue, 0.05, 1e-3);
  assertEqual('P-Value: Z = 1.96 significance at 0.05', zPVal.isSignificant, false);

  const zPValSig = calculatePValue({
    distribution: 'z',
    statistic: 2.15,
    tail: 'two_tailed',
    alpha: 0.05,
  });
  assertClose('P-Value: Z = 2.15 two-tailed -> 0.0315', zPValSig.pValue, 0.03155, 1e-3);
  assertEqual('P-Value: Z = 2.15 is significant at alpha 0.05', zPValSig.isSignificant, true);

  const tPValLeft = calculatePValue({
    distribution: 't',
    statistic: -2.064,
    df: 24,
    tail: 'left_tailed',
    alpha: 0.05,
  });
  assertClose('P-Value: t = -2.064 (df=24) left-tailed -> 0.025', tPValLeft.pValue, 0.025, 1e-3);
  assertEqual('P-Value: t = -2.064 is significant', tPValLeft.isSignificant, true);

  const chiPVal = calculatePValue({
    distribution: 'chisquare',
    statistic: 5.991,
    df: 2,
    tail: 'right_tailed',
    alpha: 0.05,
  });
  assertClose('P-Value: Chi2 = 5.991 (df=2) right-tailed -> 0.05', chiPVal.pValue, 0.05, 1e-3);

  // --- 7. Normal Distribution Calculator Module ---
  const normLess = calculateNormalDist({
    mode: 'less_than',
    mean: 100,
    sd: 15,
    x: 115,
  });
  assertClose('Normal Dist: P(X <= 115) with mu=100, sd=15 -> 0.8413', normLess.probability, 0.84134, 1e-3);
  assertClose('Normal Dist: z-score calculation -> 1.0', normLess.zScore ?? 0, 1.0, 1e-4);

  const normBetween = calculateNormalDist({
    mode: 'between',
    mean: 100,
    sd: 15,
    lowerBound: 85,
    upperBound: 115,
  });
  assertClose('Normal Dist: P(85 <= X <= 115) 1 SD range -> 0.6827', normBetween.probability, 0.68268, 1e-3);

  const normRev = calculateNormalDist({
    mode: 'inverse_percentile',
    mean: 100,
    sd: 15,
    percentile: 95,
  });
  assertClose('Normal Dist Reverse: 95th pct -> x = 124.673', normRev.xCalculated ?? 0, 124.6728, 1e-2);

  // --- 8. Standard Deviation Calculator Module ---
  const parsed1 = parseDatasetInput('10, 12, 15, 18, 21');
  assertEqual('Parser: parse comma-separated', parsed1.values.length, 5);

  const parsed2 = parseDatasetInput('10\n12\n 15   18, 21');
  assertEqual('Parser: mixed newlines/spaces/commas', parsed2.values.length, 5);

  const sdSample = calculateStandardDeviation(parsed1.values, 'sample');
  assertClose('Standard Deviation: sample mean -> 15.2', sdSample.mean, 15.2, 1e-4);
  assertClose('Standard Deviation: sample variance -> 19.7', sdSample.variance, 19.7, 1e-4);
  assertClose('Standard Deviation: sample SD -> 4.43847', sdSample.standardDeviation, 4.438468, 1e-4);

  const sdPop = calculateStandardDeviation(parsed1.values, 'population');
  assertClose('Standard Deviation: pop variance -> 15.76', sdPop.variance, 15.76, 1e-4);
  assertClose('Standard Deviation: pop SD -> 3.96989', sdPop.standardDeviation, 3.969887, 1e-4);

  const textbookData = [2, 4, 4, 4, 5, 5, 7, 9];
  const sdTextPop = calculateStandardDeviation(textbookData, 'population');
  assertClose('Textbook pop SD: [2,4,4,4,5,5,7,9] -> 2.0', sdTextPop.standardDeviation, 2.0, 1e-4);
  assertClose('Textbook pop variance: -> 4.0', sdTextPop.variance, 4.0, 1e-4);

  const sdTextSample = calculateStandardDeviation(textbookData, 'sample');
  assertClose('Textbook sample SD: -> 2.13809', sdTextSample.standardDeviation, 2.13809, 1e-4);
  assertClose('Textbook median: -> 4.5', sdTextSample.median, 4.5, 1e-4);
  assertClose('Textbook IQR: Q3(5.5)-Q1(4) -> 1.5', sdTextSample.iqr, 1.5, 1e-4);

  // --- 9. NEW: GPA & CGPA Calculator Engine ---
  const sampleCourses = [
    { id: '1', name: 'Math', credits: 3, grade: 'A' }, // 3 * 4.0 = 12
    { id: '2', name: 'Stats', credits: 3, grade: 'B+' }, // 3 * 3.3 = 9.9
    { id: '3', name: 'Bio', credits: 4, grade: 'A-' }, // 4 * 3.7 = 14.8
  ];
  const gpaResult = calculateSemesterGpa(sampleCourses, '4.0', 3.5, 30);
  assertClose('GPA Engine: Semester GPA -> 3.67', gpaResult.gpa, 3.67, 1e-2);
  assertEqual('GPA Engine: Total Credits -> 10', gpaResult.totalCredits, 10);
  assertClose('GPA Engine: Total Points -> 36.7', gpaResult.totalGradePoints, 36.7, 1e-2);
  // Cumulative CGPA: (30 * 3.5 + 36.7) / 40 = (105 + 36.7) / 40 = 141.7 / 40 = 3.5425
  assertClose('GPA Engine: Cumulative CGPA -> 3.5425', gpaResult.cumulativeCgpa ?? 0, 3.5425, 1e-3);
  assertEqual('GPA Engine: Academic Standing -> Honors', gpaResult.academicStanding.includes('Honors'), true);

  // --- 10. NEW: Grade & Final Exam Needed Calculator Engine ---
  const finalNeeded = calculateFinalExamNeeded({
    currentGrade: 78,
    targetGrade: 85,
    examWeight: 35,
  });
  // Needed = (85 - 78 * 0.65) / 0.35 = (85 - 50.7) / 0.35 = 34.3 / 0.35 = 98.0%
  assertClose('Final Grade Engine: Required score -> 98.0%', finalNeeded.requiredScore, 98.0, 1e-2);
  assertEqual('Final Grade Engine: Status -> challenging', finalNeeded.status, 'challenging');

  const finalGuaranteed = calculateFinalExamNeeded({
    currentGrade: 95,
    targetGrade: 80,
    examWeight: 10,
  });
  assertEqual('Final Grade Engine: Guaranteed status', finalGuaranteed.status, 'achieved');

  // --- 11. NEW: Two-Sample Student's T-Test Engine ---
  const tTestEqual = calculateTTest({
    type: 'independent_equal',
    tail: 'two_tailed',
    alpha: 0.05,
    m1: 10,
    sd1: 2,
    n1: 15,
    m2: 8,
    sd2: 2,
    n2: 15,
  });
  assertClose('Two-Sample t-Test: t-statistic -> 2.7386', tTestEqual.tStatistic, 2.7386, 1e-3);
  assertEqual('Two-Sample t-Test: df = 28', tTestEqual.df, 28);
  assertClose('Two-Sample t-Test: Cohen d -> 1.0', tTestEqual.cohensD, 1.0, 1e-3);
  assertEqual('Two-Sample t-Test: is significant at 0.05', tTestEqual.isSignificant, true);

  // --- 12. NEW: Confidence Interval Calculator Engine ---
  const ciMean = calculateConfidenceInterval({
    type: 'mean_z',
    confidenceLevel: 0.95,
    mean: 50,
    sd: 10,
    n: 36,
  });
  // SE = 10 / 6 = 1.6667. ME = 1.95996 * 1.6667 = 3.2666
  assertClose('Confidence Interval: Margin of Error -> 3.2666', ciMean.marginOfError, 3.2666, 1e-3);
  assertClose('Confidence Interval: Lower Bound -> 46.7334', ciMean.lowerBound, 46.7334, 1e-3);
  assertClose('Confidence Interval: Upper Bound -> 53.2666', ciMean.upperBound, 53.2666, 1e-3);

  // --- 13. NEW: Z-Score Calculator Engine ---
  const zScoreFwd = calculateZScore({
    mode: 'forward',
    x: 115,
    mean: 100,
    sd: 15,
  });
  assertClose('Z-Score Engine: Forward z -> 1.0', zScoreFwd.z, 1.0, 1e-4);
  assertClose('Z-Score Engine: Percentile -> 84.13%', zScoreFwd.percentile, 84.134, 1e-2);

  const zScoreRev = calculateZScore({
    mode: 'reverse',
    z: 2.0,
    mean: 100,
    sd: 15,
  });
  assertClose('Z-Score Engine: Reverse x -> 130', zScoreRev.x, 130.0, 1e-4);

  // --- 14. NEW: Descriptive Statistics Suite ---
  const descData = [10, 12, 15, 18, 21, 21, 25];
  const descStats = calculateDescriptiveStats(descData);
  assertClose('Descriptive Stats: Mean -> 17.4286', descStats.mean, 17.42857, 1e-3);
  assertEqual('Descriptive Stats: Median -> 18', descStats.median, 18);
  assertEqual('Descriptive Stats: Mode -> 21', descStats.mode[0], 21);
  assertEqual('Descriptive Stats: Mode Type -> unimodal', descStats.modeType, 'unimodal');
  assertEqual('Descriptive Stats: Min -> 10', descStats.min, 10);
  assertEqual('Descriptive Stats: Max -> 25', descStats.max, 25);
  assertEqual('Descriptive Stats: Range -> 15', descStats.range, 15);

  // --- 15. Mathematics: Safe Expression Evaluator ---
  const evaluator = new MathExpressionEvaluator('rad');
  assertClose('Math Evaluator: 25 * 4 + sqrt(81) -> 109', evaluator.evaluate('25 * 4 + sqrt(81)').value, 109, 1e-6);
  assertClose('Math Evaluator: (12 + 8) / 5 -> 4', evaluator.evaluate('(12 + 8) / 5').value, 4, 1e-6);
  assertClose('Math Evaluator: 2^5 + 3^2 -> 41', evaluator.evaluate('2^5 + 3^2').value, 41, 1e-6);
  assertClose('Math Evaluator: sin(pi / 2) -> 1', evaluator.evaluate('sin(pi / 2)').value, 1, 1e-6);
  assertClose('Math Evaluator: Factorial 5! -> 120', evaluator.evaluate('5!').value, 120, 1e-6);
  assertClose('Math Evaluator: log10(1000) -> 3', evaluator.evaluate('log10(1000)').value, 3, 1e-6);

  // Degree mode
  const degEval = new MathExpressionEvaluator('deg');
  assertClose('Math Evaluator Deg: sin(30) -> 0.5', degEval.evaluate('sin(30)').value, 0.5, 1e-6);

  // --- 16. Mathematics: Fraction Calculator ---
  const fAdd = calculateFractions({ numerator: 1, denominator: 3 }, { numerator: 1, denominator: 6 }, 'add');
  assertEqual('Fractions: 1/3 + 1/6 -> 1/2', fAdd.simplifiedString, '1/2');
  assertClose('Fractions: Decimal -> 0.5', fAdd.decimal, 0.5, 1e-6);

  const fDiv = calculateFractions({ numerator: 3, denominator: 4 }, { numerator: 2, denominator: 5 }, 'divide');
  assertEqual('Fractions: 3/4 ÷ 2/5 -> 15/8', fDiv.simplifiedString, '15/8');
  assertEqual('Fractions: Mixed -> 1 7/8', fDiv.mixedString, '1 7/8');

  // --- 17. Mathematics: Percentage Calculator ---
  const pOf = calculatePercentage('percent_of', 25, 200);
  assertClose('Percentage: 25% of 200 -> 50', pOf.primaryResult, 50, 1e-6);

  const pIs = calculatePercentage('is_what_percent', 35, 140);
  assertClose('Percentage: 35 is what % of 140 -> 25%', pIs.primaryResult, 25, 1e-6);

  const pChg = calculatePercentage('percent_change', 50, 75);
  assertClose('Percentage: 50 to 75 -> +50%', pChg.primaryResult, 50, 1e-6);

  const pRev = calculatePercentage('reverse_percent', 120, 20, 'increase');
  assertClose('Percentage Reverse: 120 after +20% -> 100', pRev.primaryResult, 100, 1e-6);

  // --- 18. Mathematics: Ratio & Proportion ---
  const rSimp = simplifyRatio(12, 18);
  assertEqual('Ratio: 12:18 simplified -> 2 : 3', rSimp.ratioString, '2 : 3');

  const propSolve = solveProportion(3, 4, 15, null);
  assertClose('Proportion: 3/4 = 15/x -> x=20', propSolve.solvedValue, 20, 1e-6);

  // --- 19. Converters Engine ---
  const lenConv = convertUnits('length', 'm', 'ft', 10);
  assertClose('Converter: 10 meters -> 32.8084 feet', lenConv.result, 32.80839895, 1e-4);

  const tempConv = convertUnits('temperature', 'c', 'f', 100);
  assertClose('Converter: 100 C -> 212 F', tempConv.result, 212, 1e-4);

  const dataConv = convertUnits('data', 'mb', 'kb', 2);
  assertClose('Converter: 2 MB -> 2048 KB', dataConv.result, 2048, 1e-4);

  // --- 20. Date & Time Engine ---
  const age = calculateAge('2000-01-01', '2025-01-01');
  assertEqual('Age: 2000-01-01 to 2025-01-01 -> 25 years', age.years, 25);
  assertEqual('Age: months -> 0', age.months, 0);

  const dateDiff = calculateDateDifference('2024-01-01', '2024-01-08');
  assertEqual('Date Difference: Total days -> 7', dateDiff.totalDays, 7);
  assertEqual('Date Difference: Business days -> 5', dateDiff.businessDays, 5);

  const duration = calculateTimeDuration('22:30', '02:00');
  assertEqual('Time Duration: 22:30 to 02:00 -> 3 hours', duration.hours, 3);
  assertEqual('Time Duration: minutes -> 30', duration.minutes, 30);
  assertEqual('Time Duration: crossed midnight', duration.crossedMidnight, true);

  // --- 21. Probability: Binomial, Poisson, Bayes ---
  const binom = calculateBinomial(10, 0.5, 5);
  assertClose('Binomial: n=10, p=0.5, k=5 -> 0.24609', binom.exactProbability, 0.24609375, 1e-4);
  assertClose('Binomial: Mean -> 5', binom.mean, 5, 1e-6);
  assertClose('Binomial: Variance -> 2.5', binom.variance, 2.5, 1e-6);

  const pois = calculatePoisson(4, 4);
  assertClose('Poisson: lambda=4, k=4 -> 0.19536', pois.exactProbability, 0.1953668, 1e-4);

  const bayes = calculateBayes(0.01, 0.95, 0.05);
  // P(D) = 0.01, P(+|D) = 0.95, P(+|~D) = 0.05 -> P(D|+) = 0.0095 / (0.0095 + 0.0495) = 0.1610
  assertClose('Bayes Theorem: Posterior P(Disease | +) -> ~0.1610', bayes.posteriorAGivenB, 0.1610169, 1e-3);

  // --- 22. Statistics & Research: Correlation & Regression ---
  const sampleCorrPoints = [
    { x: 1, y: 2 },
    { x: 2, y: 3 },
    { x: 3, y: 5 },
    { x: 4, y: 4 },
    { x: 5, y: 6 },
  ];
  const corr = calculateCorrelationRegression(sampleCorrPoints);
  assertClose('Correlation r: -> 0.9', corr.r, 0.9, 1e-4);
  assertClose('Correlation R²: -> 0.81', corr.rSquared, 0.81, 1e-4);
  assertClose('Regression Slope: -> 0.9', corr.slope, 0.9, 1e-4);
  assertClose('Regression Intercept: -> 1.3', corr.intercept, 1.3, 1e-4);

  // --- 23. Statistics & Research: One-Way ANOVA ---
  const anovaGroups = [
    { name: 'Group A', values: [2, 3, 7, 2, 6] },
    { name: 'Group B', values: [10, 8, 7, 5, 10] },
    { name: 'Group C', values: [10, 13, 14, 13, 15] },
  ];
  const anova = calculateOneWayAnova(anovaGroups);
  assertEqual('ANOVA: k -> 3', anova.k, 3);
  assertEqual('ANOVA: dfBetween -> 2', anova.dfBetween, 2);
  assertEqual('ANOVA: dfWithin -> 12', anova.dfWithin, 12);
  assertClose('ANOVA: F-statistic -> 22.59', anova.fStatistic, 22.59259, 1e-2);
  assertEqual('ANOVA: isSignificant at 0.05 -> true', anova.isSignificant, true);

  // --- 24. Statistics & Research: Chi-Square Test of Independence ---
  const contingencyTable = [
    [20, 30],
    [30, 15],
  ];
  const chiRes = calculateChiSquareIndependence(contingencyTable);
  assertEqual('Chi-Square: df -> 1', chiRes.df, 1);
  assertEqual('Chi-Square: totalN -> 95', chiRes.totalN, 95);
  assertClose('Chi-Square: statistic -> 6.756', chiRes.chiSquare, 6.75556, 1e-2);
  assertClose('Chi-Square: Cramérs V -> 0.267', chiRes.cramersV, 0.26667, 1e-2);

  // --- 25. Research: Sample Size & Power ---
  const sampleMeans = calculateSampleSizeTwoMeans(0.5, 0.05, 0.80);
  assertEqual('Sample Size Means: Cohen d=0.5, power=0.8 -> 63 per group', sampleMeans.nPerGroup, 63);
  assertEqual('Sample Size Means: Total N -> 126', sampleMeans.totalN, 126);

  const surveySample = calculateSurveySampleSize(0.95, 0.05, 0.50);
  assertEqual('Survey Sample Size: 95% CI, 5% margin -> 385', surveySample.requiredSample, 385);

  // --- 26. Icon Registry & Catalog Completeness Audit (29 calculators + 9 hubs) ---
  assertEqual('Catalog Count: exactly 29 calculators', CALCULATOR_CATALOG.length, 29);
  assertEqual('Category Hubs Count: exactly 9 hubs', CATEGORY_HUBS.length, 9);
  const catalogPaths = new Set(CALCULATOR_CATALOG.map((c) => c.path));
  assertEqual('Catalog Paths: all 29 unique', catalogPaths.size, 29);

  for (const item of CALCULATOR_CATALOG) {
    const iconDef = TOOL_ICON_MAP[item.id];
    assertEqual(`Icon Registry: '${item.id}' exists and has icon`, Boolean(iconDef && iconDef.icon), true);
  }

  // --- 27. Exact Inverse Student-t Quantiles & Dynamic CI/T-Test ---
  assertClose('Inverse t CDF: df=1, p=0.975 (Cauchy) -> 12.7062', inverseTCdf(0.975, 1), 12.7062, 1e-2);
  assertClose('Inverse t CDF: df=2, p=0.975 -> 4.3027', inverseTCdf(0.975, 2), 4.30265, 1e-3);
  assertClose('Inverse t CDF: df=5, p=0.975 -> 2.5706', inverseTCdf(0.975, 5), 2.57058, 1e-3);
  assertClose('Inverse t CDF: df=24, p=0.975 -> 2.0639', inverseTCdf(0.975, 24), 2.0639, 1e-3);
  assertClose('Inverse t CDF: df=1000, p=0.975 -> ~1.9623', inverseTCdf(0.975, 1000), 1.96234, 1e-3);

  const ciSmallT = calculateConfidenceInterval({
    type: 'mean_t',
    confidenceLevel: 0.90,
    mean: 20,
    sd: 4,
    n: 6, // df=5, t*(0.95, 5)=2.01505
  });
  assertClose('CI Small t: t* critical (90%, df=5) -> 2.015', ciSmallT.criticalValue, 2.01505, 1e-3);

  const pairedRaw = calculateTTest({
    type: 'paired',
    tail: 'two_tailed',
    alpha: 0.01,
    pairedObservations: [
      { before: 120, after: 112 },
      { before: 132, after: 121 },
      { before: 128, after: 120 },
      { before: 140, after: 129 },
      { before: 118, after: 113 },
    ],
  });
  assertEqual('Paired T-Test: df = 4', pairedRaw.df, 4);
  assertEqual('Paired T-Test: 99% CI label', pairedRaw.confidenceLevelPercent, 99);
  assertEqual('Paired T-Test: positive difference -> 8.6', Number(pairedRaw.meanDifference.toFixed(1)), 8.6);

  let pairedZeroThrown = false;
  try {
    calculateTTest({
      type: 'paired',
      tail: 'two_tailed',
      alpha: 0.05,
      meanDiff: 5,
      sdDiff: 0,
      nPaired: 10,
    });
  } catch {
    pairedZeroThrown = true;
  }
  assertEqual('Paired T-Test: rejects zero variance', pairedZeroThrown, true);

  // --- 28. Correlation Prediction & Slope CI ---
  const predInside = predictRegressionValue(corr, 3);
  assertClose('Regression Predict y(3) -> 4.0', predInside.predictedY, 4.0, 1e-4);
  assertEqual('Regression Predict x=3 inside domain', predInside.isExtrapolation, false);
  const predOutside = predictRegressionValue(corr, 10);
  assertEqual('Regression Predict x=10 extrapolation flagged', predOutside.isExtrapolation, true);
  assertEqual('Correlation slope CI brackets slope', corr.slopeCiLower < corr.slope && corr.slope < corr.slopeCiUpper, true);

  // --- 29. Strict Date/Time Edge Cases & Leap Year Policy ---
  const feb29Mar1 = calculateAge('2000-02-29', '2025-02-28', 'march1');
  assertEqual('Feb 29 birthday on Feb 28 (March 1 rule) -> 24', feb29Mar1.years, 24);
  const feb29Feb28 = calculateAge('2000-02-29', '2025-02-28', 'feb28');
  assertEqual('Feb 29 birthday on Feb 28 (Feb 28 rule) -> 25y 0m 0d', feb29Feb28.years === 25 && feb29Feb28.months === 0 && feb29Feb28.days === 0, true);
  const feb29Mar1OnMar1 = calculateAge('2000-02-29', '2025-03-01', 'march1');
  assertEqual('Feb 29 birthday on Mar 1 (March 1 rule) -> 25y 0m 0d', feb29Mar1OnMar1.years === 25 && feb29Mar1OnMar1.months === 0 && feb29Mar1OnMar1.days === 0, true);
  const feb29Feb28OnMar1 = calculateAge('2000-02-29', '2025-03-01', 'feb28');
  assertEqual('Feb 29 birthday on Mar 1 (Feb 28 rule) -> 25y 0m 1d', feb29Feb28OnMar1.years === 25 && feb29Feb28OnMar1.months === 0 && feb29Feb28OnMar1.days === 1, true);

  let invalidDateRejected = false;
  try {
    calculateAge('2025-02-29', '2026-01-01');
  } catch {
    invalidDateRejected = true;
  }
  assertEqual('Date Engine: rejects impossible 2025-02-29', invalidDateRejected, true);

  let invalidTimeRejected = false;
  try {
    calculateTimeDuration('25:10', '02:00');
  } catch {
    invalidTimeRejected = true;
  }
  assertEqual('Time Engine: rejects 25:10', invalidTimeRejected, true);

  // --- 30. CSV Formula Injection Security ---
  assertEqual('CSV Safe: =CMD() prefixed with apostrophe', sanitizeCsvCell('=CMD()'), "'=CMD()");
  assertEqual('CSV Safe: +1+1 prefixed with apostrophe', sanitizeCsvCell('+1+1'), "'+1+1");
  assertEqual('CSV Safe: negative number -12.5 unmangled', sanitizeCsvCell('-12.5'), '-12.5');
  assertEqual('CSV Safe: buildSafeCsv BOM header', buildSafeCsv(['A'], [['=1']]).startsWith('\uFEFF'), true);

  // --- 31. Health: BMI & Calorie/TDEE ---
  const bmiMetric = calculateBmi({ unitSystem: 'metric', weightKg: 70, heightCm: 175 });
  assertClose('BMI Metric (70kg, 175cm) -> 22.857', bmiMetric.bmi, 22.8571, 1e-3);
  assertEqual('BMI WHO Global Healthy Weight', bmiMetric.category, 'Healthy Weight');
  const bmiAsian = calculateBmi({
    unitSystem: 'metric',
    weightKg: 72,
    heightCm: 175,
    standardRegion: 'asian_pacific',
  });
  // BMI = 23.51 -> Asia-Pacific Overweight
  assertEqual('BMI Asia-Pacific >= 23.0 -> Overweight', bmiAsian.category, 'Overweight (At Risk)');

  const tdeeRes = calculateTdee({
    equation: 'mifflin_st_jeor',
    unitSystem: 'metric',
    sex: 'male',
    age: 30,
    weightKg: 80,
    heightCm: 180,
    activityLevel: 'moderate',
  });
  // BMR = 10*80 + 6.25*180 - 5*30 + 5 = 800 + 1125 - 150 + 5 = 1780; TDEE = 1780 * 1.55 = 2759
  assertClose('TDEE Mifflin Male BMR -> 1780', tdeeRes.bmr, 1780, 1e-3);
  assertClose('TDEE Moderate Activity -> 2759', tdeeRes.tdee, 2759, 1e-3);

  // --- 32. Finance: Compound Interest & Loan Amortization ---
  const compMonthly = calculateCompoundInterest({
    principal: 10000,
    annualRatePercent: 6,
    years: 10,
    compoundingPerYear: 12,
    periodicContribution: 0,
    contributionFrequency: 12,
  });
  // 10000 * (1 + 0.06/12)^120 = 18193.9673
  assertClose('Compound Interest (10k, 6%, 10y monthly) -> 18193.97', compMonthly.finalBalance, 18193.97, 0.05);

  const compDailyInf = calculateCompoundInterest({
    principal: 1000,
    annualRatePercent: 5,
    years: 5,
    compoundingPerYear: 365,
    periodicContribution: 0,
    contributionFrequency: 12,
    annualInflationPercent: 2,
  });
  // 1000 * (1 + 0.05/365)^(365*5) = 1284.003
  assertClose('Compound Interest Daily -> 1284.00', compDailyInf.finalBalance, 1284.0, 0.1);
  assertEqual('Compound Interest Real < Nominal under 2% inflation', compDailyInf.realFinalBalance < compDailyInf.finalBalance, true);

  const loanStd = calculateLoanAmortization({
    principal: 200000,
    annualInterestRatePercent: 6,
    termYears: 30,
  });
  // Standard $200k @ 6% 30y -> $1,199.10/mo
  assertClose('Loan 200k @ 6% 30y monthly -> 1199.10', loanStd.scheduledPayment, 1199.1, 0.05);

  const loanZeroApr = calculateLoanAmortization({
    principal: 12000,
    annualInterestRatePercent: 0,
    termYears: 2,
  });
  assertClose('Loan 0% APR 12k / 24m -> 500.00', loanZeroApr.scheduledPayment, 500.0, 1e-4);
  assertClose('Loan 0% APR total interest -> 0', loanZeroApr.totalInterestActual, 0, 1e-4);

  // --- 33. Probability & BigInt Combinatorics ---
  const probRes = calculateTwoEventProbability({
    pA: 0.5,
    pB: 0.4,
    mode: 'intersection',
    pIntersection: 0.2,
  });
  assertClose('Two-Event Prob Union -> 0.7', probRes.pUnion, 0.7, 1e-6);
  assertEqual('Two-Event Independence detected (0.5*0.4 = 0.2)', probRes.isIndependent, true);
  assertClose('Two-Event P(A|B) -> 0.5', probRes.pAGivenB ?? 0, 0.5, 1e-6);

  const combRes = calculateCombinatorics(20, 5);
  assertEqual('Combinatorics C(20,5) -> 15,504', combRes.combinationsExact, '15,504');
  assertEqual('Combinatorics P(20,5) -> 1,860,480', combRes.permutationsExact, '1,860,480');

  // --- 34. Odds Ratio, Risk Ratio & Two-Sided Fisher Exact ---
  const orRes = calculateOddsAndRiskRatio({ a: 34, b: 66, c: 14, d: 86, alpha: 0.05 });
  // OR = (34*86)/(66*14) = 2924/924 = 3.1645; RR = (0.34)/(0.14) = 2.4286
  assertClose('Odds Ratio -> 3.1645', orRes.oddsRatio, 3.1645, 1e-3);
  assertClose('Risk Ratio -> 2.4286', orRes.riskRatio, 2.4286, 1e-3);
  assertEqual('Odds Ratio zero-cell note null for non-zero cells', orRes.haldaneAnscombeApplied, false);

  const orZero = calculateOddsAndRiskRatio({ a: 0, b: 10, c: 5, d: 10 });
  assertEqual('Odds Ratio Haldane-Anscombe triggered on 0 cell', orZero.haldaneAnscombeApplied, true);
  assertEqual('Odds Ratio Fisher exact p in [0,1]', orZero.fisherExactPValue >= 0 && orZero.fisherExactPValue <= 1, true);

  // --- 35. Cronbach's Alpha & Reverse Coding ---
  const parsedMatrix = parseItemResponseMatrix(
    'Q1,Q2,Q3_neg\n5,5,1\n4,4,2\n2,2,4\n1,1,5\n3,3,3\n4,5,NA',
    true
  );
  const alphaRes = calculateCronbachAlpha({
    headers: parsedMatrix.headers,
    rows: parsedMatrix.rows,
    reversedItemIndices: [2],
    reverseScaleMin: 1,
    reverseScaleMax: 5,
  });
  assertEqual('Cronbach Listwise excludes 1 missing row -> 5 valid', alphaRes.nValidRespondents, 5);
  assertEqual('Cronbach high consistency after reverse-coding Q3_neg (> 0.99)', alphaRes.rawAlpha > 0.99, true);

  // --- 36. Smart Calculator Search (Intent Synonyms, Typo Tolerance, Filtering) ---
  const spreadHits = searchCalculators('how spread out is my data');
  assertEqual('Search "how spread out is my data" -> standard-deviation #1', spreadHits[0]?.item.id, 'standard-deviation');
  const sigHits = searchCalculators('statistical significance');
  assertEqual('Search "statistical significance" -> p-value #1', sigHits[0]?.item.id, 'p-value');
  const typoHits = searchCalculators('regresion');
  assertEqual('Search typo "regresion" -> correlation-regression', typoHits[0]?.item.id, 'correlation-regression');
  const alphaHits = searchCalculators('likert reliability');
  assertEqual('Search "likert reliability" -> cronbach-alpha-calculator', alphaHits[0]?.item.id, 'cronbach-alpha-calculator');
  const finOnly = searchCalculators('payment', 'Finance');
  assertEqual('Search category filter Finance returns only Finance tools', finOnly.every((m) => m.item.category === 'Finance'), true);
  assertEqual('Catalog has 29 unique paths', new Set(CALCULATOR_CATALOG.map((c) => c.path)).size, 29);

  // --- 37. Analytics Environment Separation ---
  assertEqual('Analytics allows statmetric.org', isProductionAnalyticsHost('statmetric.org'), true);
  assertEqual('Analytics allows www.statmetric.org', isProductionAnalyticsHost('www.statmetric.org'), true);
  assertEqual('Analytics blocks localhost', isProductionAnalyticsHost('localhost'), false);
  assertEqual('Analytics blocks 127.0.0.1', isProductionAnalyticsHost('127.0.0.1'), false);
  assertEqual('Analytics blocks *.vercel.app preview', isProductionAnalyticsHost('statmetric-git-main.vercel.app'), false);
  assertEqual('Analytics blocks *.run.app dev preview', isProductionAnalyticsHost('ais-dev-example.run.app'), false);

  // --- 38. Product Excellence & Numerical Stability Regression Suite ---
  // Extreme tail precision (no A&S 1.5e-7 cancellation)
  assertClose('Normal CDF extreme tail z = -6 -> 9.865876e-10', normalCdf(-6), 9.86587645e-10, 1e-12);
  assertClose('erfc(4) -> 1.541726e-8', erfc(4), 1.54172579e-8, 1e-11);

  // Log-space F PDF & t PDF (no Infinity/Infinity = NaN overflow for large df)
  const fPdfLarge = fPdf(1.0, 100, 200);
  assertEqual('F PDF large df (100, 200) is finite and positive', Number.isFinite(fPdfLarge) && fPdfLarge > 0, true);
  assertClose('F PDF (1.0, 100, 200) matches reference ~2.3016', fPdfLarge, 2.3016, 1e-2);
  const tPdfLarge = tPdf(2.0, 2000);
  assertClose('t PDF large df (t=2, df=2000) -> ~normalPdf(2)=0.053991', tPdfLarge, 0.053991, 1e-4);

  // Log-space Binomial stability & boundaries
  const binom500 = calculateBinomial(500, 0.5, 250);
  assertClose('Binomial n=500, p=0.5, k=250 -> 0.035665', binom500.exactProbability, 0.0356646, 1e-4);
  assertEqual('Binomial boundary p=0, k=0 -> 1', calculateBinomial(10, 0, 0).exactProbability, 1);
  assertEqual('Binomial boundary p=1, k=10 -> 1', calculateBinomial(10, 1, 10).exactProbability, 1);

  // Odds Ratio zero-cell consistency (RR stays strictly inside its Woolf CI when b=0 or d=0)
  const orZeroB = calculateOddsAndRiskRatio({ a: 10, b: 0, c: 5, d: 10 });
  assertEqual(
    'Odds Ratio b=0: Haldane-Anscombe RR lies strictly inside [rrCiLower, rrCiUpper]',
    orZeroB.riskRatio > orZeroB.rrCiLower && orZeroB.riskRatio < orZeroB.rrCiUpper,
    true
  );

  // No double operator 'p = <' in t-test or p-value interpretations
  const extremeT = calculateTTest({
    type: 'independent_equal',
    tail: 'two_tailed',
    alpha: 0.05,
    m1: 100,
    sd1: 1,
    n1: 30,
    m2: 0,
    sd2: 1,
    n2: 30,
  });
  assertEqual('T-test interpretation has no "= <" double operator', extremeT.interpretation.includes('= <'), false);
  const extremeP = calculatePValue({ distribution: 'z', statistic: 10, tail: 'two_tailed', alpha: 0.05 });
  assertEqual('P-value interpretation has no "= <" double operator', extremeP.interpretation.includes('= <'), false);

  // Chi-Square rejects zero row/column totals & invalid alpha
  let chiZeroRowRejected = false;
  try {
    calculateChiSquareIndependence([
      [0, 0],
      [5, 5],
    ]);
  } catch {
    chiZeroRowRejected = true;
  }
  assertEqual('Chi-Square rejects all-zero row total', chiZeroRowRejected, true);

  // Cronbach's alpha k=2 returns NaN for alphaIfDeleted & negative avgR guards standardizedAlpha
  const alpha2 = calculateCronbachAlpha({
    headers: ['Q1', 'Q2'],
    rows: [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
    ],
  });
  assertEqual('Cronbach k=2 alphaIfDeleted is NaN (undefined for 1 item)', Number.isNaN(alpha2.itemDiagnostics[0].alphaIfDeleted), true);

  // Unequal-variance items with r = -1 have raw totalVar > 0 but stdDenom = 1 + (k-1)*avgR = 0
  const alphaNeg = calculateCronbachAlpha({
    headers: ['Q1', 'Q2'],
    rows: [
      [1, 0],
      [0, 10],
      [1, 0],
      [0, 10],
    ],
  });
  assertEqual('Cronbach strongly negative avgR yields NaN standardizedAlpha (no sign flip)', Number.isNaN(alphaNeg.standardizedAlpha), true);
  assertEqual('Cronbach APA report avoids literal NaN', alphaNeg.apaReport.includes('NaN'), false);

  // Confidence interval proportion bounds stay in [0, 1]
  const ciPropEdge = calculateConfidenceInterval({
    type: 'proportion',
    confidenceLevel: 0.95,
    successes: 1,
    sampleSize: 20,
  });
  assertEqual('Proportion CI lower bound clamped >= 0', ciPropEdge.lowerBound >= 0, true);
  assertEqual('Proportion CI upper bound clamped <= 1', ciPropEdge.upperBound <= 1, true);

  // ANOVA & Correlation finite/alpha validation
  let anovaBadAlpha = false;
  try {
    calculateOneWayAnova(
      [
        { name: 'A', values: [1, 2, 3] },
        { name: 'B', values: [4, 5, 6] },
      ],
      1.5
    );
  } catch {
    anovaBadAlpha = true;
  }
  assertEqual('ANOVA rejects alpha > 1', anovaBadAlpha, true);

  let corrInfRejected = false;
  try {
    calculateCorrelationRegression([
      { x: 1, y: 2 },
      { x: Infinity, y: 3 },
      { x: 3, y: 4 },
    ]);
  } catch {
    corrInfRejected = true;
  }
  assertEqual('Correlation rejects Infinity observation', corrInfRejected, true);

  // Clean Unicode formulas (no raw LaTeX backslashes returned by engines)
  const sampleFormulas = [
    extremeT.formula,
    extremeP.formula,
    orZeroB.formula,
    alpha2.formula,
    ciPropEdge.formula,
    sampleMeans.formula,
    surveySample.formula,
    zScoreFwd.formula,
    probRes.formula,
    compMonthly.formula,
    loanStd.formula,
    bmiMetric.formula,
    tdeeRes.formula,
    pOf.formula,
    finalNeeded.formula,
    propSolve.formattedFormula,
  ];
  assertEqual(
    'Engine formulas contain zero raw LaTeX backslashes',
    sampleFormulas.every((f) => !/\\(frac|text|bar|sqrt|quad|pm|cdot|cup|cap|mid|alpha|beta|sum|left|right)/.test(f)),
    true
  );

  // --- Phase 2: Statistical Interpretation Accuracy Regression Tests ---
  const ciMeanCheck = calculateConfidenceInterval({
    type: 'mean_t',
    mean: 100,
    sd: 15,
    n: 25,
    confidenceLevel: 0.95,
  });
  assertEqual(
    'CI Mean interpretation uses frequentist procedure wording',
    ciMeanCheck.interpretation.includes('repeated random samples') &&
      ciMeanCheck.interpretation.includes('population mean') &&
      !ciMeanCheck.interpretation.includes('We are 95% confident that the true population parameter lies'),
    true
  );
  const ciPropCheck = calculateConfidenceInterval({
    type: 'proportion',
    successes: 60,
    sampleSize: 100,
    confidenceLevel: 0.95,
  });
  assertEqual(
    'CI Proportion interpretation names population proportion and Wald condition',
    ciPropCheck.interpretation.includes('population proportion') &&
      ciPropCheck.interpretation.includes('Wald normal approximation'),
    true
  );

  const pSigCheck = calculatePValue({ distribution: 'z', statistic: 3.1, tail: 'two_tailed', alpha: 0.05 });
  assertEqual(
    'P-Value significant interpretation notes practical importance distinction',
    pSigCheck.interpretation.includes('does not measure practical importance') &&
      pSigCheck.interpretation.includes('model assumptions hold'),
    true
  );
  const pNonSigCheck = calculatePValue({ distribution: 'z', statistic: 0.5, tail: 'two_tailed', alpha: 0.05 });
  assertEqual(
    'P-Value non-significant interpretation notes it does not prove H0',
    pNonSigCheck.interpretation.includes('does not prove that H₀ is true'),
    true
  );

  const tNonSigCheck = calculateTTest({
    type: 'independent_welch',
    tail: 'two_tailed',
    m1: 10,
    sd1: 5,
    n1: 20,
    m2: 10.5,
    sd2: 5,
    n2: 20,
    alpha: 0.05,
  });
  assertEqual(
    'T-Test non-significant interpretation includes CI and non-proof caveat',
    tNonSigCheck.interpretation.includes('CI [') &&
      tNonSigCheck.interpretation.includes('nor does it prove that the population means are equal'),
    true
  );

  const tSigCheck = calculateTTest({
    type: 'independent_welch',
    tail: 'two_tailed',
    m1: 20,
    sd1: 4,
    n1: 30,
    m2: 10,
    sd2: 4,
    n2: 30,
    alpha: 0.05,
  });
  assertEqual(
    'T-Test significant interpretation includes CI and practical meaning prompt',
    tSigCheck.interpretation.includes('CI [') &&
      tSigCheck.interpretation.includes('practically meaningful difference'),
    true
  );

  // --- Phase 3: Search, Edge-Case, Assumption & Numerical Stability Regressions ---
  const avgIds = searchCalculators('average').map((m) => m.item.id);
  assertEqual('Search "average" returns descriptive-statistics & excludes date-calculator', avgIds.includes('descriptive-statistics') && !avgIds.includes('date-calculator'), true);

  const mortgageIds = searchCalculators('mortgage').map((m) => m.item.id);
  assertEqual('Search "mortgage" puts loan-calculator first & excludes date-calculator', mortgageIds[0] === 'loan-calculator' && !mortgageIds.includes('date-calculator'), true);

  const seIds = searchCalculators('standard error').map((m) => m.item.id);
  assertEqual('Search "standard error" excludes scientific-calculator', !seIds.includes('scientific-calculator'), true);

  const zIds = searchCalculators('zscore').map((m) => m.item.id);
  assertEqual('Search "zscore" ranks z-score first', zIds[0] === 'z-score', true);

  const sciRatio = simplifyRatio(1e-5, 2e-5);
  assertEqual('simplifyRatio handles scientific notation (1e-5 : 2e-5 -> 1 : 2)', sciRatio.ratioString, '1 : 2');

  let ratioNanThrew = false;
  try { simplifyRatio(NaN, 2); } catch { ratioNanThrew = true; }
  assertEqual('simplifyRatio rejects NaN', ratioNanThrew, true);

  let propZeroDenomThrew = false;
  try { solveProportion(null, 0, 3, 4); } catch { propZeroDenomThrew = true; }
  assertEqual('solveProportion rejects zero denominator B when solving for A', propZeroDenomThrew, true);

  let fracDecimalThrew = false;
  try { simplifyFraction(1.5, 3); } catch { fracDecimalThrew = true; }
  assertEqual('simplifyFraction rejects non-integer decimal input', fracDecimalThrew, true);

  let fracArithDecimalThrew = false;
  try { calculateFractions({ numerator: 1.5, denominator: 2 }, { numerator: 1, denominator: 2 }, 'add'); } catch { fracArithDecimalThrew = true; }
  assertEqual('calculateFractions rejects non-integer decimal input', fracArithDecimalThrew, true);

  let belowAbsZeroC = false;
  try { convertUnits('temperature', 'c', 'k', -300); } catch { belowAbsZeroC = true; }
  assertEqual('convertUnits rejects temperature below absolute zero (-300 °C)', belowAbsZeroC, true);

  let belowAbsZeroK = false;
  try { convertUnits('temperature', 'k', 'c', -1); } catch { belowAbsZeroK = true; }
  assertEqual('convertUnits rejects negative Kelvin (-1 K)', belowAbsZeroK, true);

  const absZeroExact = convertUnits('temperature', 'c', 'k', -273.15);
  assertClose('convertUnits allows exact absolute zero (-273.15 °C = 0 K)', absZeroExact.result, 0, 1e-9);

  let unitNanThrew = false;
  try { convertUnits('length', 'm', 'km', NaN); } catch { unitNanThrew = true; }
  assertEqual('convertUnits rejects NaN value', unitNanThrew, true);

  assertEqual('getGradePoints rejects partial garbage numeric string "3.5xyz"', getGradePoints('3.5xyz', '4.0'), 0);
  const gpaNegPrior = calculateSemesterGpa([{ id: '1', name: 'Math', credits: 3, grade: 'A' }], '4.0', 3.0, -10);
  assertEqual('calculateSemesterGpa ignores negative prior credits', gpaNegPrior.cumulativeCgpa === undefined, true);

  let negWeightThrew = false;
  try { calculateWeightedGrade([{ id: '1', name: 'HW', weight: -10, score: 90 }]); } catch { negWeightThrew = true; }
  assertEqual('calculateWeightedGrade rejects negative category weight', negWeightThrew, true);

  const finalExactZero = calculateFinalExamNeeded({ currentGrade: 100, targetGrade: 70, examWeight: 30 });
  assertEqual('calculateFinalExamNeeded boundary wording uses meets or exceeds', finalExactZero.advice.includes('meets or exceeds'), true);

  const chiSparse = calculateChiSquareIndependence([[1, 2], [2, 1]]);
  assertEqual('Chi-Square flags sparse expected counts (Cochran warning)', chiSparse.assumptionWarning !== null && chiSparse.minExpected < 5, true);

  const chiBalanced = calculateChiSquareIndependence([[30, 20], [20, 30]]);
  assertEqual('Chi-Square balanced table has no Cochran warning', chiBalanced.assumptionWarning === null, true);

  const pChiLeftTwoTail = calculatePValue({ distribution: 'chisquare', statistic: 1.0, df: 10, tail: 'two_tailed', alpha: 0.05 });
  const shadedLow = pChiLeftTwoTail.curvePoints.some((pt) => pt.x <= 1.0 && pt.inTail);
  const shadedHigh = pChiLeftTwoTail.curvePoints.some((pt) => pt.x > 1.0 && pt.inTail);
  assertEqual('Two-tailed Chi-Square left-side stat shades lower tail', shadedLow && !shadedHigh, true);

  const lowAprLoan = calculateLoanAmortization({ principal: 10000, annualInterestRatePercent: 0.001, termYears: 5 });
  assertClose('Loan amortization stable at tiny APR (0.001%)', lowAprLoan.scheduledPayment, 166.6709, 0.01);

  const total = results.length;
  const passed = results.filter((r) => r.passed).length;

  return { total, passed, results };
}

// Standalone execution runner if invoked via tsx
const suite = runStatisticalTests();
console.log(`\n=== STATMETRIC V2 BENCHMARK & ALGORITHM SUITE ===`);
console.log(`Passed: ${suite.passed} / ${suite.total} test cases (${((suite.passed / suite.total) * 100).toFixed(1)}%)\n`);

const failures = suite.results.filter((r) => !r.passed);
if (failures.length > 0) {
  console.error('Failed benchmarks:');
  failures.forEach((f) => {
    console.error(`- ${f.name}: Expected ${f.expected}, got ${f.actual} (delta: ${f.delta})`);
  });
  process.exit(1);
} else {
  console.log('All statistical, educational, and research benchmarks passed with 100% precision!');
}
