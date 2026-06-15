"use client";

import { useState, useRef, useEffect } from "react";
import { Camera, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { compressImage, validateImageFile } from "@/lib/utils";

interface FoodPhotoUploadProps {
  onImageSelected: (base64Image: string, previewUrl?: string) => void;
  isLoading?: boolean;
}

export function FoodPhotoUpload({
  onImageSelected,
  isLoading = false,
}: FoodPhotoUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // 清理 Object URL 以防止内存泄漏
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleFileSelect = async (file: File) => {
    setError(null);

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setError(validation.error || "文件无效");
      return;
    }

    try {
      // 清理旧的 Object URL
      if (preview) {
        URL.revokeObjectURL(preview);
      }

      const base64 = await compressImage(file, 800, 0.8);
      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);
      onImageSelected(base64, previewUrl);
    } catch (err) {
      console.error("Image compression error:", err);
      setError("图片处理失败，请重试");
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleClearPreview = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setPreview(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  return (
    <div data-testid="food-photo-upload" className="w-full space-y-4">
      {preview ? (
        <Card data-testid="photo-preview" className="relative overflow-hidden">
          <img src={preview} alt="Food preview" className="w-full h-auto" />
          {!isLoading && (
            <Button
              data-testid="clear-preview-button"
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2"
              onClick={handleClearPreview}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <input
            data-testid="camera-input"
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileInputChange}
            disabled={isLoading}
          />
          <Button
            data-testid="camera-button"
            variant="default"
            size="lg"
            className="h-32 flex-col gap-2"
            onClick={() => cameraInputRef.current?.click()}
            disabled={isLoading}
          >
            <Camera className="h-8 w-8" />
            <span>拍照</span>
          </Button>

          <input
            data-testid="file-input"
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileInputChange}
            disabled={isLoading}
          />
          <Button
            data-testid="upload-button"
            variant="outline"
            size="lg"
            className="h-32 flex-col gap-2"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
          >
            <Upload className="h-8 w-8" />
            <span>选择照片</span>
          </Button>
        </div>
      )}

      {error && (
        <div data-testid="upload-error" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="text-xs text-muted-foreground text-center space-y-1">
        <p>支持 JPG、PNG、WebP 格式</p>
        <p>文件大小不超过 10MB</p>
      </div>
    </div>
  );
}
