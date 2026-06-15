"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { UserProfile, ActivityLevel } from "@/types";
import { getLocalStorage, saveLocalStorage } from "@/lib/storage/local-store";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const storedProfile = await getLocalStorage();
        if (storedProfile) {
          setProfile(storedProfile);
        }
      } catch (error) {
        console.error("加载资料失败:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleSave = async (data: {
    gender: "male" | "female";
    age: number;
    height: number;
    weight: number;
    goalWeight: number;
    activityLevel: ActivityLevel;
    bmr: number;
    tdee: number;
    dailyCalorieGoal: number;
  }) => {
    setIsSaving(true);
    try {
      const now = new Date().toISOString();
      const newProfile: UserProfile = {
        id: profile?.id || "user-1",
        ...data,
        createdAt: profile?.createdAt || now,
        updatedAt: now,
      };
      await saveLocalStorage(newProfile);
      setProfile(newProfile);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (error) {
      console.error("保存资料失败:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white border-b border-border px-4 py-4 sticky top-0 z-40">
        <div className="flex items-center gap-3 max-w-lg mx-auto">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={() => router.push("/")}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold text-gray-900">个人资料</h1>
        </div>
      </header>

      {/* 主要内容 */}
      <main className="px-4 pt-6 pb-8 max-w-lg mx-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-muted-foreground">加载中...</div>
          </div>
        ) : (
          <div className="relative">
            {/* 成功提示 */}
            {saveSuccess && (
              <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-green-50 text-green-800 px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <span className="font-medium">保存成功！</span>
              </div>
            )}

            <ProfileForm
              initialData={profile || undefined}
              onSave={handleSave}
              isLoading={isSaving}
            />
          </div>
        )}
      </main>
    </div>
  );
}
