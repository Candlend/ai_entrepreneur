'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { FoodEntry, UserProfile, FoodRecognitionResult } from '@/types';
import { getStorage } from '@/lib/storage/local-store';

interface FoodTrackingContextType {
  todayEntries: FoodEntry[];
  isLoading: boolean;
  addFoodEntry: (result: FoodRecognitionResult, imageUrl?: string) => Promise<void>;
  deleteFoodEntry: (entryId: string) => Promise<void>;
  getTodayStats: (profile?: UserProfile | null) => {
    totalCalories: number;
    totalProtein: number;
    totalCarbs: number;
    totalFat: number;
    goalCalories: number;
    percentage: number;
  };
}

const FoodTrackingContext = createContext<FoodTrackingContextType | undefined>(undefined);

const DEFAULT_USER_ID = 'default-user';

export function FoodTrackingProvider({ children }: { children: ReactNode }) {
  const [todayEntries, setTodayEntries] = useState<FoodEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load today's entries on mount
  useEffect(() => {
    loadTodayEntries();
  }, []);

  const getTodayDateRange = () => {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    return { startOfDay, endOfDay };
  };

  const loadTodayEntries = async () => {
    try {
      const storage = getStorage();
      const { startOfDay, endOfDay } = getTodayDateRange();
      const entries = await storage.getFoodEntries(DEFAULT_USER_ID, startOfDay, endOfDay);
      setTodayEntries(entries);
    } catch (error) {
      console.error('Failed to load today entries:', error);
      setTodayEntries([]);
    } finally {
      setIsLoading(false);
    }
  };

  const addFoodEntry = async (result: FoodRecognitionResult, imageUrl?: string) => {
    try {
      const entry: FoodEntry = {
        id: crypto.randomUUID(),
        userId: DEFAULT_USER_ID,
        timestamp: new Date().toISOString(),
        imageUrl,
        foodItems: result.foodItems,
        totalCalories: result.totalCalories,
        macros: result.macros,
      };

      const storage = getStorage();
      await storage.saveFoodEntry(entry);
      setTodayEntries((prev) => [...prev, entry]);
    } catch (error) {
      console.error('Failed to add food entry:', error);
      throw error;
    }
  };

  const deleteFoodEntry = async (entryId: string) => {
    try {
      const storage = getStorage();
      await storage.deleteFoodEntry(entryId);
      setTodayEntries((prev) => prev.filter((entry) => entry.id !== entryId));
    } catch (error) {
      console.error('Failed to delete food entry:', error);
      throw error;
    }
  };

  const getTodayStats = (profile?: UserProfile | null) => {
    const stats = todayEntries.reduce(
      (acc, entry) => ({
        totalCalories: acc.totalCalories + entry.totalCalories,
        totalProtein: acc.totalProtein + entry.macros.protein,
        totalCarbs: acc.totalCarbs + entry.macros.carbs,
        totalFat: acc.totalFat + entry.macros.fat,
      }),
      { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 },
    );

    const goalCalories = profile?.dailyCalorieGoal || 2000;
    const percentage = Math.min(100, Math.round((stats.totalCalories / goalCalories) * 100));

    return {
      ...stats,
      goalCalories,
      percentage,
    };
  };

  return (
    <FoodTrackingContext.Provider
      value={{
        todayEntries,
        isLoading,
        addFoodEntry,
        deleteFoodEntry,
        getTodayStats,
      }}
    >
      {children}
    </FoodTrackingContext.Provider>
  );
}

export function useFoodTracking() {
  const context = useContext(FoodTrackingContext);
  if (context === undefined) {
    throw new Error('useFoodTracking must be used within a FoodTrackingProvider');
  }
  return context;
}
