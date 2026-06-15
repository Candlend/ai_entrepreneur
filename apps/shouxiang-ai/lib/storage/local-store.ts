import Dexie, { type Table } from "dexie";
import type { UserProfile, FoodEntry, BodyFatEntry } from "@/types";

/**
 * 瘦享AI 本地数据库
 * 使用 IndexedDB 存储用户数据
 */
export class ShouxiangDatabase extends Dexie {
  userProfiles!: Table<UserProfile, string>;
  foodEntries!: Table<FoodEntry, string>;
  bodyFatEntries!: Table<BodyFatEntry, string>;

  constructor() {
    super("shouxiang-ai-db");

    this.version(1).stores({
      userProfiles: "id, createdAt, updatedAt",
      foodEntries: "id, userId, timestamp, mealType",
      bodyFatEntries: "id, userId, timestamp",
    });
  }
}

export const db = new ShouxiangDatabase();

/**
 * 存储适配器接口
 * 为后期迁移到 PostgreSQL 做准备
 */
export interface StorageAdapter {
  // User Profile
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  saveUserProfile(profile: UserProfile): Promise<void>;

  // Food Entries
  saveFoodEntry(entry: FoodEntry): Promise<void>;
  getFoodEntries(
    userId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<FoodEntry[]>;
  getFoodEntry(id: string): Promise<FoodEntry | undefined>;
  deleteFoodEntry(id: string): Promise<void>;

  // Body Fat Entries
  saveBodyFatEntry(entry: BodyFatEntry): Promise<void>;
  getBodyFatEntries(userId: string, limit?: number): Promise<BodyFatEntry[]>;
  getBodyFatEntry(id: string): Promise<BodyFatEntry | undefined>;
  deleteBodyFatEntry(id: string): Promise<void>;
}

/**
 * IndexedDB 适配器实现
 */
export class IndexedDBAdapter implements StorageAdapter {
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    return await db.userProfiles.get(userId);
  }

  async saveUserProfile(profile: UserProfile): Promise<void> {
    await db.userProfiles.put(profile);
  }

  async saveFoodEntry(entry: FoodEntry): Promise<void> {
    await db.foodEntries.put(entry);
  }

  async getFoodEntries(
    userId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<FoodEntry[]> {
    return await db.foodEntries
      .where("userId")
      .equals(userId)
      .and((entry) => {
        const entryDate = new Date(entry.timestamp);
        return entryDate >= startDate && entryDate <= endDate;
      })
      .reverse()
      .sortBy("timestamp");
  }

  async getFoodEntry(id: string): Promise<FoodEntry | undefined> {
    return await db.foodEntries.get(id);
  }

  async deleteFoodEntry(id: string): Promise<void> {
    await db.foodEntries.delete(id);
  }

  async saveBodyFatEntry(entry: BodyFatEntry): Promise<void> {
    await db.bodyFatEntries.put(entry);
  }

  async getBodyFatEntries(
    userId: string,
    limit: number = 30,
  ): Promise<BodyFatEntry[]> {
    return await db.bodyFatEntries
      .where("userId")
      .equals(userId)
      .reverse()
      .sortBy("timestamp")
      .then((entries) => entries.slice(0, limit));
  }

  async getBodyFatEntry(id: string): Promise<BodyFatEntry | undefined> {
    return await db.bodyFatEntries.get(id);
  }

  async deleteBodyFatEntry(id: string): Promise<void> {
    await db.bodyFatEntries.delete(id);
  }
}

/**
 * 存储服务单例
 */
let storageInstance: StorageAdapter | null = null;

export function getStorage(): StorageAdapter {
  if (!storageInstance) {
    storageInstance = new IndexedDBAdapter();
  }
  return storageInstance;
}

/**
 * 数据导出（用于备份）
 */
export async function exportAllData(userId: string) {
  const storage = getStorage();
  const profile = await storage.getUserProfile(userId);
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const foodEntries = await storage.getFoodEntries(userId, thirtyDaysAgo, now);
  const bodyFatEntries = await storage.getBodyFatEntries(userId, 30);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    data: {
      profile,
      foodEntries,
      bodyFatEntries,
    },
  };
}

/**
 * 数据导入（用于恢复）
 */
export async function importAllData(exportedData: any): Promise<void> {
  const storage = getStorage();

  if (exportedData.data.profile) {
    await storage.saveUserProfile(exportedData.data.profile);
  }

  if (exportedData.data.foodEntries) {
    for (const entry of exportedData.data.foodEntries) {
      await storage.saveFoodEntry(entry);
    }
  }

  if (exportedData.data.bodyFatEntries) {
    for (const entry of exportedData.data.bodyFatEntries) {
      await storage.saveBodyFatEntry(entry);
    }
  }
}

/**
 * 清空所有数据
 */
export async function clearAllData(): Promise<void> {
  await db.delete();
  await db.open();
  storageInstance = null;
}

/**
 * 快捷获取用户资料（默认user-1）
 */
export async function getLocalStorage(): Promise<UserProfile | null> {
  const storage = getStorage();
  const profile = await storage.getUserProfile("user-1");
  return profile || null;
}

/**
 * 快捷保存用户资料
 */
export async function saveLocalStorage(profile: UserProfile): Promise<void> {
  const storage = getStorage();
  await storage.saveUserProfile(profile);
}

/**
 * 获取今日食物记录
 */
export async function getTodayFoodEntries(): Promise<FoodEntry[]> {
  const storage = getStorage();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return await storage.getFoodEntries("user-1", today, tomorrow);
}

/**
 * 保存食物记录到今日
 */
export async function saveFoodEntryToToday(entry: FoodEntry): Promise<void> {
  const storage = getStorage();
  await storage.saveFoodEntry(entry);
}
