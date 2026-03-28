'use client';

import { useState, useEffect, useRef } from 'react';
import { Restaurant } from '@/types/restaurant';

interface SidebarProps {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export default function Sidebar({ restaurants, selectedId, onSelect }: SidebarProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // 当 selectedId 变化时，滚动到对应卡片
  useEffect(() => {
    if (selectedId) {
      const cardElement = cardRefs.current.get(selectedId);
      if (cardElement) {
        cardElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    }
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

  return (
    <aside className="w-[450px] bg-[#faf9f7] border-r border-[#e8e6e3] flex flex-col shrink-0">
      {/* 搜索框 */}
      <div className="p-4 border-b border-[#e8e6e3]">
        <div className="relative">
          <input
            type="text"
            placeholder="搜索餐厅..."
            className="w-full px-4 py-2 bg-white border border-[#e8e6e3] rounded-xl text-sm text-[#4a4744] placeholder:text-[#a8a5a0] focus:outline-none focus:border-[#d4cfc7]"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a8a5a0]">🔍</span>
        </div>
      </div>

      {/* 分类标签 */}
      <div className="p-4 border-b border-[#e8e6e3]">
        <div className="flex flex-wrap gap-2">
          <span className="px-3 py-1 bg-[#f5f0e8] text-[#8b8680] text-xs rounded-full">全部</span>
          <span className="px-3 py-1 bg-white border border-[#e8e6e3] text-[#a8a5a0] text-xs rounded-full">中餐</span>
          <span className="px-3 py-1 bg-white border border-[#e8e6e3] text-[#a8a5a0] text-xs rounded-full">日料</span>
          <span className="px-3 py-1 bg-white border border-[#e8e6e3] text-[#a8a5a0] text-xs rounded-full">西餐</span>
        </div>
      </div>

      {/* 餐厅列表 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {restaurants.length === 0 ? (
          <div className="text-center text-[#a8a5a0] text-sm py-8">
            暂无餐厅数据
          </div>
        ) : (
          restaurants.map((restaurant) => (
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
                <div>
                  <h3 className="font-medium text-[#4a4744]">{restaurant.name}</h3>
                  <p className="text-xs text-[#a8a5a0] mt-1">
                    {restaurant.cuisine} · {restaurant.address}
                  </p>
                </div>
                <span className="text-amber-500 text-sm">★ {restaurant.rating}</span>
              </div>

              {/* 备注展开/收起 */}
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

                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out ${
                      expandedId === restaurant.id ? 'max-h-40 opacity-100 mt-2' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <div className="bg-[#f5f0e8] rounded-lg p-3 text-xs text-[#6b6864] leading-relaxed overflow-y-auto max-h-32 whitespace-pre-line">
                      {restaurant.note}
                    </div>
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
