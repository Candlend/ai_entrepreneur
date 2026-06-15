'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { UserProfile, ActivityLevel } from '@/types';
import { useUserProfile } from '@/lib/context/UserProfileContext';

const ACTIVITY_LEVELS: { value: ActivityLevel; label: string; desc: string }[] = [
  { value: 'sedentary', label: '久坐不动', desc: '几乎不运动' },
  { value: 'light', label: '轻度活动', desc: '每周1-3天运动' },
  { value: 'moderate', label: '中度活动', desc: '每周3-5天运动' },
  { value: 'active', label: '高度活动', desc: '每周6-7天运动' },
  { value: 'veryActive', label: '非常活跃', desc: '每天2次运动或体力劳动' },
];

interface ProfileFormProps {
  onSaved?: () => void;
}

export function ProfileForm({ onSaved }: ProfileFormProps) {
  const { profile, isLoading, saveProfile, calculateBMR, calculateTDEE } = useUserProfile();
  const [formData, setFormData] = useState({
    gender: '' as '' | 'male' | 'female',
    age: '',
    height: '',
    weight: '',
    goalWeight: '',
    activityLevel: 'sedentary' as ActivityLevel,
  });
  const [previewStats, setPreviewStats] = useState({ bmr: 0, tdee: 0 });
  const [isSaving, setIsSaving] = useState(false);

  // Initialize form with profile data
  useEffect(() => {
    if (profile) {
      setFormData({
        gender: profile.gender,
        age: profile.age.toString(),
        height: profile.height.toString(),
        weight: profile.weight.toString(),
        goalWeight: profile.goalWeight.toString(),
        activityLevel: profile.activityLevel,
      });
    }
  }, [profile]);

  // Calculate preview stats when form changes
  useEffect(() => {
    const { gender, age, height, weight, activityLevel } = formData;
    if (gender && age && height && weight) {
      const bmr = calculateBMR(
        parseFloat(weight),
        parseFloat(height),
        parseInt(age, 10),
        gender,
      );
      const tdee = calculateTDEE(bmr, activityLevel);
      setPreviewStats({ bmr, tdee });
    }
  }, [formData, calculateBMR, calculateTDEE]);

  const handleInputChange = (
    field: keyof typeof formData,
    value: string,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.gender || !formData.age || !formData.height || !formData.weight || !formData.goalWeight) {
      alert('请填写所有必填项');
      return;
    }

    setIsSaving(true);
    try {
      await saveProfile({
        gender: formData.gender,
        age: parseInt(formData.age, 10),
        height: parseFloat(formData.height),
        weight: parseFloat(formData.weight),
        goalWeight: parseFloat(formData.goalWeight),
        activityLevel: formData.activityLevel,
      });

      onSaved?.();
    } catch (error) {
      console.error('Failed to save profile:', error);
      alert('保存失败，请重试');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  const hasRequiredFields =
    formData.gender && formData.age && formData.height && formData.weight && formData.goalWeight;

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-bold mb-6">{profile ? '编辑个人资料' : '设置个人资料'}</h2>

      <form data-testid="profile-form" onSubmit={handleSubmit} className="space-y-6">
        {/* Gender */}
        <div>
          <label className="block text-sm font-medium mb-2">性别 *</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                data-testid="gender-select"
                type="radio"
                name="gender"
                value="male"
                checked={formData.gender === 'male'}
                onChange={(e) => handleInputChange('gender', e.target.value)}
                className="w-4 h-4"
              />
              <span>男</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="gender"
                value="female"
                checked={formData.gender === 'female'}
                onChange={(e) => handleInputChange('gender', e.target.value)}
                className="w-4 h-4"
              />
              <span>女</span>
            </label>
          </div>
        </div>

        {/* Age, Height, Weight */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">年龄 (岁) *</label>
            <input
              data-testid="age-input"
              type="number"
              min="1"
              max="120"
              value={formData.age}
              onChange={(e) => handleInputChange('age', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="30"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">身高 (cm) *</label>
            <input
              data-testid="height-input"
              type="number"
              min="100"
              max="250"
              step="0.1"
              value={formData.height}
              onChange={(e) => handleInputChange('height', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="170"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">当前体重 (kg) *</label>
            <input
              data-testid="weight-input"
              type="number"
              min="20"
              max="300"
              step="0.1"
              value={formData.weight}
              onChange={(e) => handleInputChange('weight', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="70"
            />
          </div>
        </div>

        {/* Goal Weight */}
        <div>
          <label className="block text-sm font-medium mb-2">目标体重 (kg) *</label>
          <input
            data-testid="goal-weight-input"
            type="number"
            min="20"
            max="300"
            step="0.1"
            value={formData.goalWeight}
            onChange={(e) => handleInputChange('goalWeight', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="65"
          />
        </div>

        {/* Activity Level */}
        <div>
          <label className="block text-sm font-medium mb-2">活动水平 *</label>
          <div className="space-y-2">
            {ACTIVITY_LEVELS.map((level) => (
              <label
                key={level.value}
                className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-blue-300 transition-colors"
              >
                <input
                  data-testid="activity-level-select"
                  type="radio"
                  name="activityLevel"
                  value={level.value}
                  checked={formData.activityLevel === level.value}
                  onChange={(e) => handleInputChange('activityLevel', e.target.value as ActivityLevel)}
                  className="w-4 h-4 mt-0.5"
                />
                <div>
                  <div className="font-medium">{level.label}</div>
                  <div className="text-sm text-gray-500">{level.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Preview Stats */}
        {hasRequiredFields && (
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-medium mb-2 text-blue-900">预估数据</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">基础代谢 (BMR):</span>
                <span data-testid="bmr-value" className="ml-2 font-semibold">{Math.round(previewStats.bmr)} 千卡/天</span>
              </div>
              <div>
                <span className="text-gray-600">每日总消耗 (TDEE):</span>
                <span data-testid="tdee-value" className="ml-2 font-semibold">{previewStats.tdee} 千卡/天</span>
              </div>
              <div>
                <span className="text-gray-600">减重目标:</span>
                <span className="ml-2 font-semibold">{previewStats.tdee - 500} 千卡/天</span>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <Button
          data-testid="save-button"
          type="submit"
          className="w-full py-6 text-lg"
          disabled={isSaving || !hasRequiredFields}
        >
          {isSaving ? '保存中...' : profile ? '保存修改' : '开始使用'}
        </Button>
      </form>
    </Card>
  );
}
