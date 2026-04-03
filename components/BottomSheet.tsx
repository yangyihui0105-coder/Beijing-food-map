'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, useDragControls, PanInfo } from 'framer-motion';
import { Restaurant } from '@/types/restaurant';
import { RestaurantList } from './RestaurantList';
import { RestaurantDetailCard } from './RestaurantDetailCard';
import { ChevronLeft, ChevronUp } from 'lucide-react';

interface BottomSheetProps {
  restaurants: Restaurant[];
  selectedId: string | null;
  selectedRating: number | null;
  onSelect: (id: string | null) => void;
  onRatingChange: (rating: number | null) => void;
}

type SheetState = 'collapsed' | 'half' | 'full';
type ViewMode = 'list' | 'detail';

// 评分分级配置（与Sidebar共享）
const RATING_LEVELS = [
  { text: '全部', score: null, value: null },
  { text: '夯', score: '5.0', value: 5.0 },
  { text: '顶级', score: '4.5', value: 4.5 },
  { text: '人上人', score: '4.0', value: 4.0 },
  { text: 'NPC', score: '3.5', value: 3.5 },
  { text: '拉完了', score: '3.0', value: 3.0 },
] as const;

// snap points（百分比）
const SNAP_POINTS = {
  collapsed: 15,
  half: 45,
  full: 85,
};

export function BottomSheet({
  restaurants,
  selectedId,
  selectedRating,
  onSelect,
  onRatingChange,
}: BottomSheetProps) {
  const [sheetState, setSheetState] = useState<SheetState>('half');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const dragControls = useDragControls();

  // 筛选后的餐厅列表
  const filteredRestaurants = selectedRating
    ? restaurants.filter((r) => r.rating === selectedRating)
    : restaurants;

  // 监听selectedId变化，自动切换视图
  useEffect(() => {
    if (selectedId) {
      setViewMode('detail');
      setSheetState('full'); // 进入详情模式时展开到适合阅读的高度
    } else {
      setViewMode('list');
      setSheetState('half'); // 返回列表时恢复半展开
    }
  }, [selectedId]);

  // 拖拽结束处理
  const handleDragEnd = useCallback(
    (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const velocity = info.velocity.y;
      const offset = info.offset.y;

      // 根据速度和偏移决定展开/收起
      if (velocity < -500 || offset < -100) {
        // 向上快速拖拽或拖拽距离大
        setSheetState((prev) => (prev === 'half' ? 'full' : 'half'));
      } else if (velocity > 500 || offset > 100) {
        // 向下快速拖拽或拖拽距离大
        setSheetState((prev) =>
          prev === 'full' ? 'half' : prev === 'half' ? 'collapsed' : 'collapsed'
        );
      } else {
        // 吸附到最近的点
        const currentPercent = SNAP_POINTS[sheetState];
        const viewportHeight = window.innerHeight;
        const currentY = (currentPercent / 100) * viewportHeight;
        const newY = currentY + offset;
        const newPercent = (newY / viewportHeight) * 100;

        if (newPercent < 30) {
          setSheetState('collapsed');
        } else if (newPercent < 65) {
          setSheetState('half');
        } else {
          setSheetState('full');
        }
      }
    },
    [sheetState]
  );

  // 返回列表视图：清空选中状态
  const handleBackToList = useCallback(() => {
    onSelect(null); // 清空 selectedId，触发自动切换到 list 模式
  }, [onSelect]);

  // 选择餐厅
  const handleSelectRestaurant = useCallback(
    (id: string) => {
      onSelect(id);
    },
    [onSelect]
  );

  // 计算当前translateY值
  const currentTranslateY = `${100 - SNAP_POINTS[sheetState]}%`;

  return (
    <>
      {/* 背景遮罩（当展开时） */}
      {sheetState !== 'collapsed' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          className="fixed inset-0 bg-[rgba(45,42,38,0.15)] backdrop-blur-[2px] z-30 md:hidden"
          onClick={() => setSheetState('half')}
        />
      )}

      {/* Bottom Sheet */}
      <motion.div
        className="fixed bottom-0 left-0 right-0 bg-[#FBF9F7] rounded-t-[24px] shadow-[0_-8px_40px_-12px_rgba(60,50,40,0.15)] z-40 md:hidden flex flex-col ring-1 ring-[rgba(200,195,185,0.4)]"
        style={{ height: '85vh' }}
        initial={{ y: '55%' }}
        animate={{ y: currentTranslateY }}
        transition={{
          type: 'spring',
          stiffness: 380,
          damping: 32,
          mass: 0.8,
        }}
        drag="y"
        dragControls={dragControls}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.1}
        onDragEnd={handleDragEnd}
      >
        {/* 拖拽Handle */}
        <div
          className="flex justify-center pt-2.5 pb-2 cursor-grab active:cursor-grabbing touch-none"
          onPointerDown={(e) => dragControls.start(e)}
        >
          <motion.div
            className="w-9 h-1 rounded-full bg-[#c9c4bc]"
            whileHover={{ scaleX: 1.15, backgroundColor: '#b5b0a6' }}
            transition={{ duration: 0.15 }}
          />
        </div>

        {/* 内容区域 */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* 头部区域：返回按钮或统计 */}
          <div className="px-4 py-2.5 flex items-center justify-between border-b border-[rgba(232,230,227,0.8)] shrink-0">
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
              <span className="text-[13px] text-[#8b8680]">
                已收录{' '}
                <span className="font-medium text-[#4a4744]">
                  {filteredRestaurants.length}
                </span>{' '}
                家餐厅
              </span>
            )}

            {/* 展开/收起提示 */}
            <button
              onClick={() =>
                setSheetState((prev) =>
                  prev === 'full' ? 'half' : prev === 'half' ? 'collapsed' : 'half'
                )
              }
              className="p-1 text-[#a8a5a0]"
            >
              <ChevronUp
                className={`w-5 h-5 transition-transform ${
                  sheetState === 'full' ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {/* 评分筛选（仅在列表模式显示） */}
          {viewMode === 'list' && (
            <div className="px-4 py-2.5 border-b border-[rgba(232,230,227,0.6)] overflow-x-auto shrink-0">
              <div className="flex gap-2">
                {RATING_LEVELS.map((level) => (
                  <motion.button
                    key={level.text}
                    onClick={() => onRatingChange(level.value)}
                    whileTap={{ scale: 0.94 }}
                    className={`flex-shrink-0 h-7 rounded-full px-3 text-[11px] font-medium transition-all duration-200 ${
                      selectedRating === level.value
                        ? 'bg-[#D6B156] text-white shadow-[0_2px_8px_-2px_rgba(214,177,86,0.4)]'
                        : 'bg-[#f5f0e8] text-[#6b6864] hover:bg-[#ebe5db]'
                    }`}
                  >
                    <span>{level.text}</span>
                    {level.score && (
                      <span className="ml-1 opacity-70">{level.score}</span>
                    )}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* 主要内容区 */}
          {viewMode === 'list' ? (
            // 列表模式：可滚动列表
            <div className="flex-1 overflow-y-auto">
              <RestaurantList
                restaurants={filteredRestaurants}
                selectedId={selectedId}
                onSelect={handleSelectRestaurant}
                compactMode
              />
            </div>
          ) : (
            // 详情模式：纯详情视图，独立滚动区域
            selectedId && (
              <div className="flex-1 overflow-y-auto p-4">
                <RestaurantDetailCard
                  restaurant={restaurants.find((r) => r.id === selectedId)!}
                />
              </div>
            )
          )}
        </div>
      </motion.div>
    </>
  );
}
