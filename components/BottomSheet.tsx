'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, PanInfo } from 'framer-motion';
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
  onHeightChange?: (height: 'mid' | 'expanded') => void;
}

type ViewMode = 'list' | 'detail';
type SheetHeight = 'mid' | 'expanded';

// 评分分级配置
const RATING_LEVELS = [
  { text: '全部', value: null },
  { text: '夯', value: 5.0 },
  { text: '顶级', value: 4.5 },
  { text: '人上人', value: 4.0 },
  { text: 'NPC', value: 3.5 },
  { text: '拉完了', value: 3.0 },
] as const;

// ============================================
// 高度配置 - 修改这里调整两种状态的高度比例
// ============================================
// mid = 默认态（60%）
// expanded = 展开态（80%）
const HEIGHT_CONFIG = {
  mid: 0.40,      // ← 默认态高度：60%
  expanded: 0.60, // ← 展开态高度：80%
} as const;

// 拖拽吸附阈值：超过这个比例就切换到另一个状态
const DRAG_THRESHOLD = 0.5;

export function BottomSheet({
  restaurants,
  selectedId,
  selectedRating,
  onSelect,
  onRatingChange,
  onHeightChange,
}: BottomSheetProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [sheetHeight, setSheetHeight] = useState<SheetHeight>('mid');

  const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
}, []);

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

  // 高度变化时通知父组件
  useEffect(() => {
    onHeightChange?.(sheetHeight);
  }, [sheetHeight, onHeightChange]);

  // 切换高度状态
  const toggleHeight = useCallback(() => {
    setSheetHeight((prev) => {
      const next = prev === 'mid' ? 'expanded' : 'mid';
      return next;
    });
  }, []);

  // 计算拖拽时的 y 偏移（用于视觉反馈）
  const handleDrag = useCallback((_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    // 只允许向上拖拽（负值）来展开，或向下拖拽（正值）来收起
    // 但这里我们限制在两种状态之间，所以不做额外限制
  }, []);

  // 拖拽结束，决定吸附到哪个状态
  const handleDragEnd = useCallback((_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const velocity = info.velocity.y;
    const offset = info.offset.y;

    // 快速拖拽：根据速度判断
    if (Math.abs(velocity) > 500) {
      if (velocity < 0) {
        // 向上快速拖拽 → 展开
        setSheetHeight('expanded');
      } else {
        // 向下快速拖拽 → 回到默认
        setSheetHeight('mid');
      }
      return;
    }

    // 慢速拖拽：根据位移比例判断
    const containerHeight = window.innerHeight * 0.6; // 近似容器高度
    const dragRatio = Math.abs(offset) / containerHeight;

    if (dragRatio > DRAG_THRESHOLD) {
      // 拖拽距离超过阈值，切换状态
      if (offset < 0) {
        setSheetHeight('expanded');
      } else {
        setSheetHeight('mid');
      }
    }
    // 否则保持当前状态（由 animate 自动吸附回去）
  }, []);

  // 返回列表视图：清空选中状态
  const handleBackToList = () => {
    onSelect(null);
  };

  // 选择餐厅
  const handleSelectRestaurant = (id: string) => {
    onSelect(id);
  };

  // 计算实际的 y 偏移值
  // 注意：返回负值表示向上移动（从底部向上展开）
  const getYOffset = () => {
  const viewportHeight = mounted ? window.innerHeight : 800;
  const topBarHeight = 56;
  const availableHeight = viewportHeight - topBarHeight;
  const midOffset = -availableHeight * (HEIGHT_CONFIG.expanded - HEIGHT_CONFIG.mid);
  const expandedOffset = 0;

  return sheetHeight === 'mid' ? midOffset : expandedOffset;
};

  return (
    <motion.div
      className="absolute inset-x-0 bottom-0 bg-[#FBF9F7] rounded-t-[20px] shadow-[0_-4px_20px_rgba(0,0,0,0.08)] flex flex-col overflow-hidden will-change-transform"
      initial={false}
      animate={{
        y: getYOffset(),
      }}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 35,
        mass: 0.8,
      }}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={0.15}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
      style={{
        height: `${HEIGHT_CONFIG.expanded * 100}%`, // 固定为展开高度，通过 y 偏移控制显示
        touchAction: 'pan-x', // 允许水平滚动，垂直由拖拽 handle 控制
      }}
    >
      {/* 拖拽 Handle 区域 */}
      <button
        onClick={toggleHeight}
        className="w-full pt-3 pb-2 flex justify-center items-center cursor-grab active:cursor-grabbing shrink-0"
        aria-label={sheetHeight === 'mid' ? '展开' : '收起'}
      >
        <div className="flex flex-col items-center gap-1">
          {/* 细短横条 - 延续当前 UI 风格 */}
          <div className="w-9 h-[3px] rounded-full bg-[#D4D0C8]" />
          {/* 可选：第二根更淡的线，增加精致感 */}
          <div className="w-6 h-[2px] rounded-full bg-[#E8E4DC]" />
        </div>
      </button>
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
            <span className="text-[13px] text-[#8C8B89]">
              已收录{' '}
              <span className="font-bold text-[#606060] mx-[2px]">
                {filteredRestaurants.length}
              </span>{' '}
              家餐厅
            </span>
          )}
        </div>

        {/* 评分筛选（仅在列表模式显示） */}
        {viewMode === 'list' && (
          <div className="pt-2 pb-1 shrink-0">
           <div className="grid w-full grid-cols-[1fr_0.8fr_1fr_1.2fr_0.9fr_1.2fr] gap-[6px]">
              {RATING_LEVELS.map((level) => (
                <motion.button
                  key={level.text}
                  onClick={() => onRatingChange(level.value)}
                  whileTap={{ scale: 0.96 }}
                  className={`w-full min-w-0 h-[28px] rounded-full px-0 text-[12px] font-medium whitespace-nowrap transition-all duration-200 ${
                    selectedRating === level.value
                      ? 'bg-[#D6B156] text-white'
                      : 'bg-[#F3EFE6] text-[#7A746B]'
                  }`}
                >
                  <span className="block truncate">{level.text}</span>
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
    </motion.div>
  
  );
}
