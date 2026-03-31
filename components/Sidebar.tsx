'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { Restaurant } from '@/types/restaurant';

interface SidebarProps {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  selectedRating: number | null;
  onRatingChange: (rating: number | null) => void;
}

// 评分分级配置
const RATING_LEVELS = [
  { label: '全部', value: null },
  { label: '夯-5', value: 5.0 },
  { label: '顶级-4.5', value: 4.5 },
  { label: '人上人-4', value: 4.0 },
  { label: 'NPC-3.5', value: 3.5 },
  { label: '拉完了-3', value: 3.0 },
] as const;

// rating数字转文字标签的映射
const RATING_LABEL_MAP: Record<number, string> = {
  5.0: '夯',
  4.5: '顶级',
  4.0: '人上人',
  3.5: 'NPC',
  3.0: '拉完了',
};

export default function Sidebar({
  restaurants,
  selectedId,
  onSelect,
  selectedRating,
  onRatingChange
}: SidebarProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const listContainerRef = useRef<HTMLDivElement>(null);

  // 主列表筛选：只受评分筛选影响
  const filteredRestaurants = useMemo(() => {
    let result = restaurants;

    // 如果选了具体评分，再按评分筛选
    if (selectedRating !== null) {
      result = result.filter(r => r.rating === selectedRating);
    }

    return result;
  }, [restaurants, selectedRating]);

  // 当 selectedId 变化时，滚动到对应卡片
  useEffect(() => {
    if (!selectedId || !listContainerRef.current) return;

    // 使用 requestAnimationFrame 确保在浏览器重绘后执行
    // 此时 DOM 肯定已经更新完成
    const rafId = requestAnimationFrame(() => {
      const cardElement = cardRefs.current.get(selectedId);
      if (!cardElement || !listContainerRef.current) return;

      const container = listContainerRef.current;
      const containerRect = container.getBoundingClientRect();
      const cardRect = cardElement.getBoundingClientRect();

      // 计算目标位置：卡片顶部相对于容器的偏移 + 容器当前滚动位置 - 上边距(16px)
      const targetScrollTop =
        cardRect.top - containerRect.top + container.scrollTop - 16;

      container.scrollTo({
        top: Math.max(0, targetScrollTop),
        behavior: 'smooth',
      });
    });

    return () => cancelAnimationFrame(rafId);
  }, [selectedId]);

  // 当 selectedId 变化时，展开对应餐厅的备注（点击marker时联动）
  useEffect(() => {
    if (selectedId) {
      setExpandedId(selectedId);
    } else {
      setExpandedId(null);
    }
  }, [selectedId]);

  const toggleNote = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (expandedId !== id) {
      onSelect(id);
    }
    setExpandedId(expandedId === id ? null : id);
  };

  const handleRatingClick = (rating: number | null) => {
    onRatingChange(rating);
  };

  return (
    <aside className="w-[50%] bg-[#faf9f7] border-r border-[#e8e6e3] flex flex-col shrink-0">
      {/* 评分筛选标签 */}
      <div className="px-4 py-3 border-b border-[#e8e6e3]">
        <div className="flex flex-wrap gap-2">
          {RATING_LEVELS.map((level) => (
            <button
              key={level.label}
              onClick={() => handleRatingClick(level.value)}
              className={`px-3 py-1 text-xs rounded-full transition-colors ${
                selectedRating === level.value
                  ? 'bg-[#f5f0e8] text-[#8b8680]'
                  : 'bg-white border border-[#e8e6e3] text-[#a8a5a0] hover:bg-[#faf9f7]'
              }`}
            >
              {level.label}
            </button>
          ))}
        </div>
      </div>

      {/* 餐厅列表（使用筛选后的数据） */}
      <div ref={listContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredRestaurants.length === 0 ? (
          <div className="text-center text-[#a8a5a0] text-sm py-8">
            暂无符合条件的餐厅
          </div>
        ) : (
          filteredRestaurants.map((restaurant) => (
            <div
              key={restaurant.id}
              ref={(el) => {
                if (el) {
                  cardRefs.current.set(restaurant.id, el);
                }
              }}
              onClick={() => onSelect(restaurant.id)}
              className={`p-4 rounded-2xl border shadow-sm cursor-pointer transition-all ${
                selectedId === restaurant.id
                  ? 'bg-[#f5f0e8] border-[#d4cfc7]'
                  : 'bg-white border-[#e8e6e3] hover:bg-[#faf9f7]'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <h3 className="font-medium text-[#4a4744]">{restaurant.name}</h3>
                  <div className="mt-1 flex items-center gap-1 min-w-0">
                    <span className="text-xs text-[#a8a5a0] truncate leading-none">
                      {restaurant.cuisine} · {restaurant.address}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(
                          `https://www.dianping.com/search/keyword/2/0_${encodeURIComponent(restaurant.name)}`,
                          "_blank",
                          "noopener,noreferrer"
                        );
                      }}
                      className="shrink-0 inline-flex items-center justify-center opacity-70 transition-transform transition-opacity duration-150 hover:scale-110 hover:opacity-100"
                      title="打开大众点评"
                    >
                      <span className="text-[0.8em] truncate">🔗</span>
                    </button>
                  </div>
                </div>
                <span className="text-amber-500 text-sm">★ {restaurant.rating}</span>
              </div>

              {/* 展开备注按钮 */}
              {restaurant.note && (
                <div className="mt-3">
                  <button
                    onClick={(e) => toggleNote(e, restaurant.id)}
                    className="text-[10px] text-[#a8a5a0] hover:text-[#8b8680] flex items-center gap-1 transition-colors"
                  >
                    {expandedId === restaurant.id ? '收起备注' : '展开备注'}
                    <span className={`transition-transform duration-200 ${expandedId === restaurant.id ? 'rotate-180' : ''}`}>
                      ▼
                    </span>
                  </button>
                </div>
              )}

              {/* 备注内容 */}
              {restaurant.note && (
                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    expandedId === restaurant.id ? 'max-h-40 opacity-100 mt-2' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="bg-[#f5f0e8] rounded-lg p-3 text-xs text-[#6b6864] leading-relaxed overflow-y-auto max-h-32 whitespace-pre-line">
                    {restaurant.note}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
