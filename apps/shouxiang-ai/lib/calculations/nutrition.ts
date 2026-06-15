import type { UserProfile } from "@/types";

/**
 * 使用Mifflin-St Jeor公式计算基础代谢率 (BMR)
 * 这是目前最准确的BMR计算公式之一
 *
 * 男性: BMR = 10 × 体重(kg) + 6.25 × 身高(cm) - 5 × 年龄 + 5
 * 女性: BMR = 10 × 体重(kg) + 6.25 × 身高(cm) - 5 × 年龄 - 161
 */
export function calculateBMR(params: {
  weight: number;
  height: number;
  age: number;
  gender: "male" | "female";
}): number {
  const { weight, height, age, gender } = params;
  const base = 10 * weight + 6.25 * height - 5 * age;
  return gender === "male" ? base + 5 : base - 161;
}

import type { ActivityLevel } from "@/types";

/**
 * 活动系数
 * sedentary: 久坐 (几乎不运动)
 * light: 轻度活动 (每周1-3天运动)
 * moderate: 中度活动 (每周3-5天运动)
 * active: 高度活动 (每周6-7天运动)
 * very_active: 非常活跃 (每天2次运动或体力劳动)
 */
export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/**
 * 计算每日总能量消耗 (TDEE)
 * TDEE = BMR × 活动系数
 */
export function calculateTDEE(
  bmr: number,
  activityLevel: ActivityLevel = "sedentary",
): number {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

/**
 * 计算每日热量目标
 * 减重: TDEE - 500 (每周减重约0.5kg)
 * 维持: TDEE
 * 增重: TDEE + 500
 */
export function calculateDailyCalorieGoal(
  tdee: number,
  goal: "lose" | "maintain" | "gain" = "lose",
): number {
  switch (goal) {
    case "lose":
      return Math.round(tdee - 500);
    case "gain":
      return Math.round(tdee + 500);
    default:
      return tdee;
  }
}

/**
 * 计算理想体重范围 (基于BMI)
 * 健康BMI范围: 18.5 - 24.9
 */
export function calculateIdealWeightRange(height: number): {
  min: number;
  max: number;
} {
  const heightInMeters = height / 100;
  const minWeight = 18.5 * heightInMeters * heightInMeters;
  const maxWeight = 24.9 * heightInMeters * heightInMeters;

  return {
    min: Math.round(minWeight * 10) / 10,
    max: Math.round(maxWeight * 10) / 10,
  };
}

/**
 * 计算BMI
 */
export function calculateBMI(weight: number, height: number): number {
  const heightInMeters = height / 100;
  return Math.round((weight / (heightInMeters * heightInMeters)) * 10) / 10;
}

/**
 * 获取BMI分类
 */
export function getBMICategory(bmi: number): string {
  if (bmi < 18.5) return "偏瘦";
  if (bmi < 24) return "正常";
  if (bmi < 28) return "超重";
  return "肥胖";
}

/**
 * 计算宏量营养素分配 (蛋白质/碳水/脂肪)
 * 推荐比例: 30% 蛋白质, 40% 碳水, 30% 脂肪
 */
export function calculateMacroTargets(dailyCalories: number): {
  protein: number;
  carbs: number;
  fat: number;
} {
  // 1g蛋白质 = 4卡, 1g碳水 = 4卡, 1g脂肪 = 9卡
  return {
    protein: Math.round((dailyCalories * 0.3) / 4),
    carbs: Math.round((dailyCalories * 0.4) / 4),
    fat: Math.round((dailyCalories * 0.3) / 9),
  };
}

/**
 * 更新用户资料中的计算字段
 */
export function updateUserProfileCalculations(
  profile: Partial<UserProfile>,
  activityLevel: ActivityLevel = "sedentary",
): Partial<UserProfile> {
  if (!profile.weight || !profile.height || !profile.age || !profile.gender) {
    return profile;
  }

  const bmr = calculateBMR({
    weight: profile.weight,
    height: profile.height,
    age: profile.age,
    gender: profile.gender,
  });
  const tdee = calculateTDEE(bmr, activityLevel);
  const dailyCalorieGoal = calculateDailyCalorieGoal(tdee, "lose");

  return {
    ...profile,
    bmr,
    tdee,
    dailyCalorieGoal,
  };
}

/**
 * 预估达到目标体重所需时间 (周)
 * 假设: 每周减重0.5kg (安全减重速度)
 */
export function estimateWeeksToGoal(
  currentWeight: number,
  goalWeight: number,
): number {
  const weightDiff = Math.abs(currentWeight - goalWeight);
  return Math.ceil(weightDiff / 0.5);
}
