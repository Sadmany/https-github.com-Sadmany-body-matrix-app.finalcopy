export interface HealthInputs {
  gender: 'male' | 'female';
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goal: 'lose' | 'maintain' | 'gain' | 'gain_weight';
  waistCm?: number;
}

export interface HealthResults {
  bmi: number;
  bmiCategory: string;
  bmr: number;
  tdee: number;
  lbm: number;
  lbmPercent: number;
  fatPercent: number;
  ibw: number;
  ibwLow: number;
  ibwHigh: number;
  targetCalories: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
  proteinCal: number;
  fatCal: number;
  carbsCal: number;
  waterLiters: number;
  waterMl: number;
  whr?: number;
  whrRisk?: string;
  healthTip: string;
  isCritical: boolean;
  goalConflict?: string;
}

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const WATER_BONUS = {
  sedentary: 0,
  light: 0.35,
  moderate: 0.5,
  active: 0.7,
  very_active: 1.0,
};

export function calculateAll(inputs: HealthInputs): HealthResults {
  const { gender, age, heightCm, weightKg, activityLevel, goal, waistCm } = inputs;
  const heightM = heightCm / 100;

  // BMI
  const bmi = weightKg / (heightM * heightM);
  let bmiCategory = 'Normal';
  if (bmi < 18.5) bmiCategory = 'Underweight';
  else if (bmi < 25) bmiCategory = 'Normal';
  else if (bmi < 30) bmiCategory = 'Overweight';
  else bmiCategory = 'Obese';

  // BMR (Mifflin-St Jeor)
  const bmr = gender === 'male'
    ? (10 * weightKg) + (6.25 * heightCm) - (5 * age) + 5
    : (10 * weightKg) + (6.25 * heightCm) - (5 * age) - 161;

  // TDEE
  const tdee = bmr * ACTIVITY_MULTIPLIERS[activityLevel];

  // LBM (Boer)
  const lbm = gender === 'male'
    ? (0.407 * weightKg) + (0.267 * heightCm) - 19.2
    : (0.252 * weightKg) + (0.473 * heightCm) - 48.3;
  const lbmPercent = (lbm / weightKg) * 100;
  const fatPercent = 100 - lbmPercent;

  // IBW (Devine)
  const heightInches = heightCm / 2.54;
  let ibw: number;
  if (heightInches <= 60) {
    ibw = gender === 'male' ? 50 : 45.5;
  } else {
    ibw = gender === 'male'
      ? 50 + 2.3 * (heightInches - 60)
      : 45.5 + 2.3 * (heightInches - 60);
  }
  const ibwLow = ibw * 0.9;
  const ibwHigh = ibw * 1.1;

  // Macros
  let targetCalories = tdee;
  let proteinG: number;
  let fatCal: number;

  if (goal === 'lose') {
    targetCalories = tdee - 300;
    proteinG = 2.0 * weightKg;
    fatCal = targetCalories * 0.25;
  } else if (goal === 'gain') {
    targetCalories = tdee + 300;
    proteinG = 2.0 * weightKg;
    fatCal = targetCalories * 0.25;
  } else if (goal === 'gain_weight') {
    targetCalories = tdee + 500;
    proteinG = 1.6 * weightKg;
    fatCal = targetCalories * 0.30;
  } else {
    proteinG = 2.0 * weightKg;
    fatCal = targetCalories * 0.25;
  }

  const proteinCal = proteinG * 4;
  const fatG = fatCal / 9;
  const carbsCal = targetCalories - proteinCal - fatCal;
  const carbsG = Math.max(0, carbsCal / 4);

  // Water
  const waterBase = weightKg * 0.033;
  const waterLiters = waterBase + WATER_BONUS[activityLevel];
  const waterMl = Math.round(waterLiters * 1000);

  // WHtR
  let whr: number | undefined;
  let whrRisk: string | undefined;
  if (waistCm) {
    whr = waistCm / heightCm;
    if (bmi > 35 || weightKg > 150) {
      whrRisk = 'High Risk';
    } else if (whr <= 0.5) {
      whrRisk = 'Healthy';
    } else if (whr <= 0.59) {
      whrRisk = 'Moderate Risk';
    } else {
      whrRisk = 'High Risk';
    }
  }

  // Critical check
  const isCritical = checkCritical(bmi, bmr, whr, weightKg, age, heightCm);

  // Goal conflict detection
  const goalConflict = detectGoalConflict(bmi, goal);

  // Health tip
  let healthTip: string;
  if (isCritical) {
    healthTip = "Your health results are outside the normal range. Some of your numbers indicate a serious health concern. Please consult a doctor or medical professional as soon as possible. Do not rely on this report alone.";
  } else if (goalConflict) {
    healthTip = goalConflict;
  } else {
    healthTip = generateHealthTip(bmiCategory, goal, activityLevel);
  }

  return {
    bmi: Math.round(bmi * 10) / 10,
    bmiCategory,
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    lbm: Math.round(lbm * 10) / 10,
    lbmPercent: Math.round(lbmPercent * 10) / 10,
    fatPercent: Math.round(fatPercent * 10) / 10,
    ibw: Math.round(ibw * 10) / 10,
    ibwLow: Math.round(ibwLow * 10) / 10,
    ibwHigh: Math.round(ibwHigh * 10) / 10,
    targetCalories: Math.round(targetCalories),
    proteinG: Math.round(proteinG),
    fatG: Math.round(fatG),
    carbsG: Math.round(carbsG),
    proteinCal: Math.round(proteinCal),
    fatCal: Math.round(fatCal),
    carbsCal: Math.round(carbsCal),
    waterLiters: Math.round(waterLiters * 10) / 10,
    waterMl,
    whr: whr ? Math.round(whr * 1000) / 1000 : undefined,
    whrRisk,
    healthTip,
    isCritical,
    goalConflict: goalConflict || undefined,
  };
}

function checkCritical(bmi: number, bmr: number, whr: number | undefined, weightKg: number, age: number, heightCm: number): boolean {
  if (bmi > 35 || bmi < 15) return true;
  if (whr !== undefined && whr > 0.6) return true;
  if (weightKg > 140 || weightKg < 30) return true;
  if (heightCm < 120) return true;
  if ((age < 10 || age > 80) && (weightKg > 120 || weightKg < 35)) return true;
  if (bmr < 500 || bmr > 4000) return true;
  return false;
}

function detectGoalConflict(bmi: number, goal: string): string | null {
  if (bmi > 25 && (goal === 'gain_weight' || goal === 'gain')) {
    return `Your BMI of ${Math.round(bmi * 10) / 10} is above the normal range. Pursuing a weight or muscle gain goal at this stage could increase health risks. We strongly recommend consulting a doctor or nutritionist before proceeding with this plan.`;
  }
  if (bmi < 18.5 && goal === 'lose') {
    return `Your BMI of ${Math.round(bmi * 10) / 10} is below the normal range. A fat loss goal may be harmful at this stage and could lead to further health complications. Please consult a healthcare professional before reducing your calorie intake.`;
  }
  if (bmi > 30 && goal === 'maintain') {
    return `Your BMI of ${Math.round(bmi * 10) / 10} falls in the obese range. Maintaining your current weight without intervention may increase long term health risks. We strongly recommend consulting a doctor or nutritionist for a guided plan.`;
  }
  if (bmi > 35 && goal !== 'lose') {
    return `Your BMI of ${Math.round(bmi * 10) / 10} is significantly above the normal range. Any goal other than fat loss may pose serious health risks at this level. Please consult a medical professional before proceeding.`;
  }
  if (bmi < 16 && goal === 'gain') {
    return `Your BMI of ${Math.round(bmi * 10) / 10} is critically low. A muscle gain focused goal may not be appropriate until your weight reaches a healthier baseline. Please consult a healthcare professional for guidance.`;
  }
  return null;
}

function generateHealthTip(bmiCategory: string, goal: string, activity: string): string {
  if (bmiCategory === 'Underweight') {
    return "Your BMI suggests you're underweight. Focus on nutrient dense meals with adequate protein and healthy fats to build a stronger foundation. Consider consulting a nutritionist for a personalized plan.";
  }
  if (bmiCategory === 'Normal' && goal === 'gain') {
    return "Your BMI is in the normal range, which is a great foundation! To build muscle efficiently, hit your protein targets daily and stay consistent with progressive resistance training.";
  }
  if (bmiCategory === 'Normal' && goal === 'gain_weight') {
    return "Your BMI is in the normal range. To gain weight effectively, focus on a calorie surplus with balanced meals and consistent eating habits. Pair it with regular activity to ensure healthy gains.";
  }
  if (bmiCategory === 'Normal' && goal === 'lose') {
    return "You're already at a healthy weight. A slight caloric deficit combined with strength training will help you lean out while preserving muscle mass.";
  }
  if (bmiCategory === 'Normal') {
    return "Your BMI is in the healthy range, keep it up! Maintain your current habits and focus on consistent hydration and balanced macros for long term wellness.";
  }
  if (bmiCategory === 'Overweight' && activity === 'sedentary') {
    return "Your BMI is slightly above the normal range. Even light daily activity like walking 30 minutes can make a significant difference. Pair it with mindful eating for best results.";
  }
  if (bmiCategory === 'Overweight') {
    return "Your BMI is in the overweight range, but your active lifestyle is a strong advantage. Focus on hitting your calorie and protein targets to optimize your body composition.";
  }
  return "Your BMI indicates obesity, but every journey starts with a single step. Focus on sustainable changes like small caloric deficits, regular movement, and adequate hydration. These will compound over time.";
}

export const ACTIVITY_LABELS: Record<string, string> = {
  sedentary: 'Sedentary',
  light: 'Lightly Active',
  moderate: 'Moderately Active',
  active: 'Very Active',
  very_active: 'Extra Active',
};

export const GOAL_LABELS: Record<string, string> = {
  lose: 'Lose Fat',
  maintain: 'Maintain',
  gain: 'Gain Muscle',
  gain_weight: 'Gain Weight',
};
