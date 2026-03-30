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
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listContainerRef = useRef<HTMLDivElement>(null);

  // 从餐厅数据中提取所有唯一的 cuisine 类型
  const cuisines = useMemo(() => {
    const cuisineSet = new Set(restaurants.map(r => r.cuisine));
    return Array.from(cuisineSet).sort();
  }, [restaurants]);

  // 计算搜索结果（同时匹配name和cuisine）
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return restaurants;
    const query = searchQuery.toLowerCase();
    return restaurants.filter(r =>
      r.name.toLowerCase().includes(query) ||
      r.cuisine.toLowerCase().includes(query)
    );
  }, [searchQuery, restaurants]);

  // 主列表筛选：只受评分筛选影响，不受搜索影响
  // 搜索只用于下拉面板快速定位，不用于过滤主列表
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

  // 点击外部关闭下拉
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleNote = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (expandedId !== id) {
      onSelect(id);
    }
    setExpandedId(expandedId === id ? null : id);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setShowDropdown(true);
  };

  const handleResultClick = (id: string, name: string) => {
    onSelect(id);
    // 清空搜索框并关闭下拉，搜索只用于定位，不影响主列表
    setSearchQuery('');
    setShowDropdown(false);
  };

  const handleCuisineClick = (cuisine: string) => {
    setSearchQuery(cuisine);
    setShowDropdown(true);
  };

  const handleRatingClick = (rating: number | null) => {
    onRatingChange(rating);
  };

  const hasInput = searchQuery.trim().length > 0;

  return (
    <aside className="w-[460px] bg-[#faf9f7] border-r border-[#e8e6e3] flex flex-col shrink-0">
      {/* 搜索框 */}
      <div className="px-4 py-3 border-b border-[#e8e6e3]">
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            placeholder="搜索餐厅或菜系..."
            value={searchQuery}
            onChange={handleInputChange}
            onFocus={() => setShowDropdown(true)}
            className="w-full px-4 py-1.5 bg-white border border-[#e8e6e3] rounded-xl text-sm text-[#4a4744] placeholder:text-[#a8a5a0] focus:outline-none focus:border-[#d4cfc7]"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a8a5a0]">🔍</span>

          {/* 下拉面板 */}
          {showDropdown && (
            <div
              ref={dropdownRef}
              className="absolute top-full left-0 right-0 mt-2 bg-white border border-[#e8e6e3] rounded-xl shadow-lg max-h-72 overflow-y-auto z-50"
            >
              {!hasInput ? (
                // 无输入时显示推荐菜系
                <div className="p-3">
                  <div className="text-xs text-[#a8a5a0] mb-2 px-1.5">菜系</div>
                  <div className="flex flex-wrap gap-2">
                    {cuisines.map((cuisine) => (
                      <button
                        key={cuisine}
                        onClick={() => handleCuisineClick(cuisine)}
                        className="px-2.5 py-1.5 bg-[#f5f0e8] text-[#6b6864] text-xs rounded-full hover:bg-[#ebe5db] transition-colors"
                      >
                        {cuisine}
                      </button>
                    ))}
                  </div>
                </div>
              ) : searchResults.length > 0 ? (
                // 有输入时显示搜索结果
                searchResults.map((restaurant) => (
                  <button
                    key={restaurant.id}
                    onClick={() => handleResultClick(restaurant.id, restaurant.name)}
                    className="w-full px-4 py-3 text-left text-sm text-[#4a4744] hover:bg-[#f5f0e8] transition-colors border-b border-[#f0eeeb] last:border-b-0 first:rounded-t-xl last:rounded-b-xl"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-medium truncate flex-1">{restaurant.name}</div>
                      <div className="text-amber-500 text-xs shrink-0">★ {RATING_LABEL_MAP[restaurant.rating] || restaurant.rating}</div>
                    </div>
                    <div className="text-xs text-[#a8a5a0] mt-0.5">{restaurant.cuisine} · {restaurant.district}</div>
                  </button>
                ))
              ) : (
                // 无匹配结果
                <div className="px-4 py-3 text-sm text-[#a8a5a0]">未找到结果</div>
              )}
            </div>
          )}
        </div>
      </div>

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
                  <div className="flex items-center gap-1.5 mt-1">
                    <p className="text-xs text-[#a8a5a0] truncate">
                      {restaurant.cuisine} · {restaurant.address}
                    </p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const searchUrl = `https://www.dianping.com/search/keyword/2/0_${encodeURIComponent(restaurant.name)}`;
                        window.open(searchUrl, '_blank', 'noopener,noreferrer');
                      }}
                      className="text-[#c2beb8] hover:text-[#8b8680] transition-colors shrink-0"
                      title="在大众点评搜索"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M7 7h10v10"/><path d="M7 17 17 7"/>
                      </svg>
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
