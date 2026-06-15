"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProgressRing } from "@/components/tracking/ProgressRing";
import { FoodEntryCard } from "@/components/tracking/FoodEntryCard";
import { ScanFabButton } from "@/components/tracking/ScanFabButton";
import { UserProfile, FoodEntry } from "@/types";
import { getLocalStorage, getTodayFoodEntries } from "@/lib/storage/local-store";
import { Settings } from "lucide-react";

// 模拟数据 - 仅用于 UI 展示
const mockEntries: FoodEntry[] = [
  {
    id: "1",
    userId: "demo",
    timestamp: new Date(Date.now() - 3600000 * 10).toISOString(),
    foodItems: [
      {
        id: "f1",
        name: "豆浆",
        category: "饮品",
        weight: 200,
        calories: 80,
        protein: 6,
        carbs: 10,
        fat: 2,
      },
      {
        id: "f2",
        name: "油条",
        category: "主食",
        weight: 100,
        calories: 380,
        protein: 7,
        carbs: 51,
        fat: 17,
      },
    ],
    totalCalories: 460,
    macros: { protein: 13, carbs: 61, fat: 19 },
    mealType: "breakfast",
  },
  {
    id: "2",
    userId: "demo",
    timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
    foodItems: [
      {
        id: "f3",
        name: "米饭",
        category: "主食",
        weight: 150,
        calories: 174,
        protein: 3.9,
        carbs: 38.8,
        fat: 0.4,
      },
      {
        id: "f4",
        name: "鸡胸肉",
        category: "肉类",
        weight: 120,
        calories: 132,
        protein: 26,
        carbs: 0,
        fat: 3,
      },
      {
        id: "f5",
        name: "青菜",
        category: "蔬菜",
        weight: 100,
        calories: 25,
        protein: 2,
        carbs: 4,
        fat: 0.3,
      },
    ],
    totalCalories: 331,
    macros: { protein: 31.9, carbs: 42.8, fat: 3.7 },
    mealType: "lunch",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const storedProfile = await getLocalStorage();
        if (storedProfile) {
          setProfile(storedProfile);
        }
        const todayEntries = await getTodayFoodEntries();
        if (todayEntries.length > 0) {
          setEntries(todayEntries);
        } else {
          setEntries(mockEntries);
        }
      } catch (error) {
        console.error("加载数据失败:", error);
        setEntries(mockEntries);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  // 计算今日总摄入
  const todayCalories = entries.reduce((sum, e) => sum + e.totalCalories, 0);
  const targetCalories = profile?.dailyCalorieGoal || 1850;

  const handleDeleteEntry = async (id: string) => {
    setEntries(entries.filter((e) => e.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white border-b border-border px-4 py-4 sticky top-0 z-40">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <h1 className="text-xl font-bold text-gray-900">瘦享AI</h1>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-full"
            onClick={() => router.push("/profile")}
          >
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* 主要内容 */}
      <main className="px-4 pt-6 pb-32 max-w-lg mx-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-muted-foreground">加载中...</div>
          </div>
        ) : (
          <>
            {/* 如果没有用户资料，引导去设置 */}
            {!profile && (
              <Card className="p-6 mb-6 bg-primary/5 border-primary/20">
                <p className="font-medium text-gray-900 mb-2">👋 欢迎使用瘦享AI！</p>
                <p className="text-sm text-muted-foreground mb-4">
                  先设置您的个人资料，我们就能为您计算每日热量目标。
                </p>
                <Button onClick={() => router.push("/profile")} className="w-full">
                  去设置资料
                </Button>
              </Card>
            )}

            {/* 进度圆环 */}
            <ProgressRing
              current={todayCalories}
              target={targetCalories}
              className="mb-8"
              size={260}
            />

            {/* 今日记录标题 */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">今日记录</h2>
              <span className="text-sm text-muted-foreground">
                {entries.length} 条
              </span>
            </div>

            {/* 记录列表 */}
            {entries.length > 0 ? (
              <div className="space-y-3" data-testid="food-entry-list">
                {entries.map((entry) => (
                  <FoodEntryCard
                    key={entry.id}
                    entry={entry}
                    onDelete={handleDeleteEntry}
                  />
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <div className="text-4xl mb-4">🍽️</div>
                <p className="text-muted-foreground">还没有记录，点击下方按钮开始吧！</p>
              </Card>
            )}
          </>
        )}
      </main>

      {/* 悬浮扫描按钮 */}
      <ScanFabButton />
    </div>
  );
}
