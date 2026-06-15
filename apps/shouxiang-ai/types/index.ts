/**
 * 用户资料接口
 */
/**
 * 活动系数
 * sedentary: 久坐 (几乎不运动)
 * light: 轻度活动 (每周1-3天运动)
 * moderate: 中度活动 (每周3-5天运动)
 * active: 高度活动 (每周6-7天运动)
 * veryActive: 非常活跃 (每天2次运动或体力劳动)
 */
export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "veryActive";

export interface UserProfile {
  id: string;
  gender: "male" | "female";
  age: number;
  height: number; // cm
  weight: number; // kg
  goalWeight: number; // kg
  bmr: number; // 基础代谢率 (Basal Metabolic Rate)
  tdee: number; // 每日总能量消耗 (Total Daily Energy Expenditure)
  dailyCalorieGoal: number; // 每日热量目标
  activityLevel: ActivityLevel;
  createdAt: string;
  updatedAt: string;
}

/**
 * 食物项接口
 */
export interface FoodItem {
  id: string;
  name: string;
  category: string;
  weight: number; // 克
  calories: number; // 千卡
  protein: number; // 克
  carbs: number; // 克
  fat: number; // 克
  confidence?: number; // AI识别置信度 (0-1)
}

/**
 * 食物记录接口
 */
export interface FoodEntry {
  id: string;
  userId: string;
  timestamp: string;
  imageUrl?: string; // 本地 blob URL
  foodItems: FoodItem[];
  totalCalories: number;
  macros: {
    protein: number;
    carbs: number;
    fat: number;
  };
  mealType?: "breakfast" | "lunch" | "dinner" | "snack";
  notes?: string;
}

/**
 * 体脂记录接口
 */
export interface BodyFatEntry {
  id: string;
  userId: string;
  timestamp: string;
  imageUrl?: string; // 本地 blob URL
  bodyFatPercentage: number; // 体脂率百分比
  confidence: number; // 置信度 (0-1)
  method: "ai_vision" | "manual"; // 测量方法
  notes?: string;
}

/**
 * 食物识别结果
 */
export interface FoodRecognitionResult {
  foodItems: FoodItem[];
  totalCalories: number;
  macros: {
    protein: number;
    carbs: number;
    fat: number;
  };
  warnings?: string[];
}

/**
 * 体脂分析参数
 */
export interface BodyFatAnalysisParams {
  image: string; // base64
  gender: "male" | "female";
  age: number;
  height: number;
  weight: number;
}

/**
 * 体脂分析结果
 */
export interface BodyFatAnalysisResult {
  bodyFatPercentage: number;
  confidence: number;
  disclaimer: string;
  recommendations?: string[];
}

/**
 * API错误响应
 */
export interface APIError {
  error: string;
  message: string;
  code?: string;
  details?: unknown;
}

/**
 * 食物数据库条目
 */
export interface FoodDatabaseEntry {
  id: string;
  name: string;
  category: string;
  calories: number; // 每100克的热量
  protein: number; // 每100克的蛋白质
  carbs: number; // 每100克的碳水化合物
  fat: number; // 每100克的脂肪
  fiber?: number; // 每100克的纤维
  sodium?: number; // 每100克的钠
  aliases?: string[]; // 别名
}

/**
 * 营养摄入统计
 */
export interface NutritionStats {
  date: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  goalCalories: number;
  entriesCount: number;
}
