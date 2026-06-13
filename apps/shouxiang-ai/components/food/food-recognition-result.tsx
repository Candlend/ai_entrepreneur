"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FoodRecognitionResult } from "@/types";

interface FoodRecognitionResultProps {
  result: FoodRecognitionResult;
}

export function FoodRecognitionResultDisplay({
  result,
}: FoodRecognitionResultProps) {
  const { foodItems, totalCalories, macros, warnings } = result;

  return (
    <div className="space-y-4">
      {warnings && warnings.length > 0 && (
        <div className="rounded-md bg-yellow-50 border border-yellow-200 p-3 text-sm text-yellow-800">
          {warnings.map((warning, i) => (
            <p key={i}>{warning}</p>
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">总热量</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold text-primary">
            {totalCalories} 千卡
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>宏量营养素</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-semibold text-blue-600">
              {macros.protein}g
            </div>
            <div className="text-sm text-muted-foreground">蛋白质</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-semibold text-orange-600">
              {macros.carbs}g
            </div>
            <div className="text-sm text-muted-foreground">碳水</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-semibold text-red-600">
              {macros.fat}g
            </div>
            <div className="text-sm text-muted-foreground">脂肪</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>识别食物</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {foodItems.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between border-b pb-3 last:border-0"
            >
              <div className="flex-1">
                <div className="font-medium">{item.name}</div>
                <div className="text-sm text-muted-foreground">
                  {item.category} · {item.weight}克
                </div>
                {item.confidence && (
                  <div className="text-xs text-muted-foreground mt-1">
                    置信度: {Math.round(item.confidence * 100)}%
                  </div>
                )}
              </div>
              <div className="text-right ml-4">
                <div className="font-semibold">{item.calories} 千卡</div>
                <div className="text-xs text-muted-foreground">
                  P: {item.protein}g · C: {item.carbs}g · F: {item.fat}g
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
