"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Camera } from "lucide-react";
import { useRouter } from "next/navigation";

interface ScanFabButtonProps {
  onPress?: () => void;
  className?: string;
}

export function ScanFabButton({ onPress, className }: ScanFabButtonProps) {
  const router = useRouter();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push("/scan");
    }
  };

  return (
    <div className={cn("fixed bottom-0 left-0 right-0 p-4 pb-safe z-50", className)}>
      <Button
        onClick={handlePress}
        className="w-full h-14 rounded-full text-base font-semibold shadow-lg active:scale-[0.95] transition-transform"
        data-testid="add-entry-button"
      >
        <Camera className="h-5 w-5 mr-2" />
        扫描食物
      </Button>
    </div>
  );
}
