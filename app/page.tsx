'use client';

import { useState, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import TopBar from "@/components/TopBar";
import Sidebar from "@/components/Sidebar";
import MobileHeader from "@/components/MobileHeader";
import { BottomSheet } from "@/components/BottomSheet";
import { restaurants } from "@/data/restaurants";

// 动态导入地图组件，禁用 SSR
const AmapMap = dynamic(() => import("@/components/AmapMap"), {
  ssr: false,
});

// 简单的移动端检测 hook
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return isMobile;
}

// ============================================
// 移动端地图高度配置
// ============================================
// BottomSheet 展开时，地图显示区域减少
// mid (60%) → 地图占 40%
// expanded (80%) → 地图占 20%
const MAP_HEIGHT_CONFIG = {
  mid: 'h-[60%]',      // 默认态：地图占 40%
  expanded: 'h-[60%]', // 展开态：地图占 20%
} as const;

export default function Home() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [pendingSelectedId, setPendingSelectedId] = useState<string | null>(null);
  const [sheetHeight, setSheetHeight] = useState<'mid' | 'expanded'>('mid');
  const visitedCount = restaurants.filter(r => r.visited).length;
  const isMobile = useIsMobile();

  // 核心逻辑：处理餐厅选中（传入 null 或空字符串表示清空选中）
  const handleSelect = useCallback((id: string | null) => {
    // 清空选中状态
    if (!id) {
      setSelectedId(null);
      return;
    }

    const restaurant = restaurants.find(r => r.id === id);

    // 情况1：没有筛选，直接选中
    if (selectedRating === null) {
      setSelectedId(id);
      return;
    }

    // 情况2：有筛选，餐厅符合筛选，直接选中
    if (restaurant && restaurant.rating === selectedRating) {
      setSelectedId(id);
      return;
    }

    // 情况3：有筛选，但餐厅不符合筛选
    // 策略：先记录待选ID，然后重置筛选为全部
    // 等待Sidebar渲染全部餐厅后，再通过useEffect正式选中
    if (restaurant && restaurant.rating !== selectedRating) {
      setPendingSelectedId(id);
      setSelectedRating(null);
      // 注意：这里不设置 selectedId，等待筛选重置完成后再设置
    }
  }, [selectedRating]);

  // 关键协调逻辑：当筛选重置为全部后，正式选中待选餐厅
  useEffect(() => {
    if (pendingSelectedId && selectedRating === null) {
      // 筛选已重置为全部，Sidebar应该已经渲染了全部餐厅
      // 现在可以安全地设置 selectedId，Sidebar会正确找到DOM并滚动
      setSelectedId(pendingSelectedId);
      setPendingSelectedId(null);
    }
  }, [selectedRating, pendingSelectedId]);

  // 处理评分筛选变化（由Sidebar调用）
  const handleRatingChange = useCallback((rating: number | null) => {
    setSelectedRating(rating);
    // 如果手动切换筛选，清除待选状态
    if (pendingSelectedId) {
      setPendingSelectedId(null);
    }
  }, [pendingSelectedId]);

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden bg-[#f5f3f0]">
      {/* 桌面端布局 */}
      <div className="hidden md:flex flex-col h-full">
        <TopBar
          restaurants={restaurants}
          visitedCount={visitedCount}
          onSearchSelect={handleSelect}
        />
        <div className="flex-1 flex overflow-hidden">
          <Sidebar
            restaurants={restaurants}
            selectedId={selectedId}
            onSelect={handleSelect}
            selectedRating={selectedRating}
            onRatingChange={handleRatingChange}
          />
          <main className="flex-1 relative">
            <AmapMap
              restaurants={restaurants}
              selectedId={selectedId}
              onSelect={handleSelect}
              isMobile={false}
            />
          </main>
        </div>
      </div>

      {/* 移动端布局 - 地图和Bottom Sheet动态高度 */}
      <div className="flex md:hidden flex-col h-full">
        <MobileHeader
          restaurants={restaurants}
          onSearchSelect={handleSelect}
        />
        {/* TopBar以下区域 */}
        <div className="flex-1 flex flex-col min-h-0 relative">
          {/* 地图区域 - 根据Bottom Sheet高度动态调整 */}
          <div className={`${MAP_HEIGHT_CONFIG[sheetHeight]} relative transition-all duration-300 ease-out`}>
            <AmapMap
              restaurants={restaurants}
              selectedId={selectedId}
              onSelect={handleSelect}
              isMobile={true}
            />
          </div>
          {/* Bottom Sheet区域 - 绝对定位覆盖，高度由内部控制 */}
          <div className="absolute inset-x-0 bottom-0 top-0 pointer-events-none">
            <div className="relative w-full h-full pointer-events-auto">
              <BottomSheet
                restaurants={restaurants}
                selectedId={selectedId}
                selectedRating={selectedRating}
                onSelect={handleSelect}
                onRatingChange={handleRatingChange}
                onHeightChange={setSheetHeight}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
