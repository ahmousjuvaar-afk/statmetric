import { useState, useMemo } from 'react';
import { SeoHead } from '../components/SeoHead';
import { ToolIcon } from '../components/ToolIcon';
import { StepsExplanation } from '../components/StepsExplanation';
import { LearnVerifyBox } from '../components/LearnVerifyBox';
import { NextStepCard } from '../components/NextStepCard';
import { FaqAccordion } from '../components/FaqAccordion';
import {
  calculateTdee,
  ACTIVITY_LEVELS,
  ActivityLevel,
  BiologicalSex,
  TdeeEquation,
} from '../lib/health/tdee';
import { trackClarityEvent } from '../lib/analytics/clarity';
import { AlertTriangle, RotateCcw, Info } from 'lucide-react';

const TDEE_FAQS = [
  {
    question: 'What is the difference between BMR and TDEE?',
    answer:
      'Basal Metabolic Rate (BMR) estimates calories burned strictly at complete rest to sustain breathing, circulation, and organs. Total Daily Energy Expenditure (TDEE) multiplies BMR by your physical activity multiplier to estimate total maintenance calories.',
  },
  {
    question: 'Should I choose Mifflin-St Jeor or Katch-McArdle?',
    answer:
      'Mifflin-St Jeor is the standard validated clinical formula when body fat percentage is unknown. If you know your body fat percentage accurately (e.g., via DEXA), Katch-McArdle incorporates Lean Body Mass directly.',
  },
  {
    question: 'How accurate are predictive TDEE formulas?',
    answer:
      'Even validated clinical equations estimate individual resting energy expenditure within roughly ±10% on average. Track weekly weight trends and intake over 2–3 weeks to calibrate your true maintenance.',
  },
];

export function TdeeCalcPage() {
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');
  const [sex, setSex] = useState<BiologicalSex>('male');
  const [ageStr, setAgeStr] = useState('');
  const [weightKgStr, setWeightKgStr] = useState('');
  const [heightCmStr, setHeightCmStr] = useState('');
  const [weightLbsStr, setWeightLbsStr] = useState('');
  const [heightFeetStr, setHeightFeetStr] = useState('');
  const [heightInchesStr, setHeightInchesStr] = useState('');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate');
  const [equation, setEquation] = useState<TdeeEquation>('mifflin_st_jeor');
  const [bodyFatStr, setBodyFatStr] = useState('');

  const hasInputs =
    ageStr.trim() !== '' &&
    (unitSystem === 'metric'
      ? weightKgStr.trim() !== '' && heightCmStr.trim() !== ''
      : weightLbsStr.trim() !== '' && (heightFeetStr.trim() !== '' || heightInchesStr.trim() !== '')) &&
    (equation === 'mifflin_st_jeor' || bodyFatStr.trim() !== '');

  const computation = useMemo(() => {
    if (!hasInputs) return { data: null, error: null };
    try {
      const res = calculateTdee({
        unitSystem,
        sex,
        age: Number(ageStr),
        weightKg: Number(weightKgStr),
        heightCm: Number(heightCmStr),
        weightLbs: Number(weightLbsStr),
        heightFeet: heightFeetStr.trim() === '' ? 0 : Number(heightFeetStr),
        heightInches: heightInchesStr.trim() === '' ? 0 : Number(heightInchesStr),
        activityLevel,
        equation,
        bodyFatPercent: bodyFatStr.trim() ? Number(bodyFatStr) : undefined,
      });
      trackClarityEvent('calculation_completed');
      return { data: res, error: null };
    } catch (e: unknown) {
      return { data: null, error: e instanceof Error ? e.message : 'Invalid TDEE parameters.' };
    }
  }, [
    hasInputs,
    unitSystem,
    sex,
    ageStr,
    weightKgStr,
    heightCmStr,
    weightLbsStr,
    heightFeetStr,
    heightInchesStr,
    activityLevel,
    equation,
    bodyFatStr,
  ]);

  const result = computation.data;
  const inputError = computation.error;

  const loadExample = () => {
    setSex('female');
    setAgeStr('29');
    setActivityLevel('moderate');
    setEquation('mifflin_st_jeor');
    if (unitSystem === 'metric') {
      setWeightKgStr('64');
      setHeightCmStr('168');
    } else {
      setWeightLbsStr('141');
      setHeightFeetStr('5');
      setHeightInchesStr('6');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <SeoHead
        title="Calorie & TDEE Calculator — BMR, Maintenance & Macro Reference"
        description="Free BMR and Total Daily Energy Expenditure (TDEE) calculator using Mifflin-St Jeor and Katch-McArdle equations. View daily calorie goals across all activity multipliers."
        path="/calculators/calorie-tdee-calculator"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Calculators', path: '/calculators' },
          { name: 'Health', path: '/calculators/health' },
          { name: 'Calorie / TDEE Calculator', path: '/calculators/calorie-tdee-calculator' },
        ]}
        faqItems={TDEE_FAQS}
      />

      <nav aria-label="Breadcrumbs" className="mb-4 text-xs text-slate-500 flex items-center gap-1.5 no-print">
        <span>Health</span>
        <span aria-hidden="true">/</span>
        <span className="text-slate-900 font-medium">Calorie / TDEE Calculator</span>
      </nav>

      {/* Header */}
      <div className="mb-8 flex items-start gap-4">
        <ToolIcon toolId="calorie-tdee-calculator" size="lg" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
            Calorie &amp; TDEE Calculator
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Estimate Basal Metabolic Rate (BMR) and Total Daily Energy Expenditure (TDEE) using peer-reviewed Mifflin-St Jeor or Katch-McArdle formulas across five activity levels.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs no-print">
            <button
              type="button"
              onClick={loadExample}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Load Example
            </button>
            {hasInputs && (
              <button
                type="button"
                onClick={() => {
                  setAgeStr('');
                  setWeightKgStr('');
                  setHeightCmStr('');
                  setWeightLbsStr('');
                  setHeightFeetStr('');
                  setHeightInchesStr('');
                  setBodyFatStr('');
                }}
                className="px-2.5 py-1 text-slate-500 hover:text-slate-800 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Calculator Card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden mb-8">
        <div className="p-5 sm:p-7 border-b border-slate-200 bg-slate-50/50 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1 p-1 bg-slate-200/70 rounded-lg text-xs font-semibold">
              <button
                type="button"
                onClick={() => setUnitSystem('metric')}
                className={`px-3.5 py-1.5 rounded-md transition-colors ${
                  unitSystem === 'metric' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Metric (kg / cm)
              </button>
              <button
                type="button"
                onClick={() => setUnitSystem('imperial')}
                className={`px-3.5 py-1.5 rounded-md transition-colors ${
                  unitSystem === 'imperial' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                US Imperial (lbs / ft &amp; in)
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="tdee-eq" className="font-semibold text-slate-700">
                Equation:
              </label>
              <select
                id="tdee-eq"
                value={equation}
                onChange={(e) => setEquation(e.target.value as TdeeEquation)}
                className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800"
              >
                <option value="mifflin_st_jeor">Mifflin-St Jeor (Standard)</option>
                <option value="katch_mcardle">Katch-McArdle (Requires Body Fat %)</option>
              </select>
            </div>
          </div>

          <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Biological Sex</label>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/70 rounded-lg text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setSex('male')}
                  className={`py-1.5 rounded-md transition-colors ${
                    sex === 'male' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  Male
                </button>
                <button
                  type="button"
                  onClick={() => setSex('female')}
                  className={`py-1.5 rounded-md transition-colors ${
                    sex === 'female' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  Female
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Age (years)</label>
              <input
                type="number"
                min="15"
                max="100"
                step="1"
                value={ageStr}
                onChange={(e) => setAgeStr(e.target.value)}
                placeholder="e.g. 29"
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            {unitSystem === 'metric' ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    min="25"
                    max="400"
                    step="any"
                    value={weightKgStr}
                    onChange={(e) => setWeightKgStr(e.target.value)}
                    placeholder="e.g. 64"
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Height (cm)</label>
                  <input
                    type="number"
                    min="100"
                    max="260"
                    step="any"
                    value={heightCmStr}
                    onChange={(e) => setHeightCmStr(e.target.value)}
                    placeholder="e.g. 168"
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Weight (lbs)</label>
                  <input
                    type="number"
                    min="55"
                    max="880"
                    step="any"
                    value={weightLbsStr}
                    onChange={(e) => setWeightLbsStr(e.target.value)}
                    placeholder="e.g. 141"
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Height (ft)</label>
                    <input
                      type="number"
                      min="2"
                      max="8"
                      step="1"
                      value={heightFeetStr}
                      onChange={(e) => setHeightFeetStr(e.target.value)}
                      placeholder="5"
                      className="w-full px-2.5 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Inches</label>
                    <input
                      type="number"
                      min="0"
                      max="11.9"
                      step="any"
                      value={heightInchesStr}
                      onChange={(e) => setHeightInchesStr(e.target.value)}
                      placeholder="6"
                      className="w-full px-2.5 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Physical Activity Level
              </label>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-800"
              >
                {ACTIVITY_LEVELS.map((lvl) => (
                  <option key={lvl.id} value={lvl.id}>
                    {lvl.label} — {lvl.description}
                  </option>
                ))}
              </select>
            </div>

            {equation === 'katch_mcardle' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Body Fat Percentage (%)
                </label>
                <input
                  type="number"
                  min="3"
                  max="65"
                  step="any"
                  value={bodyFatStr}
                  onChange={(e) => setBodyFatStr(e.target.value)}
                  placeholder="e.g. 18"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            )}
          </div>
        </div>

        {inputError && (
          <div role="alert" className="p-4 bg-amber-50 border-b border-amber-200 flex items-start gap-2 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{inputError}</span>
          </div>
        )}

        {!hasInputs && !inputError && (
          <div className="p-8 text-center text-slate-500 bg-white">
            <p className="text-sm font-semibold text-slate-800 mb-1">Ready when you are</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Enter your measurements and activity level above or load the example to compute BMR, maintenance TDEE, and calorie scenarios.
            </p>
          </div>
        )}

        {result && (
          <div className="p-5 sm:p-7 space-y-6">
            <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 bg-slate-900 text-white rounded-xl p-5 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Estimated Maintenance Calories (TDEE)
                  </span>
                  <div className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-emerald-400">
                    {result.tdee.toLocaleString()} kcal/day
                  </div>
                  <div className="text-xs text-slate-300 mt-1">
                    BMR = {result.bmr.toLocaleString()} kcal × {result.activityMultiplier} activity factor
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-center">
                <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider block mb-1">
                  Balanced Macro Split (Maintenance)
                </span>
                <div className="text-xs font-mono tabular-nums space-y-1 text-slate-800">
                  <div>Protein (30%): <strong>{result.macrosBalancedMaintenance.proteinGrams}g</strong></div>
                  <div>Carbs (45%): <strong>{result.macrosBalancedMaintenance.carbsGrams}g</strong></div>
                  <div>Fats (25%): <strong>{result.macrosBalancedMaintenance.fatGrams}g</strong></div>
                </div>
              </div>
            </div>

            {/* Goal Scenarios */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 bg-white border border-slate-200 rounded-xl text-center">
                <span className="text-[11px] text-slate-500 font-medium block">Mild Deficit (−250 kcal)</span>
                <div className="text-lg font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  {result.goals.mildLoss.toLocaleString()}
                </div>
                <span className="text-[10px] text-slate-500">kcal / day</span>
              </div>
              <div className="p-3.5 bg-white border border-slate-200 rounded-xl text-center">
                <span className="text-[11px] text-slate-500 font-medium block">Moderate Deficit (−500 kcal)</span>
                <div className="text-lg font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  {result.goals.moderateLoss.toLocaleString()}
                </div>
                <span className="text-[10px] text-slate-500">kcal / day</span>
              </div>
              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl text-center">
                <span className="text-[11px] text-emerald-800 font-semibold block">Maintenance</span>
                <div className="text-lg font-bold text-emerald-950 font-mono tabular-nums mt-0.5">
                  {result.goals.maintenance.toLocaleString()}
                </div>
                <span className="text-[10px] text-emerald-700">kcal / day</span>
              </div>
              <div className="p-3.5 bg-white border border-slate-200 rounded-xl text-center">
                <span className="text-[11px] text-slate-500 font-medium block">Surplus (+300 kcal)</span>
                <div className="text-lg font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  {result.goals.leanGain.toLocaleString()}
                </div>
                <span className="text-[10px] text-slate-500">kcal / day</span>
              </div>
            </div>

            {/* All Activity Levels Table */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 overflow-x-auto">
              <span className="text-xs font-semibold text-slate-900 uppercase tracking-wider block mb-2">
                TDEE Across Physical Activity Tiers
              </span>
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-1.5 px-2">Activity Tier</th>
                    <th className="py-1.5 px-2 text-right">Multiplier</th>
                    <th className="py-1.5 px-2 text-right">Daily Maintenance Calories</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.allActivityTdees.map((row) => (
                    <tr
                      key={row.id}
                      className={row.id === activityLevel ? 'bg-slate-50 font-semibold text-slate-900' : 'text-slate-700'}
                    >
                      <td className="py-2 px-2">{row.label}</td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums">{row.multiplier}×</td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums font-bold">
                        {row.calories.toLocaleString()} kcal
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
              <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold text-slate-900">Reference Disclaimer:</strong> {result.disclaimer}
              </span>
            </div>

            <StepsExplanation steps={result.steps} formula={result.formula} title="BMR & TDEE Equation Steps" />

            <LearnVerifyBox
              learnNotes={{
                concept:
                  'TDEE estimates daily energy expenditure by scaling resting Basal Metabolic Rate (BMR) according to habitual physical activity.',
                intuition:
                  'Most of daily burn (60–75%) comes from resting cellular maintenance (BMR). Activity multipliers account for non-exercise movement plus structured training.',
                formulaBreakdown:
                  'Mifflin-St Jeor (1990): BMR = 10×kg + 6.25×cm − 5×age + (+5 male / −161 female).',
                commonTrap:
                  'Overestimating activity multipliers (choosing Very Active for 3 light gym workouts when sitting at a desk 9 hours a day).',
              }}
              manualCheckSteps={[
                'Convert weight to kilograms and height to centimeters.',
                'Compute BMR using Mifflin-St Jeor (+5 for male, −161 for female).',
                'Multiply BMR by the matching physical activity multiplier (1.2 to 1.9).',
              ]}
            />

            <NextStepCard
              options={[
                {
                  prompt: 'Check adult BMI and reference weight band?',
                  toolName: 'BMI Calculator',
                  path: '/calculators/bmi-calculator',
                  description: 'Body Mass Index across Metric and US units.',
                },
                {
                  prompt: 'Calculate macro proportions or percentages?',
                  toolName: 'Percentage Calculator',
                  path: '/calculators/percentage-calculator',
                  description: 'Five percentage modes including change and reverse base.',
                },
                {
                  prompt: 'Convert metric & imperial measurements?',
                  toolName: 'Unit Converter Suite',
                  path: '/calculators/unit-converter',
                  description: 'Convert kg, lbs, grams, cm, and inches.',
                },
              ]}
            />
          </div>
        )}
      </div>

      <FaqAccordion items={TDEE_FAQS} />
    </div>
  );
}
