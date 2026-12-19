import { useState, useMemo } from 'react';
import { SeoHead } from '../components/SeoHead';
import { ToolIcon } from '../components/ToolIcon';
import { StepsExplanation } from '../components/StepsExplanation';
import { LearnVerifyBox } from '../components/LearnVerifyBox';
import { NextStepCard } from '../components/NextStepCard';
import { FaqAccordion } from '../components/FaqAccordion';
import { calculateBmi, UnitSystem } from '../lib/health/bmi';
import { trackClarityEvent } from '../lib/analytics/clarity';
import { AlertTriangle, RotateCcw, Info } from 'lucide-react';

const BMI_FAQS = [
  {
    question: 'What is the formula for Body Mass Index (BMI)?',
    answer:
      'In metric units, BMI = weight (kg) ÷ height (m)². In US imperial units, BMI = [weight (lbs) ÷ height (in)²] × 703. Both unit systems yield identical normalized values.',
  },
  {
    question: 'Why does StatMetric include both WHO Global and WHO Asia-Pacific cutoffs?',
    answer:
      'While the standard WHO/CDC adult healthy weight threshold spans 18.5 to 24.9 kg/m², international health guidelines sometimes apply lower overweight risk thresholds (23.0–24.9 kg/m²) for Asian-Pacific populations due to differences in visceral fat distribution.',
  },
  {
    question: 'Does BMI measure body fat percentage or muscle mass directly?',
    answer:
      'No. BMI is strictly a weight-to-height screening ratio. Athletes with high lean muscle mass, older adults with reduced muscle density, and pregnant individuals may be misclassified. Pair BMI with waist circumference or clinical screening.',
  },
  {
    question: 'Can I use this BMI calculator for children or teenagers?',
    answer:
      'This calculator displays adult reference thresholds (ages 20+). Childhood and adolescent BMI must be interpreted using age- and sex-specific growth percentiles rather than fixed adult thresholds.',
  },
];

export function BmiCalcPage() {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [standardRegion, setStandardRegion] = useState<'who_global' | 'asian_pacific'>('who_global');

  const [weightKgStr, setWeightKgStr] = useState('');
  const [heightCmStr, setHeightCmStr] = useState('');
  const [weightLbsStr, setWeightLbsStr] = useState('');
  const [heightFeetStr, setHeightFeetStr] = useState('');
  const [heightInchesStr, setHeightInchesStr] = useState('');

  const hasInputs =
    unitSystem === 'metric'
      ? weightKgStr.trim() !== '' && heightCmStr.trim() !== ''
      : weightLbsStr.trim() !== '' && (heightFeetStr.trim() !== '' || heightInchesStr.trim() !== '');

  const computation = useMemo(() => {
    if (!hasInputs) return { data: null, error: null };
    try {
      const res = calculateBmi({
        unitSystem,
        standardRegion,
        weightKg: Number(weightKgStr),
        heightCm: Number(heightCmStr),
        weightLbs: Number(weightLbsStr),
        heightFeet: heightFeetStr.trim() === '' ? 0 : Number(heightFeetStr),
        heightInches: heightInchesStr.trim() === '' ? 0 : Number(heightInchesStr),
      });
      trackClarityEvent('calculation_completed');
      return { data: res, error: null };
    } catch (e: unknown) {
      return { data: null, error: e instanceof Error ? e.message : 'Invalid anthropometric inputs.' };
    }
  }, [hasInputs, unitSystem, standardRegion, weightKgStr, heightCmStr, weightLbsStr, heightFeetStr, heightInchesStr]);

  const result = computation.data;
  const inputError = computation.error;

  const loadExample = () => {
    if (unitSystem === 'metric') {
      setWeightKgStr('72');
      setHeightCmStr('176');
    } else {
      setWeightLbsStr('160');
      setHeightFeetStr('5');
      setHeightInchesStr('10');
    }
  };

  // Indicator marker position clamped between BMI 14 and 42
  const scaleMarkerPercent = useMemo(() => {
    if (!result) return 50;
    const clamped = Math.max(14, Math.min(42, result.bmi));
    return ((clamped - 14) / (42 - 14)) * 100;
  }, [result]);

  const toneBadgeClass =
    result?.categoryTone === 'healthy'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
      : result?.categoryTone === 'underweight'
      ? 'bg-sky-50 border-sky-200 text-sky-900'
      : result?.categoryTone === 'overweight'
      ? 'bg-amber-50 border-amber-200 text-amber-950'
      : 'bg-rose-50 border-rose-200 text-rose-900';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <SeoHead
        title="BMI Calculator — Body Mass Index (Metric & US Units)"
        description="Free adult BMI calculator supporting Metric (kg/cm) and US Imperial (lbs/ft/in). Includes healthy weight range, WHO & Asia-Pacific cutoffs, BMI Prime, and Ponderal Index."
        path="/calculators/bmi-calculator"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Calculators', path: '/calculators' },
          { name: 'Health', path: '/calculators/health' },
          { name: 'BMI Calculator', path: '/calculators/bmi-calculator' },
        ]}
        faqItems={BMI_FAQS}
      />

      <nav aria-label="Breadcrumbs" className="mb-4 text-xs text-slate-500 flex items-center gap-1.5 no-print">
        <span>Health</span>
        <span aria-hidden="true">/</span>
        <span className="text-slate-900 font-medium">BMI Calculator</span>
      </nav>

      {/* Header */}
      <div className="mb-8 flex items-start gap-4">
        <ToolIcon toolId="bmi-calculator" size="lg" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
            BMI Calculator (Body Mass Index)
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Compute adult Body Mass Index, Ponderal Index, and reference healthy weight intervals in metric or imperial units with clear step-by-step math.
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
                  setWeightKgStr('');
                  setHeightCmStr('');
                  setWeightLbsStr('');
                  setHeightFeetStr('');
                  setHeightInchesStr('');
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
          <div className="flex flex-wrap items-center justify-between gap-4">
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
              <label htmlFor="bmi-standard" className="font-semibold text-slate-700">
                Reference Scale:
              </label>
              <select
                id="bmi-standard"
                value={standardRegion}
                onChange={(e) => setStandardRegion(e.target.value as 'who_global' | 'asian_pacific')}
                className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800"
              >
                <option value="who_global">WHO Global / CDC (18.5–24.9)</option>
                <option value="asian_pacific">WHO Asia-Pacific (18.5–22.9)</option>
              </select>
            </div>
          </div>

          {unitSystem === 'metric' ? (
            <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Weight (kilograms)
                </label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  step="any"
                  value={weightKgStr}
                  onChange={(e) => setWeightKgStr(e.target.value)}
                  placeholder="e.g. 72"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Height (centimeters)
                </label>
                <input
                  type="number"
                  min="50"
                  max="280"
                  step="any"
                  value={heightCmStr}
                  onChange={(e) => setHeightCmStr(e.target.value)}
                  placeholder="e.g. 176"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>
          ) : (
            <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Weight (pounds)
                </label>
                <input
                  type="number"
                  min="1"
                  max="1100"
                  step="any"
                  value={weightLbsStr}
                  onChange={(e) => setWeightLbsStr(e.target.value)}
                  placeholder="e.g. 160"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Height (feet)
                </label>
                <input
                  type="number"
                  min="1"
                  max="9"
                  step="1"
                  value={heightFeetStr}
                  onChange={(e) => setHeightFeetStr(e.target.value)}
                  placeholder="e.g. 5"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Height (inches)
                </label>
                <input
                  type="number"
                  min="0"
                  max="11.9"
                  step="any"
                  value={heightInchesStr}
                  onChange={(e) => setHeightInchesStr(e.target.value)}
                  placeholder="e.g. 10"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>
          )}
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
              Enter your weight and height above or load the example to compute adult BMI, healthy weight interval, and BMI Prime.
            </p>
          </div>
        )}

        {result && (
          <div className="p-5 sm:p-7 space-y-6">
            {/* Headline Card */}
            <div data-clarity-mask="true" className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                    Body Mass Index (Adult Reference)
                  </span>
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="text-4xl font-extrabold text-slate-900 font-mono tabular-nums">
                      {result.bmi.toFixed(1)}
                    </span>
                    <span className="text-sm font-mono text-slate-500">kg/m²</span>
                    <span className={`px-2.5 py-0.5 rounded-md border text-xs font-bold ${toneBadgeClass}`}>
                      {result.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5">{result.categoryDetail}</p>
                </div>

                {/* Spectrum Bar */}
                <div className="mt-5">
                  <div className="relative h-2.5 rounded-full overflow-hidden flex">
                    <div className="w-[16%] bg-sky-300" title="Underweight <18.5" />
                    <div className="w-[23%] bg-emerald-400" title="Healthy Weight" />
                    <div className="w-[18%] bg-amber-400" title="Overweight" />
                    <div className="w-[43%] bg-rose-400" title="Obesity Classes" />
                  </div>
                  <div className="relative h-4 mt-1">
                    <div
                      className="absolute top-0 -translate-x-1/2 w-3 h-3 bg-slate-900 rotate-45 rounded-xs border border-white shadow-xs"
                      style={{ left: `${scaleMarkerPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
                    <span>14</span>
                    <span>18.5</span>
                    <span>{standardRegion === 'asian_pacific' ? '23.0' : '25.0'}</span>
                    <span>30.0</span>
                    <span>42+</span>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div>
                  <span className="text-[11px] text-slate-500 font-medium block">Healthy Weight Range</span>
                  <div className="text-base font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                    {result.healthyWeightRangeKg.min.toFixed(1)} – {result.healthyWeightRangeKg.max.toFixed(1)} kg
                  </div>
                  <div className="text-xs font-mono text-slate-500 tabular-nums">
                    ({result.healthyWeightRangeLbs.min.toFixed(0)} – {result.healthyWeightRangeLbs.max.toFixed(0)} lbs)
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[11px] text-slate-500 font-medium block">BMI Prime (BMI / 25)</span>
                  <div className="text-base font-bold text-slate-900 font-mono tabular-nums">
                    {result.bmiPrime.toFixed(2)}
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[11px] text-slate-500 font-medium block">Ponderal Index</span>
                  <div className="text-base font-bold text-slate-900 font-mono tabular-nums">
                    {result.ponderalIndex.toFixed(1)} kg/m³
                  </div>
                </div>
              </div>
            </div>

            {/* Medical Disclaimer */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
              <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold text-slate-900">Educational Reference Only:</strong> {result.disclaimer}
              </span>
            </div>

            <StepsExplanation steps={result.steps} formula={result.formula} title="BMI Arithmetic Breakdown" />

            <LearnVerifyBox
              learnNotes={{
                concept:
                  'Body Mass Index (Adolphe Quetelet, 1832) normalizes mass against height squared to provide a quick population-level weight-for-height index.',
                intuition:
                  'Because height enters squared in the denominator, small differences in height change BMI substantially. BMI Prime compares your BMI directly as a ratio against the standard upper bound of 25.0.',
                formulaBreakdown: 'BMI = kg / m² = (lbs × 703) / in². Healthy adult mass = [18.5 × m², 24.9 × m²].',
                commonTrap:
                  'Applying adult cutoffs to children under 20, or treating BMI as a standalone body-composition diagnosis for muscular athletes.',
              }}
              manualCheckSteps={[
                'Convert height into meters (cm / 100, or total inches × 0.0254).',
                'Square height in meters: h².',
                'Divide weight in kilograms by h².',
                'Compare the resulting index against your chosen WHO reference band.',
              ]}
            />

            <NextStepCard
              options={[
                {
                  prompt: 'Estimate daily calorie expenditure & macros?',
                  toolName: 'Calorie / TDEE Calculator',
                  path: '/calculators/calorie-tdee-calculator',
                  description: 'Compute BMR and Total Daily Energy Expenditure using Mifflin-St Jeor or Katch-McArdle.',
                },
                {
                  prompt: 'Convert kg, lbs, cm, and feet?',
                  toolName: 'Unit Converter Suite',
                  path: '/calculators/unit-converter',
                  description: 'Exact metric and US customary mass and length conversions.',
                },
                {
                  prompt: 'Analyze cohort exposure risks in a 2×2 table?',
                  toolName: 'Odds Ratio & Risk Ratio',
                  path: '/calculators/odds-ratio-calculator',
                  description: 'Calculate Odds Ratio, Risk Ratio, and Fisher exact p-values.',
                },
              ]}
            />
          </div>
        )}
      </div>

      <FaqAccordion items={BMI_FAQS} />
    </div>
  );
}
