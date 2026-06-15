"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Check } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FoodPhotoUpload } from "@/components/food/food-photo-upload";
import { FoodRecognitionResultDisplay } from "@/components/food/food-recognition-result";
import type { FoodRecognitionResult, APIError } from "@/types";
import { useFoodTracking } from "@/lib/context/FoodTrackingContext";

export default function ScanPage() {
  const router = useRouter();
  const { addFoodEntry } = useFoodTracking();
  const [result, setResult] = useState<FoodRecognitionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  const handleImageSelected = async (base64Image: string, previewUrl?: string) => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    setImagePreviewUrl(previewUrl || null);

    try {
      const response = await fetch("/api/food/recognize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ image: base64Image }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorData = data as APIError;
        throw new Error(errorData.message || "识别失败");
      }

      setResult(data as FoodRecognitionResult);
    } catch (err: any) {
      console.error("Food recognition error:", err);
      setError(err.message || "识别失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;

    setIsSaving(true);
    try {
      await addFoodEntry(result, imagePreviewUrl || undefined);
      // Navigate back to home page
      router.push("/");
    } catch (err: any) {
      console.error("Failed to save entry:", err);
      setError(err.message || "保存失败，请重试");
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    setImagePreviewUrl(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-10 bg-white border-b">
        <div className="flex items-center gap-4 px-4 py-3">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-semibold">食物识别</h1>
        </div>
      </header>

      <main className="container max-w-2xl mx-auto p-4 pb-20">
        <div className="space-y-6">
          {!result && !error && (
            <div className="text-center py-4">
              <h2 className="text-xl font-semibold mb-2">拍照识别食物</h2>
              <p className="text-sm text-muted-foreground">
                AI 自动识别食物并计算热量
              </p>
            </div>
          )}

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                AI 正在识别食物...
              </p>
              <p className="text-xs text-muted-foreground">这可能需要几秒钟</p>
            </div>
          ) : result ? (
            <div data-testid="recognition-result">
              <FoodRecognitionResultDisplay result={result} />
              <div className="flex gap-4">
                <Button
                  onClick={handleReset}
                  variant="outline"
                  className="flex-1"
                >
                  重新识别
                </Button>
                <Button
                  data-testid="save-to-today-button"
                  onClick={handleSave}
                  className="flex-1"
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      保存中...
                    </>
                  ) : (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      保存记录
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <FoodPhotoUpload
              onImageSelected={handleImageSelected}
              isLoading={isLoading}
            />
          )}

          {error && (
            <div className="rounded-md bg-destructive/10 border border-destructive/20 p-4">
              <p className="text-sm text-destructive font-medium">{error}</p>
              <Button
                onClick={handleReset}
                variant="ghost"
                size="sm"
                className="mt-2"
              >
                重试
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
