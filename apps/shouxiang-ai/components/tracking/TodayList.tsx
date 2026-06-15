'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Clock, Flame } from 'lucide-react';
import type { FoodEntry } from '@/types';
import { useFoodTracking } from '@/lib/context/FoodTrackingContext';

interface TodayListProps {
  onAddFood: () => void;
}

export function TodayList({ onAddFood }: TodayListProps) {
  const { todayEntries, isLoading, deleteFoodEntry } = useFoodTracking();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (todayEntries.length === 0) {
    return (
      <Card className="p-8 text-center">
        <Flame className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-600 mb-2">还没有记录</h3>
        <p className="text-gray-400 mb-4">记录你的第一餐，开始追踪每日摄入</p>
        <Button onClick={onAddFood}>
          添加食物
        </Button>
      </Card>
    );
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div data-testid="today-list" className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">今日记录</h3>
        <span className="text-sm text-gray-500">
          {todayEntries.length} 条记录
        </span>
      </div>

      {todayEntries.map((entry, index) => (
        <FoodEntryCard
          key={entry.id}
          index={index}
          entry={entry}
          onDelete={deleteFoodEntry}
          formatTime={formatTime}
        />
      ))}
    </div>
  );
}

interface FoodEntryCardProps {
  index: number;
  entry: FoodEntry;
  onDelete: (id: string) => Promise<void>;
  formatTime: (timestamp: string) => string;
}

function FoodEntryCard({ index, entry, onDelete, formatTime }: FoodEntryCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm('确定要删除这条记录吗？')) return;

    setIsDeleting(true);
    try {
      await onDelete(entry.id);
    } catch (error) {
      console.error('Failed to delete entry:', error);
      alert('删除失败，请重试');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card data-testid={`food-entry-item-${index}`} className="p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-500">{formatTime(entry.timestamp)}</span>
          </div>

          <div className="space-y-2">
            {entry.foodItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <span className="text-gray-700 truncate">{item.name}</span>
                <span className="text-gray-500 font-medium">{item.calories} 千卡</span>
              </div>
            ))}
          </div>

          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span data-testid="protein-value">蛋白质: {entry.macros.protein}g</span>
              <span data-testid="carbs-value">碳水: {entry.macros.carbs}g</span>
              <span data-testid="fat-value">脂肪: {entry.macros.fat}g</span>
            </div>
            <span className="font-semibold text-blue-600">
              {entry.totalCalories} 千卡
            </span>
          </div>
        </div>

        <Button
          data-testid="delete-button"
          variant="destructive"
          size="icon"
          className="ml-3 flex-shrink-0"
          onClick={handleDelete}
          disabled={isDeleting}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {entry.imageUrl && (
        <div className="mt-3">
          <img
            src={entry.imageUrl}
            alt="食物照片"
            className="w-full h-32 object-cover rounded-lg"
            onError={(e) => {
              // Hide the image if it fails to load (e.g., blob URL revoked)
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
            }}
          />
        </div>
      )}
    </Card>
  );
}
