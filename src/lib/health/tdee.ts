/**
 * Energy Expenditure (BMR & TDEE) estimation engine.
 * Implements Mifflin-St Jeor (1990) and optional Katch-McArdle (body fat % available).
 */

export type BiologicalSex = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very' | 'extra';
export type TdeeEquation = 'mifflin_st_jeor' | 'katch_mcardle';

export interface TdeeInput {
  unitSystem: 'metric' | 'imperial';
  sex: BiologicalSex;
  age: number;
  weightKg?: number;
  heightCm?: number;
  weightLbs?: number;
  heightFeet?: number;
  heightInches?: number;
  activityLevel: ActivityLevel;
  equation: TdeeEquation;
  bodyFatPercent?: number;
}

export interface ActivityOption {
  id: ActivityLevel;
  label: string;
  multiplier: number;
  description: string;
}

export const ACTIVITY_LEVELS: ActivityOption[] = [
  { id: 'sedentary', label: 'Sedentary (1.2×)', multiplier: 1.2, description: 'Desk work, little or no structured exercise' },
  { id: 'light', label: 'Lightly Active (1.375×)', multiplier: 1.375, description: 'Light exercise or sports 1–3 days/week' },
  { id: 'moderate', label: 'Moderately Active (1.55×)', multiplier: 1.55, description: 'Moderate exercise 3–5 days/week' },
  { id: 'very', label: 'Very Active (1.725×)', multiplier: 1.725, description: 'Hard training 6–7 days/week' },
  { id: 'extra', label: 'Extra Active (1.9×)', multiplier: 1.9, description: 'Physical job plus twice-daily training' },
];

export interface TdeeResult {
  equationUsed: TdeeEquation;
  bmr: number;
  tdee: number;
  activityMultiplier: number;
  weightKg: number;
  heightCm: number;
  allActivityTdees: { id: ActivityLevel; label: string; multiplier: number; calories: number }[];
  goals: {
    mildLoss: number;
    moderateLoss: number;
    maintenance: number;
    leanGain: number;
  };
  macrosBalancedMaintenance: {
    proteinGrams: number;
    fatGrams: number;
    carbsGrams: number;
  };
  formula: string;
  steps: { title: string; content: string }[];
  disclaimer: string;
}

export function calculateTdee(input: TdeeInput): TdeeResult {
  const { unitSystem, sex, age, activityLevel, equation, bodyFatPercent } = input;

  if (!Number.isFinite(age) || age < 15 || age > 100) {
    throw new Error('Adult age must be between 15 and 100 years.');
  }

  let weightKg = 0;
  let heightCm = 0;

  if (unitSystem === 'metric') {
    const w = input.weightKg ?? NaN;
    const h = input.heightCm ?? NaN;
    if (!Number.isFinite(w) || w < 25 || w > 400) {
      throw new Error('Weight must be between 25 and 400 kg.');
    }
    if (!Number.isFinite(h) || h < 100 || h > 260) {
      throw new Error('Height must be between 100 and 260 cm.');
    }
    weightKg = w;
    heightCm = h;
  } else {
    const wLbs = input.weightLbs ?? NaN;
    const ft = input.heightFeet ?? 0;
    const inches = input.heightInches ?? 0;
    const totalIn = ft * 12 + inches;
    if (!Number.isFinite(wLbs) || wLbs < 55 || wLbs > 880) {
      throw new Error('Weight must be between 55 and 880 lbs.');
    }
    if (!Number.isFinite(ft) || !Number.isFinite(inches) || ft < 0 || inches < 0 || totalIn < 40 || totalIn > 102) {
      throw new Error('Height must be between 40 and 102 total inches.');
    }
    weightKg = wLbs * 0.45359237;
    heightCm = totalIn * 2.54;
  }

  let bmr = 0;
  let formula = '';
  const steps: { title: string; content: string }[] = [];

  if (equation === 'katch_mcardle') {
    if (bodyFatPercent === undefined || !Number.isFinite(bodyFatPercent) || bodyFatPercent < 3 || bodyFatPercent > 65) {
      throw new Error('Katch-McArdle requires a valid body fat percentage between 3% and 65%.');
    }
    const leanBodyMassKg = weightKg * (1 - bodyFatPercent / 100);
    bmr = 370 + 21.6 * leanBodyMassKg;
    formula = '\\text{BMR} = 370 + 21.6 \\times \\text{LBM}_{\\text{kg}}';
    steps.push({
      title: 'Step 1: Compute Lean Body Mass (LBM)',
      content: `LBM = ${weightKg.toFixed(2)} kg × (1 − ${bodyFatPercent}/100) = ${leanBodyMassKg.toFixed(2)} kg.`,
    });
    steps.push({
      title: 'Step 2: Calculate Katch-McArdle BMR',
      content: `BMR = 370 + 21.6 × ${leanBodyMassKg.toFixed(2)} = ${Math.round(bmr)} kcal/day.`,
    });
  } else {
    const sexOffset = sex === 'male' ? 5 : -161;
    bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + sexOffset;
    formula =
      sex === 'male'
        ? '\\text{BMR} = 10W + 6.25H - 5A + 5'
        : '\\text{BMR} = 10W + 6.25H - 5A - 161';
    steps.push({
      title: 'Step 1: Standardize Inputs & Compute Mifflin-St Jeor BMR',
      content: `W = ${weightKg.toFixed(2)} kg, H = ${heightCm.toFixed(1)} cm, Age = ${age}. BMR = (10×${weightKg.toFixed(1)}) + (6.25×${heightCm.toFixed(1)}) − (5×${age}) ${sex === 'male' ? '+ 5' : '− 161'} = ${Math.round(bmr)} kcal/day.`,
    });
  }

  const actObj = ACTIVITY_LEVELS.find((a) => a.id === activityLevel) || ACTIVITY_LEVELS[2];
  const tdee = bmr * actObj.multiplier;

  steps.push({
    title: 'Step 2: Multiply by Physical Activity Factor',
    content: `TDEE = ${Math.round(bmr)} × ${actObj.multiplier} (${actObj.label}) = ${Math.round(tdee)} kcal/day.`,
  });

  const allActivityTdees = ACTIVITY_LEVELS.map((a) => ({
    id: a.id,
    label: a.label,
    multiplier: a.multiplier,
    calories: Math.round(bmr * a.multiplier),
  }));

  // 30% Protein / 25% Fat / 45% Carbs reference split at maintenance TDEE
  const macrosBalancedMaintenance = {
    proteinGrams: Math.round((tdee * 0.3) / 4),
    fatGrams: Math.round((tdee * 0.25) / 9),
    carbsGrams: Math.round((tdee * 0.45) / 4),
  };

  return {
    equationUsed: equation,
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    activityMultiplier: actObj.multiplier,
    weightKg,
    heightCm,
    allActivityTdees,
    goals: {
      mildLoss: Math.max(1200, Math.round(tdee - 250)),
      moderateLoss: Math.max(1200, Math.round(tdee - 500)),
      maintenance: Math.round(tdee),
      leanGain: Math.round(tdee + 300),
    },
    macrosBalancedMaintenance,
    formula,
    steps,
    disclaimer:
      'Predictive equations estimate population-average resting and daily expenditure within roughly ±10%. Individual metabolism varies with genetics, hormones, and body composition; consult a healthcare professional or registered dietitian for medical nutrition plans.',
  };
}
