/** Standard fitness formulas. Pure functions — no AI involved. */

export const ACTIVITY_FACTORS = {
  sedentary: 1.2, // little or no exercise
  light: 1.375, // 1–3 days/week
  moderate: 1.55, // 3–5 days/week
  active: 1.725, // 6–7 days/week
  very_active: 1.9, // hard training or physical job
};

const round = (value, step = 1) => Math.round(value / step) * step;

export function bmi(weightKg, heightCm) {
  // Categorise the rounded value so the label always matches the number shown.
  const value = Math.round((weightKg / (heightCm / 100) ** 2) * 10) / 10;
  let category = 'Healthy weight';
  if (value < 18.5) category = 'Underweight';
  else if (value >= 30) category = 'Obese';
  else if (value >= 25) category = 'Overweight';
  return { value, category };
}

/** Basal metabolic rate (Mifflin–St Jeor). */
export function bmr({ sex, age, heightCm, weightKg }) {
  return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'female' ? -161 : 5));
}

/** Daily calorie and macro targets for a goal. */
export function dailyTargets({ sex, age, heightCm, weightKg, activityLevel = 'moderate', goal = 'maintain' }) {
  const base = bmr({ sex, age, heightCm, weightKg });
  const tdee = Math.round(base * (ACTIVITY_FACTORS[activityLevel] ?? 1.55));

  const adjustments = { lose_weight: -500, maintain: 0, improve_fitness: 0, gain_muscle: 250, gain_weight: 400 };
  const minimum = sex === 'female' ? 1200 : 1500; // never recommend below a safe floor
  const calories = Math.max(minimum, round(tdee + (adjustments[goal] ?? 0), 10));

  const proteinPerKg = { lose_weight: 2.0, gain_muscle: 1.8, gain_weight: 1.6 }[goal] ?? 1.6;
  const protein = round(weightKg * proteinPerKg);
  const fat = round((calories * 0.25) / 9);
  const carbs = Math.max(0, round((calories - protein * 4 - fat * 9) / 4));

  return { bmr: base, tdee, calories, protein, carbs, fat };
}

/**
 * U.S. Navy tape-measure body-fat estimate (metric). Needs waist and neck,
 * plus hips for women. Returns null when measurements are missing or implausible.
 */
export function navyBodyFat({ sex, heightCm, waistCm, neckCm, hipsCm }) {
  if (!heightCm || !waistCm || !neckCm) return null;
  let value;
  if (sex === 'female') {
    if (!hipsCm || waistCm + hipsCm - neckCm <= 0) return null;
    value = 495 / (1.29579 - 0.35004 * Math.log10(waistCm + hipsCm - neckCm) + 0.221 * Math.log10(heightCm)) - 450;
  } else {
    if (waistCm - neckCm <= 0) return null;
    value = 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightCm)) - 450;
  }
  return Number.isFinite(value) && value > 2 && value < 70 ? Math.round(value * 10) / 10 : null;
}

/** Body-fat bands (American Council on Exercise), worded kindly. */
const BODY_FAT_BANDS = {
  male: [[6, 'essential'], [14, 'athletic'], [18, 'fit'], [25, 'average'], [Infinity, 'above_average']],
  female: [[14, 'essential'], [21, 'athletic'], [25, 'fit'], [32, 'average'], [Infinity, 'above_average']],
};

export function bodyFatCategory(sex, percent) {
  return BODY_FAT_BANDS[sex === 'female' ? 'female' : 'male'].find(([upper]) => percent < upper)[1];
}

/** Below this, recommending further fat loss is unsafe whatever the AI says. */
export const LEAN_FLOOR = { male: 10, female: 18 };

/** Everything the basic (free) calculator shows. */
export function fullAssessment(input) {
  return {
    bmi: bmi(input.weightKg, input.heightCm),
    ...dailyTargets(input),
    waterLitres: Math.round(input.weightKg * 0.035 * 10) / 10,
  };
}
