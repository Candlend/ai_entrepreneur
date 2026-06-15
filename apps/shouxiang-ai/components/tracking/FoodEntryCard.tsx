"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FoodEntry } from "@/types";
import { Trash2, ChevronDown, ChevronUp, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";

interface FoodEntryCardProps {
  entry: FoodEntry;
  onDelete?: (id: string) => void;
  className?: string;
}

export function FoodEntryCard({ entry, onDelete, className }: FoodEntryCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!onDelete) return;
    setIsDeleting(true);
    try {
      await onDelete(entry.id);
    } finally {
      setIsDeleting(false);
    }
  };

  const time = new Date(entry.timestamp);
  const timeString = format(time, "HH:mm", { locale: zhCN });

  return (
    <Card
      className={cn(
        "p-4 hover:bg-muted/50 transition-colors cursor-pointer",
        className
      )}
      data-testid={`food-entry-item-${entry.id}`}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="flex items-center gap-4">
        {/* 时间 */}
        <div className="flex items-center gap-2 text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span className="text-sm font-medium">{timeString}</span>
        </div>

        {/* 食物名称 */}
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900 truncate">
            {entry.foodItems.map((item) => item.name).join(" + ")}
          </p>
        </div>

        {/* 热量 */}
        <div className="text-right">
          <span className="font-bold text-primary">
            {entry.totalCalories.toLocaleString()}
          </span>
          <span className="text-sm text-muted-foreground ml-1">千卡</span>
        </div>

        {/* 展开/删除按钮 */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
          >
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
          {onDelete && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete();
              }}
              disabled={isDeleting}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* 展开详情 */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-border">
          <div className="space-y-3">
            {entry.foodItems.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-gray-600">
                  {item.name} ({item.weight}g)
                </span>
                <span className="font-medium text-gray-900">{item.calories} 千卡</span>
              </div>
            ))}
            <div className="flex justify-between text-sm pt-2 border-t border-border">
              <span className="text-muted-foreground">蛋白质</span>
              <span className="font-medium">{entry.macros.protein}g</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">碳水</span>
              <span className="font-medium">{entry.macros.carbs}g</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">脂肪</span>
              <span className="font-medium">{entry.macros.fat}g</span>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
