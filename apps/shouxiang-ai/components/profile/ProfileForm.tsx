"use client";

import React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { UserProfile } from "@/types";
import { calculateBMR, calculateTDEE, ActivityLevel } from "@/lib/calculations/nutrition";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

// 表单验证 Schema
const profileSchema = z.object({
  gender: z.enum(["male", "female"], {
    required_error: "请选择性别",
  }),
  age: z.number({
    required_error: "请输入年龄",
    invalid_type_error: "年龄必须是数字",
  }).min(18, "年龄不能小于18岁").max(80, "年龄不能大于80岁"),
  height: z.number({
    required_error: "请输入身高",
    invalid_type_error: "身高必须是数字",
  }).min(120, "身高不能小于120cm").max(220, "身高不能大于220cm"),
  weight: z.number({
    required_error: "请输入体重",
    invalid_type_error: "体重必须是数字",
  }).min(30, "体重不能小于30kg").max(200, "体重不能大于200kg"),
  goalWeight: z.number({
    required_error: "请输入目标体重",
    invalid_type_error: "目标体重必须是数字",
  }).min(30, "目标体重不能小于30kg").max(200, "目标体重不能大于200kg"),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active", "very_active"], {
    required_error: "请选择活动水平",
  }),
});

type FormData = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  initialData?: Partial<UserProfile>;
  onSave?: (data: FormData & { bmr: number; tdee: number; dailyCalorieGoal: number }) => Promise<void>;
  isLoading?: boolean;
  className?: string;
}

const activityLevelOptions = [
  { value: "sedentary", label: "久坐（几乎不运动）" },
  { value: "light", label: "轻度活动（每周1-3天）" },
  { value: "moderate", label: "中度活动（每周3-5天）" },
  { value: "active", label: "重度活动（每周6-7天）" },
  { value: "very_active", label: "极重度活动（体力劳动）" },
];

export function ProfileForm({ initialData, onSave, isLoading = false, className }: ProfileFormProps) {
  // 表单初始化
  const form = useForm<FormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      gender: initialData?.gender || "female",
      age: initialData?.age || undefined,
      height: initialData?.height || undefined,
      weight: initialData?.weight || undefined,
      goalWeight: initialData?.goalWeight || undefined,
      activityLevel: initialData?.activityLevel as ActivityLevel || "light",
    },
    mode: "onChange",
  });

  const { watch, control, handleSubmit, formState: { errors, isValid, isDirty } } = form;

  // 监听表单变化，实时计算 BMR/TDEE
  const watchGender = watch("gender");
  const watchAge = watch("age");
  const watchHeight = watch("height");
  const watchWeight = watch("weight");
  const watchActivityLevel = watch("activityLevel");

  // 实时计算结果
  const bmr = (watchGender && watchAge && watchHeight && watchWeight)
    ? calculateBMR({
        gender: watchGender,
        age: watchAge,
        height: watchHeight,
        weight: watchWeight,
      })
    : null;

  const tdee = (bmr && watchActivityLevel)
    ? calculateTDEE(bmr, watchActivityLevel)
    : null;

  // 每日热量目标：假设每周减0.5kg，即每天赤字500千卡
  const dailyCalorieGoal = tdee ? Math.max(tdee - 500, 1200) : null;

  const onSubmit = async (data: FormData) => {
    if (!onSave || !bmr || !tdee || !dailyCalorieGoal) return;
    await onSave({
      ...data,
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      dailyCalorieGoal: Math.round(dailyCalorieGoal),
    });
  };

  // 检查表单是否完整
  const isFormComplete = watchGender && watchAge && watchHeight && watchWeight && watchActivityLevel && watch("goalWeight");

  return (
    <div className={cn("space-y-6", className)} data-testid="profile-form">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* 性别选择 */}
        <div className="space-y-2">
          <Label className="text-base">性别</Label>
          <div className="flex gap-3">
            <Controller
              name="gender"
              control={control}
              render={({ field }) => (
                <>
                  <Button
                    type="button"
                    variant={field.value === "male" ? "default" : "secondary"}
                    className={cn(
                      "flex-1 h-12 rounded-xl border-2",
                      field.value === "male" ? "border-primary" : "border-transparent"
                    )}
                    onClick={() => field.onChange("male")}
                    data-testid="gender-male"
                  >
                    男
                  </Button>
                  <Button
                    type="button"
                    variant={field.value === "female" ? "default" : "secondary"}
                    className={cn(
                      "flex-1 h-12 rounded-xl border-2",
                      field.value === "female" ? "border-primary" : "border-transparent"
                    )}
                    onClick={() => field.onChange("female")}
                    data-testid="gender-female"
                  >
                    女
                  </Button>
                </>
              )}
            />
          </div>
          {errors.gender && (
            <p className="text-destructive text-sm">{errors.gender.message}</p>
          )}
        </div>

        {/* 年龄 */}
        <div className="space-y-2">
          <Label htmlFor="age" className="text-base">年龄</Label>
          <Controller
            name="age"
            control={control}
            render={({ field }) => (
              <Input
                id="age"
                type="number"
                inputMode="numeric"
                placeholder="请输入年龄"
                value={field.value || ""}
                onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                data-testid="age-input"
              />
            )}
          />
          {errors.age && (
            <p className="text-destructive text-sm">{errors.age.message}</p>
          )}
        </div>

        {/* 身高 */}
        <div className="space-y-2">
          <Label htmlFor="height" className="text-base">身高 (cm)</Label>
          <Controller
            name="height"
            control={control}
            render={({ field }) => (
              <Input
                id="height"
                type="number"
                inputMode="numeric"
                placeholder="请输入身高"
                value={field.value || ""}
                onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                data-testid="height-input"
              />
            )}
          />
          {errors.height && (
            <p className="text-destructive text-sm">{errors.height.message}</p>
          )}
        </div>

        {/* 体重 */}
        <div className="space-y-2">
          <Label htmlFor="weight" className="text-base">当前体重 (kg)</Label>
          <Controller
            name="weight"
            control={control}
            render={({ field }) => (
              <Input
                id="weight"
                type="number"
                step="0.1"
                inputMode="decimal"
                placeholder="请输入体重"
                value={field.value || ""}
                onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                data-testid="weight-input"
              />
            )}
          />
          {errors.weight && (
            <p className="text-destructive text-sm">{errors.weight.message}</p>
          )}
        </div>

        {/* 目标体重 */}
        <div className="space-y-2">
          <Label htmlFor="goalWeight" className="text-base">目标体重 (kg)</Label>
          <Controller
            name="goalWeight"
            control={control}
            render={({ field }) => (
              <Input
                id="goalWeight"
                type="number"
                step="0.1"
                inputMode="decimal"
                placeholder="请输入目标体重"
                value={field.value || ""}
                onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                data-testid="goal-weight-input"
              />
            )}
          />
          {errors.goalWeight && (
            <p className="text-destructive text-sm">{errors.goalWeight.message}</p>
          )}
        </div>

        {/* 活动水平 */}
        <div className="space-y-2">
          <Label htmlFor="activityLevel" className="text-base">活动水平</Label>
          <Controller
            name="activityLevel"
            control={control}
            render={({ field }) => (
              <Select
                id="activityLevel"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value as ActivityLevel)}
                data-testid="activity-level-select"
              >
                {activityLevelOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            )}
          />
          {errors.activityLevel && (
            <p className="text-destructive text-sm">{errors.activityLevel.message}</p>
          )}
        </div>

        {/* 计算结果 */}
        {(bmr || tdee) && (
          <div className="space-y-3 pt-4 border-t border-border">
            <h3 className="text-lg font-semibold text-gray-900">📊 计算结果</h3>

            {bmr && (
              <Card className="p-4">
                <p className="text-sm text-muted-foreground">基础代谢 (BMR)</p>
                <p className="text-2xl font-bold text-primary mt-1" data-testid="bmr-display">
                  {Math.round(bmr).toLocaleString()} 千卡/天
                </p>
              </Card>
            )}

            {tdee && (
              <Card className="p-4">
                <p className="text-sm text-muted-foreground">每日总消耗 (TDEE)</p>
                <p className="text-2xl font-bold text-primary mt-1" data-testid="tdee-display">
                  {Math.round(tdee).toLocaleString()} 千卡/天
                </p>
              </Card>
            )}

            {dailyCalorieGoal && (
              <Card className="p-4 bg-primary/5 border-primary/20">
                <p className="text-sm text-muted-foreground">每日目标</p>
                <p className="text-2xl font-bold text-primary mt-1">
                  {Math.round(dailyCalorieGoal).toLocaleString()} 千卡/天
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  (按每周减0.5kg计算)
                </p>
              </Card>
            )}
          </div>
        )}

        {/* 保存按钮 */}
        <Button
          type="submit"
          className="w-full h-14 rounded-xl text-base font-semibold"
          disabled={!isFormComplete || !isDirty || isLoading}
          data-testid="save-profile-button"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              保存中...
            </>
          ) : (
            "保存资料"
          )}
        </Button>
      </form>
    </div>
  );
}
