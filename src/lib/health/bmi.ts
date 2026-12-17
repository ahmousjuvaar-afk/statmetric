/**
 * Adult Body Mass Index (BMI) & anthropometric reference engine.
 * Intended strictly for adult reference (age 20+); not a medical diagnosis.
 */

export type UnitSystem = 'metric' | 'imperial';

export interface BmiInput {
  unitSystem: UnitSystem;
  weightKg?: number;
  heightCm?: number;
  weightLbs?: number;
  heightFeet?: number;
  heightInches?: number;
  standardRegion?: 'who_global' | 'asian_pacific';
}

export interface BmiResult {
  bmi: number;
  ponderalIndex: number;
  weightKg: number;
  heightM: number;
  category: string;
  categoryDetail: string;
  categoryTone: 'underweight' | 'healthy' | 'overweight' | 'obese';
  healthyWeightRangeKg: { min: number; max: number };
  healthyWeightRangeLbs: { min: number; max: number };
  bmiPrime: number;
  formula: string;
  steps: { title: string; content: string }[];
  disclaimer: string;
}

export function calculateBmi(input: BmiInput): BmiResult {
  const { unitSystem, standardRegion = 'who_global' } = input;

  let weightKg = 0;
  let heightM = 0;

  if (unitSystem === 'metric') {
    const w = input.weightKg ?? NaN;
    const hCm = input.heightCm ?? NaN;
    if (!Number.isFinite(w) || w <= 0 || w > 500) {
      throw new Error('Enter a realistic weight in kilograms between 1 and 500 kg.');
    }
    if (!Number.isFinite(hCm) || hCm < 50 || hCm > 280) {
      throw new Error('Enter a realistic height in centimeters between 50 and 280 cm.');
    }
    weightKg = w;
    heightM = hCm / 100;
  } else {
    const wLbs = input.weightLbs ?? NaN;
    const ft = input.heightFeet ?? 0;
    const inches = input.heightInches ?? 0;
    const totalInches = ft * 12 + inches;
    if (!Number.isFinite(wLbs) || wLbs <= 0 || wLbs > 1100) {
      throw new Error('Enter a realistic weight in pounds between 1 and 1,100 lbs.');
    }
    if (!Number.isFinite(ft) || !Number.isFinite(inches) || ft < 0 || inches < 0 || totalInches < 20 || totalInches > 110) {
      throw new Error('Enter a realistic height between 20 and 110 total inches.');
    }
    weightKg = wLbs * 0.45359237;
    heightM = totalInches * 0.0254;
  }

  const bmi = weightKg / (heightM * heightM);
  const ponderalIndex = weightKg / (heightM * heightM * heightM);

  const upperHealthyBmi = standardRegion === 'asian_pacific' ? 22.9 : 24.9;
  const bmiPrime = bmi / 25;

  let category = '';
  let categoryDetail = '';
  let categoryTone: BmiResult['categoryTone'] = 'healthy';

  if (standardRegion === 'asian_pacific') {
    if (bmi < 18.5) {
      category = 'Underweight';
      categoryDetail = 'Below 18.5 kg/m² (WHO Asia-Pacific adult reference)';
      categoryTone = 'underweight';
    } else if (bmi < 23.0) {
      category = 'Normal / Healthy Weight';
      categoryDetail = '18.5 – 22.9 kg/m² (WHO Asia-Pacific adult reference)';
      categoryTone = 'healthy';
    } else if (bmi < 25.0) {
      category = 'Overweight (At Risk)';
      categoryDetail = '23.0 – 24.9 kg/m² (WHO Asia-Pacific adult reference)';
      categoryTone = 'overweight';
    } else if (bmi < 30.0) {
      category = 'Obese Class I';
      categoryDetail = '25.0 – 29.9 kg/m² (WHO Asia-Pacific adult reference)';
      categoryTone = 'obese';
    } else {
      category = 'Obese Class II';
      categoryDetail = '≥ 30.0 kg/m² (WHO Asia-Pacific adult reference)';
      categoryTone = 'obese';
    }
  } else {
    if (bmi < 18.5) {
      category = 'Underweight';
      categoryDetail = 'Below 18.5 kg/m² (WHO / CDC adult threshold)';
      categoryTone = 'underweight';
    } else if (bmi < 25.0) {
      category = 'Healthy Weight';
      categoryDetail = '18.5 – 24.9 kg/m² (WHO / CDC adult threshold)';
      categoryTone = 'healthy';
    } else if (bmi < 30.0) {
      category = 'Overweight';
      categoryDetail = '25.0 – 29.9 kg/m² (WHO / CDC adult threshold)';
      categoryTone = 'overweight';
    } else if (bmi < 35.0) {
      category = 'Obesity Class I';
      categoryDetail = '30.0 – 34.9 kg/m² (WHO / CDC adult threshold)';
      categoryTone = 'obese';
    } else if (bmi < 40.0) {
      category = 'Obesity Class II';
      categoryDetail = '35.0 – 39.9 kg/m² (WHO / CDC adult threshold)';
      categoryTone = 'obese';
    } else {
      category = 'Obesity Class III';
      categoryDetail = '≥ 40.0 kg/m² (WHO / CDC adult threshold)';
      categoryTone = 'obese';
    }
  }

  const minHealthyKg = 18.5 * heightM * heightM;
  const maxHealthyKg = upperHealthyBmi * heightM * heightM;

  const healthyWeightRangeKg = { min: minHealthyKg, max: maxHealthyKg };
  const healthyWeightRangeLbs = {
    min: minHealthyKg / 0.45359237,
    max: maxHealthyKg / 0.45359237,
  };

  const formula =
    unitSystem === 'metric'
      ? '\\text{BMI} = \\frac{\\text{weight (kg)}}{\\text{height (m)}^2}'
      : '\\text{BMI} = \\frac{\\text{weight (lbs)} \\times 703}{\\text{height (in)}^2}';

  const steps = [
    {
      title: 'Standardize Measurements to SI Units',
      content: `Weight = ${weightKg.toFixed(2)} kg; Height = ${heightM.toFixed(4)} m (Height² = ${(heightM * heightM).toFixed(4)} m²).`,
    },
    {
      title: 'Compute Body Mass Index',
      content: `BMI = ${weightKg.toFixed(2)} / ${(heightM * heightM).toFixed(4)} = ${bmi.toFixed(2)} kg/m². Ponderal Index = ${ponderalIndex.toFixed(2)} kg/m³.`,
    },
    {
      title: 'Reference Weight Range for Your Height',
      content: `For BMI between 18.5 and ${upperHealthyBmi}, the reference weight interval is ${minHealthyKg.toFixed(1)}–${maxHealthyKg.toFixed(1)} kg (${healthyWeightRangeLbs.min.toFixed(1)}–${healthyWeightRangeLbs.max.toFixed(1)} lbs).`,
    },
  ];

  return {
    bmi,
    ponderalIndex,
    weightKg,
    heightM,
    category,
    categoryDetail,
    categoryTone,
    healthyWeightRangeKg,
    healthyWeightRangeLbs,
    bmiPrime,
    formula,
    steps,
    disclaimer:
      'Adult screening reference only (ages 20+). BMI does not distinguish lean muscle mass from body fat, bone density, or fat distribution, and is not a clinical diagnosis.',
  };
}
