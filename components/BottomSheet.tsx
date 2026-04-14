'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, PanInfo, useDragControls } from 'framer-motion';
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
  mid: 0.60,      // ← 默认态高度：60%
  expanded: 0.8, // ← 展开态高度：80%
} as const;

// 拖拽吸附阈值：超过这个比例就切换到另一个状态
const DRAG_THRESHOLD = 0.7;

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
  const dragControls = useDragControls();

  const [mounted, setMounted] = useState(false);

  // 保存列表滚动位置和容器引用
  const listScrollContainerRef = useRef<HTMLDivElement>(null);
  const savedScrollTopRef = useRef<number>(0);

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

  // 拖拽结束，决定吸附到哪个状态
  const handleDragEnd = useCallback((_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const velocity = info.velocity.y;
    const offset = info.offset.y;

    // 快速拖拽：根据速度判断
    if (Math.abs(velocity) > 300) {
      if (velocity < 0) {
        // 向上快速拖拽 → 展开
        setSheetHeight('expanded');
      } else {
        // 向下快速拖拽 → 回到默认
        setSheetHeight('mid');
      }
      return;
    }

    // 慢速拖拽：根据位移判断（超过20px就切换）
    if (Math.abs(offset) > 20) {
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

  // 选择餐厅：先保存当前滚动位置，再进入详情
  const handleSelectRestaurant = (id: string) => {
    // 保存当前列表滚动位置
    if (listScrollContainerRef.current) {
      savedScrollTopRef.current = listScrollContainerRef.current.scrollTop;
    }
    onSelect(id);
  };

  // 当从detail切换回list时，恢复滚动位置
  useEffect(() => {
    if (viewMode === 'list' && savedScrollTopRef.current > 0) {
      // 双重 requestAnimationFrame 确保 RestaurantList 入场动画完成、布局稳定
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (listScrollContainerRef.current) {
            listScrollContainerRef.current.scrollTop = savedScrollTopRef.current;
          }
        });
      });
    }
  }, [viewMode]);

  // 获取当前高度百分比
  const currentHeightPercent = HEIGHT_CONFIG[sheetHeight] * 100;

  return (
    <motion.div
      className="absolute inset-x-0 bottom-0 bg-[#FBF9F7] rounded-t-[20px] shadow-[0_-4px_20px_rgba(0,0,0,0.08)] flex flex-col will-change-transform pointer-events-auto"
      initial={false}
      animate={{
        height: `${currentHeightPercent}%`,
      }}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 35,
        mass: 0.8,
      }}
      drag="y"
      dragControls={dragControls}
      dragListener={false}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={0.1}
      onDragEnd={handleDragEnd}
    >
      {/* 拖拽 Handle 区域 - 只有这里响应拖拽 */}
      <button
        onPointerDown={(e) => dragControls.start(e)}
        onClick={toggleHeight}
        className="w-full pt-3 pb-3 flex justify-center items-center cursor-grab active:cursor-grabbing shrink-0 touch-none"
        aria-label={sheetHeight === 'mid' ? '展开' : '收起'}
      >
        <div className="flex flex-col items-center gap-1">
          {/* 细短横条 - 延续当前 UI 风格 */}
          <div className="w-9 h-[3px] rounded-full bg-[#D4D0C8]" />
        </div>
      </button>

      {/* 内容区域 - 关键修复：使用 h-full 确保高度继承 */}
      <div className={`h-full flex flex-col min-h-0 overflow-hidden ${viewMode === 'detail' ? 'px-[17px] pb-[10px]' : 'px-[17px]'}`}>
        {/* 头部区域：返回按钮或统计 */}
        <div className={`flex items-center justify-between shrink-0 ${viewMode === 'list' ? 'pb-2' : ''}`}>
          {viewMode === 'detail' ? (
           <motion.button
            onClick={handleBackToList}
            className="flex items-center gap-1 text-[13px] text-[#8C8B89] transition-colors"
            whileTap={{ scale: 0.96 }}
          >
            <ChevronLeft className="w-[16px] h-[16px]" />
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
          <div className="pb-3 shrink-0">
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

       {/* 分界线仅在 list 模式显示 */}
        {viewMode === 'list' && (
          <div className="h-[1px] bg-[#D9D9D9] shrink-0 -mx-[17px]" />
        )}

        {/* 主要内容区 - 关键修复：明确的 flex-1 + min-h-0 + overflow-y-auto */}
        {viewMode === 'list' ? (
          // 列表模式：可滚动列表
          <div
            ref={listScrollContainerRef}
            className="flex-1 min-h-0 overflow-y-auto -mx-[17px] px-[17px] pt-2"
          >
            <RestaurantList
              restaurants={filteredRestaurants}
              selectedId={selectedId}
              onSelect={handleSelectRestaurant}
              compactMode
            />
          </div>
        ) : (
          // 详情模式：整体滚动
          selectedId && (
            <div
              key={selectedId}
              className="flex-1 min-h-0 overflow-y-auto -mx-[17px] px-[17px] pt-4"
            >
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
