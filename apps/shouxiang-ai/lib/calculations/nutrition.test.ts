import { describe, it, expect } from "vitest";
import {
  calculateBMR,
  calculateTDEE,
  calculateDailyCalorieGoal,
  calculateIdealWeightRange,
  calculateBMI,
  getBMICategory,
  calculateMacroTargets,
  estimateWeeksToGoal,
  ACTIVITY_MULTIPLIERS,
} from "./nutrition";

describe("calculateBMR", () => {
  it("should calculate BMR correctly for male", () => {
    // 男性: 70kg, 175cm, 30岁
    // BMR = 10 × 70 + 6.25 × 175 - 5 × 30 + 5
    // BMR = 700 + 1093.75 - 150 + 5 = 1648.75
    const bmr = calculateBMR(70, 175, 30, "male");
    expect(bmr).toBe(1648.75);
  });

  it("should calculate BMR correctly for female", () => {
    // 女性: 60kg, 165cm, 25岁
    // BMR = 10 × 60 + 6.25 × 165 - 5 × 25 - 161
    // BMR = 600 + 1031.25 - 125 - 161 = 1345.25
    const bmr = calculateBMR(60, 165, 25, "female");
    expect(bmr).toBe(1345.25);
  });

  it("should return lower BMR for females than males with same stats", () => {
    const maleBMR = calculateBMR(70, 175, 30, "male");
    const femaleBMR = calculateBMR(70, 175, 30, "female");
    expect(maleBMR).toBeGreaterThan(femaleBMR);
    expect(maleBMR - femaleBMR).toBe(166); // 5 - (-161) = 166
  });

  it("should handle edge case: very young person", () => {
    const bmr = calculateBMR(50, 160, 18, "female");
    expect(bmr).toBeGreaterThan(0);
    expect(bmr).toBeLessThan(2000);
  });

  it("should handle edge case: older person", () => {
    const bmr = calculateBMR(80, 170, 70, "male");
    expect(bmr).toBeGreaterThan(0);
    // Older age reduces BMR
    const youngerBMR = calculateBMR(80, 170, 30, "male");
    expect(bmr).toBeLessThan(youngerBMR);
  });
});

describe("calculateTDEE", () => {
  const baseBMR = 1500;

  it("should calculate TDEE for sedentary activity level", () => {
    const tdee = calculateTDEE(baseBMR, "sedentary");
    expect(tdee).toBe(Math.round(baseBMR * 1.2)); // 1800
  });

  it("should calculate TDEE for light activity level", () => {
    const tdee = calculateTDEE(baseBMR, "light");
    expect(tdee).toBe(Math.round(baseBMR * 1.375)); // 2063
  });

  it("should calculate TDEE for moderate activity level", () => {
    const tdee = calculateTDEE(baseBMR, "moderate");
    expect(tdee).toBe(Math.round(baseBMR * 1.55)); // 2325
  });

  it("should calculate TDEE for active activity level", () => {
    const tdee = calculateTDEE(baseBMR, "active");
    expect(tdee).toBe(Math.round(baseBMR * 1.725)); // 2588
  });

  it("should calculate TDEE for very active activity level", () => {
    const tdee = calculateTDEE(baseBMR, "veryActive");
    expect(tdee).toBe(Math.round(baseBMR * 1.9)); // 2850
  });

  it("should default to sedentary when no activity level provided", () => {
    const tdee = calculateTDEE(baseBMR);
    expect(tdee).toBe(Math.round(baseBMR * ACTIVITY_MULTIPLIERS.sedentary));
  });

  it("should return rounded integer values", () => {
    const tdee = calculateTDEE(1234.56, "moderate");
    expect(Number.isInteger(tdee)).toBe(true);
  });
});

describe("calculateDailyCalorieGoal", () => {
  const baseTDEE = 2000;

  it("should calculate calorie goal for weight loss", () => {
    const goal = calculateDailyCalorieGoal(baseTDEE, "lose");
    expect(goal).toBe(1500); // TDEE - 500
  });

  it("should calculate calorie goal for weight maintenance", () => {
    const goal = calculateDailyCalorieGoal(baseTDEE, "maintain");
    expect(goal).toBe(2000); // TDEE
  });

  it("should calculate calorie goal for weight gain", () => {
    const goal = calculateDailyCalorieGoal(baseTDEE, "gain");
    expect(goal).toBe(2500); // TDEE + 500
  });

  it("should default to lose when no goal provided", () => {
    const goal = calculateDailyCalorieGoal(baseTDEE);
    expect(goal).toBe(baseTDEE - 500);
  });

  it("should return rounded integer values", () => {
    const goal = calculateDailyCalorieGoal(2234.56, "lose");
    expect(Number.isInteger(goal)).toBe(true);
  });
});

describe("calculateIdealWeightRange", () => {
  it("should calculate ideal weight range for 175cm height", () => {
    // 175cm = 1.75m
    // min: 18.5 × 1.75² = 56.65625 ≈ 56.7
    // max: 24.9 × 1.75² = 76.21875 ≈ 76.2 (but rounds to 76.3)
    const range = calculateIdealWeightRange(175);
    expect(range.min).toBe(56.7);
    expect(range.max).toBe(76.3);
  });

  it("should calculate ideal weight range for 165cm height", () => {
    // 165cm = 1.65m
    // min: 18.5 × 1.65² = 50.35125 ≈ 50.4
    // max: 24.9 × 1.65² = 67.77525 ≈ 67.8
    const range = calculateIdealWeightRange(165);
    expect(range.min).toBe(50.4);
    expect(range.max).toBe(67.8);
  });

  it("should always have max greater than min", () => {
    const range = calculateIdealWeightRange(170);
    expect(range.max).toBeGreaterThan(range.min);
  });

  it("should handle very short height", () => {
    const range = calculateIdealWeightRange(150);
    expect(range.min).toBeGreaterThan(0);
    expect(range.max).toBeGreaterThan(range.min);
  });

  it("should handle very tall height", () => {
    const range = calculateIdealWeightRange(200);
    expect(range.min).toBeGreaterThan(0);
    expect(range.max).toBeGreaterThan(range.min);
  });
});

describe("calculateBMI", () => {
  it("should calculate BMI correctly", () => {
    // 70kg, 175cm = 1.75m
    // BMI = 70 / (1.75²) = 70 / 3.0625 = 22.857... ≈ 22.9
    const bmi = calculateBMI(70, 175);
    expect(bmi).toBe(22.9);
  });

  it("should calculate BMI for underweight person", () => {
    // 50kg, 175cm
    // BMI = 50 / 3.0625 = 16.326... ≈ 16.3
    const bmi = calculateBMI(50, 175);
    expect(bmi).toBe(16.3);
  });

  it("should calculate BMI for overweight person", () => {
    // 90kg, 170cm = 1.7m
    // BMI = 90 / 2.89 = 31.141... ≈ 31.1
    const bmi = calculateBMI(90, 170);
    expect(bmi).toBe(31.1);
  });

  it("should return value with one decimal place", () => {
    const bmi = calculateBMI(65, 170);
    const decimalPlaces = bmi.toString().split(".")[1]?.length || 0;
    expect(decimalPlaces).toBeLessThanOrEqual(1);
  });
});

describe("getBMICategory", () => {
  it("should classify as underweight", () => {
    expect(getBMICategory(17.5)).toBe("偏瘦");
    expect(getBMICategory(18.4)).toBe("偏瘦");
  });

  it("should classify as normal", () => {
    expect(getBMICategory(18.5)).toBe("正常");
    expect(getBMICategory(22.0)).toBe("正常");
    expect(getBMICategory(23.9)).toBe("正常");
  });

  it("should classify as overweight", () => {
    expect(getBMICategory(24.0)).toBe("超重");
    expect(getBMICategory(26.0)).toBe("超重");
    expect(getBMICategory(27.9)).toBe("超重");
  });

  it("should classify as obese", () => {
    expect(getBMICategory(28.0)).toBe("肥胖");
    expect(getBMICategory(30.0)).toBe("肥胖");
    expect(getBMICategory(35.0)).toBe("肥胖");
  });

  it("should handle boundary values correctly", () => {
    expect(getBMICategory(18.5)).not.toBe("偏瘦");
    expect(getBMICategory(24.0)).not.toBe("正常");
    expect(getBMICategory(28.0)).not.toBe("超重");
  });
});

describe("calculateMacroTargets", () => {
  it("should calculate macro targets correctly for 2000 calories", () => {
    // 2000卡路里
    // 蛋白质: 2000 × 0.3 / 4 = 150g
    // 碳水: 2000 × 0.4 / 4 = 200g
    // 脂肪: 2000 × 0.3 / 9 = 66.666... ≈ 67g
    const macros = calculateMacroTargets(2000);
    expect(macros.protein).toBe(150);
    expect(macros.carbs).toBe(200);
    expect(macros.fat).toBe(67);
  });

  it("should calculate macro targets correctly for 1500 calories", () => {
    // 1500卡路里
    // 蛋白质: 1500 × 0.3 / 4 = 112.5 ≈ 113g
    // 碳水: 1500 × 0.4 / 4 = 150g
    // 脂肪: 1500 × 0.3 / 9 = 50g
    const macros = calculateMacroTargets(1500);
    expect(macros.protein).toBe(113);
    expect(macros.carbs).toBe(150);
    expect(macros.fat).toBe(50);
  });

  it("should return integers", () => {
    const macros = calculateMacroTargets(2234);
    expect(Number.isInteger(macros.protein)).toBe(true);
    expect(Number.isInteger(macros.carbs)).toBe(true);
    expect(Number.isInteger(macros.fat)).toBe(true);
  });

  it("should handle edge case: very low calorie goal", () => {
    const macros = calculateMacroTargets(1000);
    expect(macros.protein).toBeGreaterThan(0);
    expect(macros.carbs).toBeGreaterThan(0);
    expect(macros.fat).toBeGreaterThan(0);
  });

  it("should handle edge case: very high calorie goal", () => {
    const macros = calculateMacroTargets(4000);
    expect(macros.protein).toBe(300);
    expect(macros.carbs).toBe(400);
    expect(macros.fat).toBe(133);
  });
});

describe("estimateWeeksToGoal", () => {
  it("should estimate weeks for weight loss", () => {
    // 从 80kg 到 70kg，减重 10kg
    // 每周 0.5kg，需要 20 周
    const weeks = estimateWeeksToGoal(80, 70);
    expect(weeks).toBe(20);
  });

  it("should estimate weeks for weight gain", () => {
    // 从 60kg 到 65kg，增重 5kg
    // 每周 0.5kg，需要 10 周
    const weeks = estimateWeeksToGoal(60, 65);
    expect(weeks).toBe(10);
  });

  it("should handle same weight", () => {
    const weeks = estimateWeeksToGoal(70, 70);
    expect(weeks).toBe(0);
  });

  it("should handle small weight difference", () => {
    // 0.3kg 差异，需要向上取整到 1 周
    const weeks = estimateWeeksToGoal(70, 70.3);
    expect(weeks).toBe(1);
  });

  it("should always return positive weeks", () => {
    const weeks1 = estimateWeeksToGoal(80, 70);
    const weeks2 = estimateWeeksToGoal(70, 80);
    expect(weeks1).toBeGreaterThanOrEqual(0);
    expect(weeks2).toBeGreaterThanOrEqual(0);
    expect(weeks1).toBe(weeks2); // 应该是绝对值
  });

  it("should round up partial weeks", () => {
    // 0.6kg 需要 1.2 周，向上取整为 2 周
    const weeks = estimateWeeksToGoal(70, 70.6);
    expect(weeks).toBe(2);
  });
});
