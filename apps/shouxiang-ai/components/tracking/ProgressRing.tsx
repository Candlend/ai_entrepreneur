"use client";

import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { cn } from "@/lib/utils";

interface ProgressRingProps {
  current: number;
  target: number;
  size?: number;
  thickness?: number;
  className?: string;
}

export function ProgressRing({
  current,
  target,
  size = 280,
  thickness = 24,
  className,
}: ProgressRingProps) {
  const percentage = Math.min(Math.max((current / target) * 100, 0), 120);
  const displayPercentage = Math.min(Math.round(percentage), 100);

  // 根据进度选择颜色
  const getProgressColor = () => {
    if (percentage >= 95) return "hsl(0 84% 60%)"; // 红色 - 超目标
    if (percentage >= 70) return "hsl(48 96% 53%)"; // 橙色 - 接近目标
    return "hsl(142 76% 36%)"; // 绿色 - 正常
  };

  const progressColor = getProgressColor();
  const background = "hsl(0 0% 92%)";

  const data = [
    { name: "已摄入", value: current, fill: progressColor },
    { name: "剩余", value: Math.max(target - current, 0), fill: background },
  ];

  // 计算内部文字大小
  const fontSize = size * 0.13;
  const subFontSize = size * 0.06;
  const labelFontSize = size * 0.04;

  return (
    <div className={cn("flex flex-col items-center justify-center", className)} data-testid="progress-ring">
      <div style={{ width: size, height: size }} className="relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={size / 2 - thickness}
              outerRadius={size / 2}
              startAngle={90}
              endAngle={-270}
              paddingAngle={0}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        {/* 中心文字 */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-bold text-gray-900"
            style={{ fontSize: `${fontSize}px` }}
          >
            {displayPercentage}%
          </span>
          <span
            className="text-gray-600 font-medium mt-1"
            style={{ fontSize: `${subFontSize}px` }}
            data-testid="current-calories"
          >
            {current.toLocaleString()}/{target.toLocaleString()}
          </span>
          <span
            className="text-muted-foreground"
            style={{ fontSize: `${labelFontSize}px` }}
            data-testid="target-calories"
          >
            千卡
          </span>
        </div>
      </div>
      {/* 剩余热量提示 */}
      <div className="mt-4 text-center" data-testid="remaining-calories">
        {current < target ? (
          <p className="text-muted-foreground">
            还可以吃 <span className="font-semibold text-primary">{(target - current).toLocaleString()}</span> 千卡
          </p>
        ) : (
          <p className="text-destructive">
            已超出 <span className="font-semibold">{(current - target).toLocaleString()}</span> 千卡
          </p>
        )}
      </div>
    </div>
  );
}
