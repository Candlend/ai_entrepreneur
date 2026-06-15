"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Camera, User } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProgressRing } from "@/components/tracking/ProgressRing";
import { TodayList } from "@/components/tracking/TodayList";
import { useUserProfile } from "@/lib/context/UserProfileContext";
import { useFoodTracking } from "@/lib/context/FoodTrackingContext";

export default function HomePage() {
  const router = useRouter();
  const { profile, isLoading: isProfileLoading } = useUserProfile();
  const { getTodayStats } = useFoodTracking();

  const stats = getTodayStats(profile);

  // Redirect to profile page if no profile exists
  useEffect(() => {
    if (!isProfileLoading && !profile) {
      router.push("/profile");
    }
  }, [profile, isProfileLoading, router]);

  if (isProfileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (!profile) {
    return null; // Will redirect via useEffect
  }

  return (
    <div data-testid="home-page" className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white border-b">
        <div className="flex items-center justify-between px-4 py-3">
          <h1 className="text-xl font-bold">瘦享AI</h1>
          <Link href="/profile">
            <Button variant="ghost" size="icon">
              <User className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </header>

      <main className="container max-w-2xl mx-auto p-4 pb-32">
        {/* Progress Section */}
        <Card className="p-6 mb-6">
          <div className="text-center">
            <h2 className="text-lg font-semibold mb-6">今日摄入进度</h2>

            <ProgressRing
              percentage={stats.percentage}
              size={180}
              strokeWidth={14}
              label={
                <div className="flex flex-col items-center">
                  <span data-testid="calories-consumed" className="text-3xl font-bold">{stats.totalCalories}</span>
                  <span data-testid="calories-goal" className="text-sm text-gray-500">/ {stats.goalCalories} 千卡</span>
                </div>
              }
            />

            <div className="mt-6 grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-xl font-bold text-blue-600">
                  {stats.totalProtein}g
                </div>
                <div className="text-xs text-gray-500">蛋白质</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-yellow-600">
                  {stats.totalCarbs}g
                </div>
                <div className="text-xs text-gray-500">碳水化合物</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-red-600">
                  {stats.totalFat}g
                </div>
                <div className="text-xs text-gray-500">脂肪</div>
              </div>
            </div>
          </div>
        </Card>

        {/* Today's Entries */}
        <TodayList onAddFood={() => router.push("/scan")} />
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 left-0 right-0 flex justify-center">
        <Link href="/scan">
          <Button data-testid="scan-food-button" size="lg" className="h-16 px-8 shadow-lg">
            <Camera className="mr-2 h-6 w-6" />
            拍照识别
          </Button>
        </Link>
      </div>
    </div>
  );
}
