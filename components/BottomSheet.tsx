'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Restaurant } from '@/types/restaurant';
import { RestaurantList } from './RestaurantList';
import { RestaurantDetailCard } from './RestaurantDetailCard';
import { ChevronLeft } from 'lucide-react';

interface BottomSheetProps {
  restaurants: Restaurant[];
  selectedId: string | null;
  selectedRating: number | null;
  onSelect: (id: string | null) => void;
  onRatingChange: (rating: number | null) => void;
}

type ViewMode = 'list' | 'detail';

// 评分分级配置
const RATING_LEVELS = [
  { text: '全部', value: null },
  { text: '夯', value: 5.0 },
  { text: '顶级', value: 4.5 },
  { text: '人上人', value: 4.0 },
  { text: 'NPC', value: 3.5 },
  { text: '拉完了', value: 3.0 },
] as const;

export function BottomSheet({
  restaurants,
  selectedId,
  selectedRating,
  onSelect,
  onRatingChange,
}: BottomSheetProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  // 筛选后的餐厅列表
  const filteredRestaurants = selectedRating
    ? restaurants.filter((r) => r.rating === selectedRating)
    : restaurants;

  // 监听selectedId变化，自动切换视图
  useEffect(() => {
    if (selectedId) {
      setViewMode('detail');
    } else {
      setViewMode('list');
    }
  }, [selectedId]);

  // 返回列表视图：清空选中状态
  const handleBackToList = () => {
    onSelect(null);
  };

  // 选择餐厅
  const handleSelectRestaurant = (id: string) => {
    onSelect(id);
  };

  return (
    <div className="h-full w-full bg-[#FBF9F7] rounded-t-[20px] shadow-[0_-4px_20px_rgba(0,0,0,0.08)] flex flex-col overflow-hidden">
      {/* 内容区域 */}
      <div className="flex-1 flex flex-col min-h-0 px-[17px]">
        {/* 头部区域：返回按钮或统计 */}
        <div className="py-2 flex items-center justify-between shrink-0">
          {viewMode === 'detail' ? (
            <motion.button
              onClick={handleBackToList}
              className="flex items-center gap-1.5 text-[13px] font-medium text-[#6b6864] hover:text-[#4a4744] transition-colors px-2 py-1 -ml-2 rounded-lg hover:bg-[rgba(0,0,0,0.03)]"
              whileTap={{ scale: 0.96 }}
            >
              <ChevronLeft className="w-4 h-4" />
              返回列表
            </motion.button>
          ) : (
            <span className="text-[13px] text-[#8B8680]">
              已收录{' '}
              <span className="font-medium text-[#2F2C28]">
                {filteredRestaurants.length}
              </span>{' '}
              家餐厅
            </span>
          )}
        </div>

        {/* 评分筛选（仅在列表模式显示） */}
        {viewMode === 'list' && (
          <div className="py-2 overflow-x-auto shrink-0">
            <div className="flex gap-2">
              {RATING_LEVELS.map((level) => (
                <motion.button
                  key={level.text}
                  onClick={() => onRatingChange(level.value)}
                  whileTap={{ scale: 0.94 }}
                  className={`flex-shrink-0 h-[25px] rounded-[20px] px-3 text-[11px] font-medium transition-all duration-200 ${
                    selectedRating === level.value
                      ? 'bg-[#D6B156] text-white'
                      : 'bg-[#F5F5F5] text-[#666666]'
                  }`}
                >
                  <span>{level.text}</span>
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* 主要内容区 */}
        {viewMode === 'list' ? (
          // 列表模式：可滚动列表
          <div className="flex-1 overflow-y-auto -mx-[17px] px-[17px]">
            <RestaurantList
              restaurants={filteredRestaurants}
              selectedId={selectedId}
              onSelect={handleSelectRestaurant}
              compactMode
            />
          </div>
        ) : (
          // 详情模式：纯详情视图
          selectedId && (
            <div className="flex-1 overflow-y-auto -mx-[17px] px-[17px]">
              <RestaurantDetailCard
                restaurant={restaurants.find((r) => r.id === selectedId)!}
              />
            </div>
          )
        )}
      </div>
    </div>
  );
}
