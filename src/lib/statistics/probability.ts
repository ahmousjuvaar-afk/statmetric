/**
 * Event Probability Algebra & Combinatorics Engine (nCr, nPr, n!).
 * Validates consistent probability axioms: P(A∪B) = P(A) + P(B) - P(A∩B), P(A|B) = P(A∩B)/P(B).
 */

export type EventSpecificationMode = 'intersection' | 'union' | 'independent' | 'mutually_exclusive';

export interface TwoEventProbabilityInput {
  pA: number;
  pB: number;
  mode: EventSpecificationMode;
  pIntersection?: number;
  pUnion?: number;
}

export interface TwoEventProbabilityResult {
  pA: number;
  pB: number;
  pNotA: number;
  pNotB: number;
  pIntersection: number;
  pUnion: number;
  pNeither: number;
  pAGivenB: number | null;
  pBGivenA: number | null;
  isIndependent: boolean;
  isMutuallyExclusive: boolean;
  steps: { title: string; content: string }[];
  formula: string;
}

export function calculateTwoEventProbability(input: TwoEventProbabilityInput): TwoEventProbabilityResult {
  const { pA, pB, mode } = input;

  if (!Number.isFinite(pA) || pA < 0 || pA > 1) {
    throw new Error('P(A) must be between 0 and 1 inclusive.');
  }
  if (!Number.isFinite(pB) || pB < 0 || pB > 1) {
    throw new Error('P(B) must be between 0 and 1 inclusive.');
  }

  // Fréchet bounds for P(A ∩ B): max(0, P(A) + P(B) - 1) <= P(A ∩ B) <= min(P(A), P(B))
  const minIntersection = Math.max(0, pA + pB - 1);
  const maxIntersection = Math.min(pA, pB);

  let pIntersection = 0;
  let pUnion = 0;

  if (mode === 'independent') {
    pIntersection = pA * pB;
    pUnion = pA + pB - pIntersection;
  } else if (mode === 'mutually_exclusive') {
    if (pA + pB > 1 + 1e-9) {
      throw new Error(
        `Mutually exclusive events cannot have P(A) + P(B) > 1 (currently ${(pA + pB).toFixed(4)}).`
      );
    }
    pIntersection = 0;
    pUnion = Math.min(1, pA + pB);
  } else if (mode === 'union') {
    const u = input.pUnion ?? NaN;
    if (!Number.isFinite(u) || u < 0 || u > 1) {
      throw new Error('P(A ∪ B) must be between 0 and 1.');
    }
    const minUnion = Math.max(pA, pB);
    const maxUnion = Math.min(1, pA + pB);
    if (u < minUnion - 1e-9 || u > maxUnion + 1e-9) {
      throw new Error(
        `Inconsistent probability: given P(A)=${pA} and P(B)=${pB}, P(A ∪ B) must be between ${minUnion.toFixed(4)} and ${maxUnion.toFixed(4)}.`
      );
    }
    pUnion = u;
    pIntersection = Math.max(0, Math.min(maxIntersection, pA + pB - pUnion));
  } else {
    const inter = input.pIntersection ?? NaN;
    if (!Number.isFinite(inter) || inter < 0 || inter > 1) {
      throw new Error('P(A ∩ B) must be between 0 and 1.');
    }
    if (inter < minIntersection - 1e-9 || inter > maxIntersection + 1e-9) {
      throw new Error(
        `Inconsistent probability: given P(A)=${pA} and P(B)=${pB}, P(A ∩ B) must fall inside [${minIntersection.toFixed(4)}, ${maxIntersection.toFixed(4)}].`
      );
    }
    pIntersection = inter;
    pUnion = Math.min(1, Math.max(0, pA + pB - pIntersection));
  }

  const pNotA = 1 - pA;
  const pNotB = 1 - pB;
  const pNeither = Math.max(0, 1 - pUnion);
  const pAGivenB = pB > 0 ? pIntersection / pB : null;
  const pBGivenA = pA > 0 ? pIntersection / pA : null;
  const isIndependent = Math.abs(pIntersection - pA * pB) < 1e-6;
  const isMutuallyExclusive = Math.abs(pIntersection) < 1e-9;

  const steps = [
    {
      title: 'Complement Probabilities',
      content: `P(Aᶜ) = 1 − ${pA.toFixed(4)} = ${pNotA.toFixed(4)}; P(Bᶜ) = 1 − ${pB.toFixed(4)} = ${pNotB.toFixed(4)}.`,
    },
    {
      title: 'Addition Rule: Union & Joint Intersection',
      content: `P(A ∪ B) = P(A) + P(B) − P(A ∩ B) = ${pA.toFixed(4)} + ${pB.toFixed(4)} − ${pIntersection.toFixed(4)} = ${pUnion.toFixed(4)}. Neither event occurs: P((A ∪ B)ᶜ) = ${pNeither.toFixed(4)}.`,
    },
    {
      title: 'Conditional Probabilities & Independence Check',
      content: `P(A | B) = ${pAGivenB !== null ? pAGivenB.toFixed(4) : 'Undefined (P(B)=0)'}; P(B | A) = ${pBGivenA !== null ? pBGivenA.toFixed(4) : 'Undefined (P(A)=0)'}. Independence check P(A)·P(B) = ${(pA * pB).toFixed(4)} vs P(A ∩ B) = ${pIntersection.toFixed(4)} → ${isIndependent ? 'Independent' : 'Dependent'}.`,
    },
  ];

  return {
    pA,
    pB,
    pNotA,
    pNotB,
    pIntersection,
    pUnion,
    pNeither,
    pAGivenB,
    pBGivenA,
    isIndependent,
    isMutuallyExclusive,
    steps,
    formula: 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B), \\quad P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}',
  };
}

export interface CombinatoricsResult {
  n: number;
  r: number;
  combinationsExact: string;
  permutationsExact: string;
  factorialNExact: string;
  combinationsWithReplacementExact: string;
  isExactBigInt: boolean;
}

function bigIntFactorial(k: number): bigint {
  let acc = 1n;
  for (let i = 2n; i <= BigInt(k); i++) acc *= i;
  return acc;
}

function bigIntPermutations(n: number, r: number): bigint {
  let acc = 1n;
  for (let i = 0; i < r; i++) {
    acc *= BigInt(n - i);
  }
  return acc;
}

function bigIntCombinations(n: number, r: number): bigint {
  const k = Math.min(r, n - r);
  if (k === 0) return 1n;
  let num = 1n;
  let den = 1n;
  for (let i = 1; i <= k; i++) {
    num *= BigInt(n - k + i);
    den *= BigInt(i);
  }
  return num / den;
}

function formatBigIntReadable(val: bigint): string {
  const str = val.toString();
  if (str.length <= 21) {
    return str.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  const lead = `${str[0]}.${str.slice(1, 7)}`;
  return `${lead} × 10^${str.length - 1}`;
}

export function calculateCombinatorics(n: number, r: number): CombinatoricsResult {
  if (!Number.isInteger(n) || n < 0 || n > 500) {
    throw new Error('Total items n must be an integer between 0 and 500.');
  }
  if (!Number.isInteger(r) || r < 0 || r > n) {
    throw new Error('Chosen items r must be an integer between 0 and n.');
  }

  const comb = bigIntCombinations(n, r);
  const perm = bigIntPermutations(n, r);
  const factN = bigIntFactorial(n);
  const combRep = n === 0 && r === 0 ? 1n : bigIntCombinations(n + r - 1, r);

  return {
    n,
    r,
    combinationsExact: formatBigIntReadable(comb),
    permutationsExact: formatBigIntReadable(perm),
    factorialNExact: formatBigIntReadable(factN),
    combinationsWithReplacementExact: formatBigIntReadable(combRep),
    isExactBigInt: true,
  };
}
