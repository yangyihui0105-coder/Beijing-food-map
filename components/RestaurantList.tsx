'use client';

import { Restaurant } from '@/types/restaurant';
import { Star } from 'lucide-react';
import { motion } from 'framer-motion';

interface RestaurantListProps {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  compactMode?: boolean;
}

const getRatingColor = (rating: number) => {
  if (rating === 5.0) return 'text-[#f7ab2f]';
  if (rating === 4.5) return 'text-[#c79c4a]';
  if (rating === 4.0) return 'text-[#e4bb55]';
  if (rating === 3.5) return 'text-[#a8a5a0]';
  return 'text-[#a8a5a0]';
};

const getRatingLabel = (rating: number) => {
  if (rating === 5.0) return '夯';
  if (rating === 4.5) return '顶级';
  if (rating === 4.0) return '人上人';
  if (rating === 3.5) return 'NPC';
  return '拉完了';
};

export function RestaurantList({
  restaurants,
  selectedId,
  onSelect,
  compactMode = false,
}: RestaurantListProps) {
  if (restaurants.length === 0) {
    return (
      <div className="text-center text-[#a8a5a0] text-sm py-8">
        暂无符合条件的餐厅
      </div>
    );
  }

  return (
    <div className="space-y-1 p-3">
      {restaurants.map((restaurant) => (
        <motion.div
          key={restaurant.id}
          onClick={() => onSelect(restaurant.id)}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -1, transition: { duration: 0.15 } }}
          whileTap={{ scale: 0.97, transition: { duration: 0.1 } }}
          className={`cursor-pointer rounded-2xl border px-4 py-3.5 transition-colors duration-200 ${
            selectedId === restaurant.id
              ? 'bg-[#F7F0E4] border-[rgba(214,177,86,0.35)] shadow-[0_4px_16px_-4px_rgba(120,98,60,0.12)]'
              : 'bg-[rgba(255,252,247,0.7)] border-transparent hover:bg-[rgba(245,240,232,0.5)] active:bg-[rgba(240,235,225,0.6)]'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3
                className={`font-semibold tracking-[-0.01em] text-[#3d3a36] truncate ${
                  compactMode ? 'text-[13px]' : 'text-[15px]'
                }`}
              >
                {restaurant.name}
              </h3>
              <div className="mt-1.5 flex items-center gap-1 min-w-0">
                <span
                  className={`text-[#9a958d] truncate leading-none ${
                    compactMode ? 'text-[11px]' : 'text-[12px]'
                  }`}
                >
                  {restaurant.cuisine} · {restaurant.address}
                </span>
              </div>
            </div>

            <div
              className={`shrink-0 inline-flex items-center gap-0.5 ${getRatingColor(
                restaurant.rating
              )}`}
            >
              <Star
                className={`fill-current shrink-0 ${
                  compactMode ? 'w-[10px] h-[10px]' : 'w-[11px] h-[11px]'
                }`}
              />
              <span
                className={`font-semibold leading-none ml-0.5 ${
                  compactMode ? 'text-[11px]' : 'text-[12px]'
                }`}
              >
                {restaurant.rating}
              </span>
              <span
                className={`font-medium leading-none opacity-75 ${
                  compactMode ? 'text-[10px]' : 'text-[11px]'
                }`}
              >
                {getRatingLabel(restaurant.rating)}
              </span>
            </div>
          </div>

          {/* 照片预览（如果有照片） */}
          {!compactMode && restaurant.photos && restaurant.photos.length > 0 && (
            <div className="flex gap-2 mt-3 overflow-x-auto pb-1 -mr-1">
              {restaurant.photos.slice(0, 3).map((photo, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.03 }}
                  className="relative w-[78px] h-[58px] rounded-xl overflow-hidden flex-shrink-0 ring-1 ring-[rgba(0,0,0,0.04)]"
                >
                  <img
                    src={photo}
                    alt={`${restaurant.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </motion.div>
              ))}
              {restaurant.photos.length > 3 && (
                <div className="relative w-[78px] h-[58px] rounded-xl overflow-hidden flex-shrink-0 bg-[#f0ebe3] flex items-center justify-center text-[#9a958d] text-[11px] font-medium ring-1 ring-[rgba(0,0,0,0.03)]">
                  +{restaurant.photos.length - 3}
                </div>
              )}
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
}
