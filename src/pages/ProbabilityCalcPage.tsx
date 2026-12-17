import { useState, useMemo } from 'react';
import { SeoHead } from '../components/SeoHead';
import { ToolIcon } from '../components/ToolIcon';
import { StepsExplanation } from '../components/StepsExplanation';
import { LearnVerifyBox } from '../components/LearnVerifyBox';
import { NextStepCard } from '../components/NextStepCard';
import { FaqAccordion } from '../components/FaqAccordion';
import {
  calculateTwoEventProbability,
  calculateCombinatorics,
  EventSpecificationMode,
} from '../lib/statistics/probability';
import { trackClarityEvent } from '../lib/analytics/clarity';
import { AlertTriangle, RotateCcw } from 'lucide-react';

const PROB_FAQS = [
  {
    question: 'What is the difference between mutually exclusive and independent events?',
    answer:
      'Mutually exclusive (disjoint) events cannot happen at the same time, so P(A ∩ B) = 0. Independent events can occur together, and knowing A occurred does not change the probability of B, meaning P(A ∩ B) = P(A) × P(B). Except when one event has probability 0, two events cannot be both mutually exclusive and independent.',
  },
  {
    question: 'What is the difference between permutations (nPr) and combinations (nCr)?',
    answer:
      'Permutations nPr count ordered arrangements where sequence matters (e.g., race podium 1st, 2nd, 3rd). Combinations nCr count unordered selections where sequence does not matter (e.g., choosing a 3-person committee from 10 candidates). Thus nPr = r! × nCr.',
  },
  {
    question: 'Why does StatMetric enforce Fréchet probability bounds on P(A ∩ B) and P(A ∪ B)?',
    answer:
      'Probability axioms dictate that max(0, P(A) + P(B) − 1) ≤ P(A ∩ B) ≤ min(P(A), P(B)) and max(P(A), P(B)) ≤ P(A ∪ B) ≤ min(1, P(A) + P(B)). Rejecting out-of-bounds combinations prevents impossible negative or >100% probabilities.',
  },
  {
    question: 'How large of an n can the Combinatorics calculator compute accurately?',
    answer:
      'StatMetric uses arbitrary-precision BigInt arithmetic up to n = 500 without floating-point rounding drift, showing exact integers up to 21 digits and precise scientific notation above that.',
  },
];

export function ProbabilityCalcPage() {
  const [activeTab, setActiveTab] = useState<'events' | 'combinatorics'>('events');

  // Two-Event Probability State
  const [mode, setMode] = useState<EventSpecificationMode>('independent');
  const [pAStr, setPAStr] = useState('');
  const [pBStr, setPBStr] = useState('');
  const [pJointStr, setPJointStr] = useState('');
  const [pUnionStr, setPUnionStr] = useState('');

  // Combinatorics State
  const [nStr, setNStr] = useState('');
  const [rStr, setRStr] = useState('');

  const hasEventInputs =
    pAStr.trim() !== '' &&
    pBStr.trim() !== '' &&
    (mode === 'independent' ||
      mode === 'mutually_exclusive' ||
      (mode === 'intersection' && pJointStr.trim() !== '') ||
      (mode === 'union' && pUnionStr.trim() !== ''));

  const eventComp = useMemo(() => {
    if (!hasEventInputs) return { data: null, error: null };
    try {
      const res = calculateTwoEventProbability({
        pA: Number(pAStr),
        pB: Number(pBStr),
        mode,
        pIntersection: mode === 'intersection' ? Number(pJointStr) : undefined,
        pUnion: mode === 'union' ? Number(pUnionStr) : undefined,
      });
      trackClarityEvent('calculation_completed');
      return { data: res, error: null };
    } catch (e: unknown) {
      return { data: null, error: e instanceof Error ? e.message : 'Invalid probability inputs.' };
    }
  }, [hasEventInputs, pAStr, pBStr, mode, pJointStr, pUnionStr]);

  const hasCombInputs = nStr.trim() !== '' && rStr.trim() !== '';

  const combComp = useMemo(() => {
    if (!hasCombInputs) return { data: null, error: null };
    try {
      const res = calculateCombinatorics(Number(nStr), Number(rStr));
      trackClarityEvent('calculation_completed');
      return { data: res, error: null };
    } catch (e: unknown) {
      return { data: null, error: e instanceof Error ? e.message : 'Invalid combinatorics inputs.' };
    }
  }, [hasCombInputs, nStr, rStr]);

  const loadExample = () => {
    if (activeTab === 'events') {
      setMode('intersection');
      setPAStr('0.45');
      setPBStr('0.30');
      setPJointStr('0.15');
      setPUnionStr('');
    } else {
      setNStr('20');
      setRStr('5');
    }
  };

  const evResult = eventComp.data;
  const combResult = combComp.data;

  // Partition widths for stacked probability space bar (A only, A∩B, B only, Neither)
  const pAOnly = evResult ? Math.max(0, evResult.pA - evResult.pIntersection) : 0;
  const pBOnly = evResult ? Math.max(0, evResult.pB - evResult.pIntersection) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <SeoHead
        title="Probability & Combinatorics Calculator (Events, nCr, nPr, n!)"
        description="Free online probability calculator for union P(A∪B), intersection P(A∩B), conditional probability P(A|B), independence checks, and exact BigInt combinations (nCr) & permutations (nPr)."
        path="/calculators/probability-calculator"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Calculators', path: '/calculators' },
          { name: 'Probability', path: '/calculators/probability' },
          { name: 'Probability & Combinatorics', path: '/calculators/probability-calculator' },
        ]}
        faqItems={PROB_FAQS}
      />

      <nav aria-label="Breadcrumbs" className="mb-4 text-xs text-slate-500 flex items-center gap-1.5 no-print">
        <span>Probability</span>
        <span aria-hidden="true">/</span>
        <span className="text-slate-900 font-medium">Probability &amp; Combinatorics</span>
      </nav>

      {/* Header */}
      <div className="mb-8 flex items-start gap-4">
        <ToolIcon toolId="probability-calculator" size="lg" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
            Probability &amp; Combinatorics Calculator
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Solve two-event probability algebra (union, intersection, conditional probability, complements) and exact BigInt combinatorics (nCr, nPr, n!).
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs no-print">
            <button
              type="button"
              onClick={loadExample}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Load Example
            </button>
            {((activeTab === 'events' && hasEventInputs) || (activeTab === 'combinatorics' && hasCombInputs)) && (
              <button
                type="button"
                onClick={() => {
                  if (activeTab === 'events') {
                    setPAStr('');
                    setPBStr('');
                    setPJointStr('');
                    setPUnionStr('');
                  } else {
                    setNStr('');
                    setRStr('');
                  }
                }}
                className="px-2.5 py-1 text-slate-500 hover:text-slate-800 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden mb-8">
        <div className="p-5 sm:p-7 border-b border-slate-200 bg-slate-50/50 space-y-5">
          {/* Primary Mode Tabs */}
          <div className="flex gap-1 p-1 bg-slate-200/70 rounded-lg text-xs font-semibold w-fit">
            <button
              type="button"
              onClick={() => setActiveTab('events')}
              className={`px-3.5 py-1.5 rounded-md transition-colors ${
                activeTab === 'events' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Two-Event Algebra P(A), P(B)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('combinatorics')}
              className={`px-3.5 py-1.5 rounded-md transition-colors ${
                activeTab === 'combinatorics' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Combinatorics (nCr / nPr / n!)
            </button>
          </div>

          {activeTab === 'events' ? (
            <div data-clarity-mask="true" className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Relationship Between Events A &amp; B
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {(
                    [
                      { id: 'independent', label: 'Independent' },
                      { id: 'mutually_exclusive', label: 'Mutually Exclusive' },
                      { id: 'intersection', label: 'Known P(A ∩ B)' },
                      { id: 'union', label: 'Known P(A ∪ B)' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMode(opt.id)}
                      className={`px-3 py-2 rounded-lg border font-medium transition-colors text-left ${
                        mode === opt.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    P(A) — Event A (0 to 1)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="1"
                    step="0.01"
                    value={pAStr}
                    onChange={(e) => setPAStr(e.target.value)}
                    placeholder="e.g. 0.45"
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    P(B) — Event B (0 to 1)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="1"
                    step="0.01"
                    value={pBStr}
                    onChange={(e) => setPBStr(e.target.value)}
                    placeholder="e.g. 0.30"
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                {mode === 'intersection' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      P(A ∩ B) — Both Occur
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="1"
                      step="0.01"
                      value={pJointStr}
                      onChange={(e) => setPJointStr(e.target.value)}
                      placeholder="e.g. 0.15"
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                )}

                {mode === 'union' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      P(A ∪ B) — At Least One
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="1"
                      step="0.01"
                      value={pUnionStr}
                      onChange={(e) => setPUnionStr(e.target.value)}
                      placeholder="e.g. 0.60"
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Total Pool Size (n, integer 0–500)
                </label>
                <input
                  type="number"
                  min="0"
                  max="500"
                  step="1"
                  value={nStr}
                  onChange={(e) => setNStr(e.target.value)}
                  placeholder="e.g. 20"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Items Selected (r, integer 0–n)
                </label>
                <input
                  type="number"
                  min="0"
                  max="500"
                  step="1"
                  value={rStr}
                  onChange={(e) => setRStr(e.target.value)}
                  placeholder="e.g. 5"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>
          )}
        </div>

        {/* Error Display */}
        {((activeTab === 'events' && eventComp.error) || (activeTab === 'combinatorics' && combComp.error)) && (
          <div className="p-4 bg-amber-50 border-b border-amber-200 flex items-start gap-2 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{activeTab === 'events' ? eventComp.error : combComp.error}</span>
          </div>
        )}

        {/* Empty State */}
        {((activeTab === 'events' && !hasEventInputs && !eventComp.error) ||
          (activeTab === 'combinatorics' && !hasCombInputs && !combComp.error)) && (
          <div className="p-8 text-center text-slate-500 bg-white">
            <p className="text-sm font-semibold text-slate-800 mb-1">Ready when you are</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {activeTab === 'events'
                ? 'Enter P(A) and P(B) above to compute complements, union, joint intersection, conditional probabilities, and independence.'
                : 'Enter non-negative integers n and r to compute exact BigInt combinations, permutations, and factorials.'}
            </p>
          </div>
        )}

        {/* Two-Event Results */}
        {activeTab === 'events' && evResult && (
          <div className="p-5 sm:p-7 space-y-6">
            <div data-clarity-mask="true" className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Union P(A ∪ B)
                </span>
                <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
                  {evResult.pUnion.toFixed(4)}
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  {(evResult.pUnion * 100).toFixed(2)}%
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Joint P(A ∩ B)
                </span>
                <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
                  {evResult.pIntersection.toFixed(4)}
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  {(evResult.pIntersection * 100).toFixed(2)}%
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Conditional P(A | B)
                </span>
                <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
                  {evResult.pAGivenB !== null ? evResult.pAGivenB.toFixed(4) : 'Undefined'}
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  {evResult.pAGivenB !== null ? `${(evResult.pAGivenB * 100).toFixed(2)}%` : 'P(B) = 0'}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Conditional P(B | A)
                </span>
                <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
                  {evResult.pBGivenA !== null ? evResult.pBGivenA.toFixed(4) : 'Undefined'}
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  {evResult.pBGivenA !== null ? `${(evResult.pBGivenA * 100).toFixed(2)}%` : 'P(A) = 0'}
                </div>
              </div>
            </div>

            {/* Sample Space Partition Bar */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-800">Sample Space Partition (100% Total Probability)</span>
                <span className="font-mono text-slate-600">
                  {evResult.isMutuallyExclusive
                    ? 'Disjoint (Mutually Exclusive)'
                    : evResult.isIndependent
                    ? 'Statistically Independent'
                    : 'Statistically Dependent'}
                </span>
              </div>
              <div className="h-4 rounded-md overflow-hidden flex border border-slate-200 bg-white">
                {pAOnly > 0 && (
                  <div
                    className="bg-sky-500 h-full"
                    style={{ width: `${pAOnly * 100}%` }}
                    title={`Only A: ${(pAOnly * 100).toFixed(2)}%`}
                  />
                )}
                {evResult.pIntersection > 0 && (
                  <div
                    className="bg-indigo-700 h-full"
                    style={{ width: `${evResult.pIntersection * 100}%` }}
                    title={`Both A and B: ${(evResult.pIntersection * 100).toFixed(2)}%`}
                  />
                )}
                {pBOnly > 0 && (
                  <div
                    className="bg-emerald-500 h-full"
                    style={{ width: `${pBOnly * 100}%` }}
                    title={`Only B: ${(pBOnly * 100).toFixed(2)}%`}
                  />
                )}
                {evResult.pNeither > 0 && (
                  <div
                    className="bg-slate-200 h-full"
                    style={{ width: `${evResult.pNeither * 100}%` }}
                    title={`Neither A nor B: ${(evResult.pNeither * 100).toFixed(2)}%`}
                  />
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono text-slate-600">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-sky-500 inline-block" />
                  <span>Only A: {pAOnly.toFixed(4)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-indigo-700 inline-block" />
                  <span>A ∩ B: {evResult.pIntersection.toFixed(4)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
                  <span>Only B: {pBOnly.toFixed(4)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-slate-300 inline-block" />
                  <span>Neither: {evResult.pNeither.toFixed(4)}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white border border-slate-200 rounded-lg flex justify-between font-mono">
                <span className="text-slate-600">Complement P(Aᶜ)</span>
                <span className="font-bold text-slate-900 tabular-nums">{evResult.pNotA.toFixed(4)}</span>
              </div>
              <div className="p-3 bg-white border border-slate-200 rounded-lg flex justify-between font-mono">
                <span className="text-slate-600">Complement P(Bᶜ)</span>
                <span className="font-bold text-slate-900 tabular-nums">{evResult.pNotB.toFixed(4)}</span>
              </div>
            </div>

            <StepsExplanation steps={evResult.steps} formula={evResult.formula} />
          </div>
        )}

        {/* Combinatorics Results */}
        {activeTab === 'combinatorics' && combResult && (
          <div className="p-5 sm:p-7 space-y-6">
            <div data-clarity-mask="true" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Combinations C({combResult.n}, {combResult.r}) — Order Ignored
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tabular-nums break-all">
                  {combResult.combinationsExact}
                </div>
                <p className="text-xs text-slate-500 mt-1 font-mono">n! / [r! (n − r)!]</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Permutations P({combResult.n}, {combResult.r}) — Order Matters
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tabular-nums break-all">
                  {combResult.permutationsExact}
                </div>
                <p className="text-xs text-slate-500 mt-1 font-mono">n! / (n − r)!</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Factorial ({combResult.n}!)
                </span>
                <div className="text-lg font-bold text-slate-900 font-mono tabular-nums break-all">
                  {combResult.factorialNExact}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Combinations with Repetition
                </span>
                <div className="text-lg font-bold text-slate-900 font-mono tabular-nums break-all">
                  {combResult.combinationsWithReplacementExact}
                </div>
                <p className="text-[11px] text-slate-500 font-mono">C(n + r − 1, r)</p>
              </div>
            </div>

            <StepsExplanation
              steps={[
                {
                  title: 'Step 1: Unordered Combinations (nCr)',
                  content: `Selecting ${combResult.r} items from ${combResult.n} without replacement when order does not matter yields ${combResult.combinationsExact} distinct subsets.`,
                },
                {
                  title: 'Step 2: Ordered Permutations (nPr)',
                  content: `Ordering each subset in r! ways multiplies combinations by ${combResult.r}!, giving ${combResult.permutationsExact} ordered arrangements.`,
                },
              ]}
              formula="\binom{n}{r} = \frac{n!}{r!(n-r)!}, \quad P(n,r) = \frac{n!}{(n-r)!}"
            />
          </div>
        )}

        <div className="px-5 sm:px-7 pb-6 space-y-5">
          <LearnVerifyBox
            learnNotes={{
              concept:
                'Probability algebra models how uncertain events combine across unions, intersections, and conditional contexts, while combinatorics counts discrete outcome spaces.',
              intuition:
                'When adding P(A) + P(B), the overlap P(A ∩ B) gets counted twice—so subtracting P(A ∩ B) once gives the exact union probability P(A ∪ B).',
              formulaBreakdown:
                'P(A ∪ B) = P(A) + P(B) − P(A ∩ B);  P(A | B) = P(A ∩ B) / P(B);  nCr = nPr / r!.',
              commonTrap:
                'Confusing "mutually exclusive" (P(A ∩ B) = 0) with "independent" (P(A ∩ B) = P(A)·P(B)), or forgetting to divide by r! when order does not matter.',
            }}
            manualCheckSteps={[
              'Verify P(A) and P(B) each sit within [0, 1].',
              'Compute union via P(A) + P(B) − P(A ∩ B) and confirm the result never exceeds 1.',
              'For P(A | B), divide the joint intersection P(A ∩ B) by P(B) (only when P(B) > 0).',
              'For nCr, cancel the larger factorial in the denominator before multiplying integers.',
            ]}
          />

          <NextStepCard
            options={[
              {
                prompt: 'Model k successes across n independent trials?',
                toolName: 'Binomial & Poisson',
                path: '/calculators/binomial-distribution',
                description: 'Compute exact binomial PMF and cumulative tail probabilities.',
              },
              {
                prompt: 'Find continuous bell-curve tail areas?',
                toolName: 'Normal Distribution',
                path: '/calculators/normal-distribution',
                description: 'Calculate Z-areas and critical quantiles on N(μ, σ²).',
              },
              {
                prompt: 'Evaluate 2×2 event odds & risk ratios?',
                toolName: 'Odds Ratio & Risk Ratio',
                path: '/calculators/odds-ratio-calculator',
                description: 'Compute Woolf CIs and Fisher exact p-values from cell counts.',
              },
            ]}
          />
        </div>
      </div>

      <FaqAccordion items={PROB_FAQS} />
    </div>
  );
}
