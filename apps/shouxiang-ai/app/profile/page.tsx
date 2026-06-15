"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { useUserProfile } from "@/lib/context/UserProfileContext";

export default function ProfilePage() {
  const router = useRouter();
  const { profile } = useUserProfile();

  const handleSaved = () => {
    router.push("/");
  };

  return (
    <div data-testid="profile-page" className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white border-b">
        <div className="flex items-center gap-4 px-4 py-3">
          {profile && (
            <Link href="/">
              <Button data-testid="back-button" variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
          )}
          <h1 className="text-lg font-semibold">个人资料</h1>
        </div>
      </header>

      <main className="container max-w-2xl mx-auto p-4 pb-20">
        <ProfileForm onSaved={handleSaved} />

        {profile && (
          <div className="mt-6 text-center text-sm text-gray-500">
            <p>💡 提示：更新资料会重新计算你的每日目标</p>
          </div>
        )}
      </main>
    </div>
  );
}
