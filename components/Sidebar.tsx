'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { Restaurant } from '@/types/restaurant';
import { motion } from 'framer-motion';

interface SidebarProps {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  selectedRating: number | null;
  onRatingChange: (rating: number | null) => void;
}

// 评分分级配置
const RATING_LEVELS = [
  { text: '全部', score: null, value: null },
  { text: '夯', score: '5.0', value: 5.0 },
  { text: '顶级', score: '4.5', value: 4.5 },
  { text: '人上人', score: '4.0', value: 4.0 },
  { text: 'NPC', score: '3.5', value: 3.5 },
  { text: '拉完了', score: '3.0', value: 3.0 },
] as const;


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
        <div className="flex flex-wrap gap-1.5">
          {RATING_LEVELS.map((level) => (
            <motion.button
              key={level.text}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleRatingClick(level.value)}
              className={`h-8 rounded-full px-2.5 text-xs font-medium transition-all duration-200 ${
                selectedRating === level.value
                  ? 'bg-[rgb(214,177,86)] text-[#fffaf1] border border-transparent shadow-[0_1px_6px_rgba(214,177,86,0.10)]'
                  : 'bg-[rgba(245,240,232,0.88)] text-[#564F43] border border-transparent hover:bg-[rgba(241,235,226,0.96)]'
              }`}
            >
              <span>{level.text}</span>
              {level.score && (
                <span
                  className={`ml-1.5 font-medium ${
                    selectedRating === level.value ? 'opacity-80' : 'opacity-60'
                  }`}
                >
                  {level.score}
                </span>
              )}
            </motion.button>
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
