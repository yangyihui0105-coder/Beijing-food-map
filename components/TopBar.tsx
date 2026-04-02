'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Restaurant } from '@/types/restaurant';
import { MapPin, Search, Utensils, Star } from "lucide-react";
import { motion } from 'framer-motion';

interface TopBarProps {
  restaurants: Restaurant[];
  visitedCount: number;
  onSearchSelect: (id: string) => void;
}

const RATING_LABEL_MAP: Record<number, string> = {
  5.0: '夯',
  4.5: '顶级',
  4.0: '人上人',
  3.5: 'NPC',
  3.0: '拉完了',
};

const getRatingColor = (rating: number) => {
  if (rating === 5.0) return 'text-[#f7ab2f]';
  if (rating === 4.5) return 'text-[#c79c4a]';
  if (rating === 4.0) return 'text-[#e4bb55]';
  if (rating === 3.5) return 'text-[#a8a5a0]';
  return 'text-[#a8a5a0]';
};

export default function TopBar({ restaurants, visitedCount, onSearchSelect }: TopBarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputWrapperRef = useRef<HTMLDivElement>(null);

  const cuisines = useMemo(() => {
    const cuisineSet = new Set(restaurants.map((r) => r.cuisine));
    return Array.from(cuisineSet).sort();
  }, [restaurants]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return restaurants;
    const query = searchQuery.toLowerCase();
    return restaurants.filter(
      (r) =>
        r.name.toLowerCase().includes(query) ||
        r.cuisine.toLowerCase().includes(query)
    );
  }, [searchQuery, restaurants]);

  // 计算 dropdown 位置
  useEffect(() => {
    if (showDropdown && inputWrapperRef.current) {
      const rect = inputWrapperRef.current.getBoundingClientRect();
      setDropdownPos({
        top: rect.bottom + 5,
        left: rect.left,
        width: rect.width,
      });
    }
  }, [showDropdown]);

  // 窗口大小变化时更新位置
  useEffect(() => {
    if (!showDropdown) return;

    const handleResize = () => {
      if (inputWrapperRef.current) {
        const rect = inputWrapperRef.current.getBoundingClientRect();
        setDropdownPos({
          top: rect.bottom + 5,
          left: rect.left,
          width: rect.width,
        });
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleResize, true);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleResize, true);
    };
  }, [showDropdown]);

  const USE_SHEEP_AS_LOGO = true;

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setShowDropdown(true);
  };

  const handleResultClick = (id: string) => {
    onSearchSelect(id);
    setSearchQuery('');
    setShowDropdown(false);
  };

  const handleCuisineClick = (cuisine: string) => {
    setSearchQuery(cuisine);
    setShowDropdown(true);
  };

  const hasInput = searchQuery.trim().length > 0;

  const dropdownContent = showDropdown && (
  <div
    ref={dropdownRef}
    style={{
      position: 'fixed',
      top: dropdownPos.top,
      left: dropdownPos.left,
      width: dropdownPos.width,
      zIndex: 99999,
    }}
    className="overflow-hidden rounded-[20px] border border-[rgba(232,230,227,0.68)] bg-[rgba(255,255,253,0.97)] shadow-[0_10px_28px_-8px_rgba(120,98,60,0.10)] backdrop-blur-sm"
  >
    <div className="dropdown-scrollbar max-h-80 overflow-y-auto">
      {!hasInput ? (
        <div className="p-3">
          <div className="mb-2 px-1.5 text-xs text-[#8b8680]">菜系</div>
          <div className="flex flex-wrap gap-2">
            {cuisines.map((cuisine) => (
              <button
                key={cuisine}
                onClick={() => handleCuisineClick(cuisine)}
                className="rounded-full bg-[#f5f0e8] px-2.5 py-1 text-xs text-[#6b6864] transition-colors hover:bg-[#ebe5db]"
              >
                {cuisine}
              </button>
            ))}
          </div>
        </div>
      ) : searchResults.length > 0 ? (
        searchResults.map((restaurant) => (
          <button
            key={restaurant.id}
            onClick={() => handleResultClick(restaurant.id)}
            className="w-full px-5 py-3 text-left transition-colors hover:bg-[rgba(247,243,236,0.72)]"
          >
            <div className="flex items-center gap-5">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center">
                <Utensils className="h-4.5 w-4.5 text-[#d3ab5f]" />
              </div>

              <div className="min-w-0 flex-1 pt-0.3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 truncate text-[14.5px] font-semibold tracking-[-0.01em] text-[#4a4744]">
                    {restaurant.name}
                  </div>
                  <div className={`shrink-0 inline-flex items-center translate-y-[3.8px] gap-1 ${getRatingColor(restaurant.rating)}`}>
                    <Star className="w-[11px] h-[11px] fill-current shrink-0 -translate-y-[0.5px]" />
                    <div className="inline-flex items-baseline gap-1">
                      <span className="text-[13px] font-semibold leading-none tracking-[-0.01em]">
                        {restaurant.rating}
                      </span>
                      <span className="text-[12px] font-medium leading-none tracking-[-0.01em]">
                        {RATING_LABEL_MAP[restaurant.rating] || restaurant.rating}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-0.5 text-[12px] text-[#9a948b]">
                  {restaurant.cuisine} · {restaurant.district}
                </div>
              </div>
            </div>
          </button>
        ))
      ) : (
        <div className="px-4 py-3 text-sm text-[#8b8680]">未找到结果</div>
      )}
    </div>

    {hasInput && (
      <div className="border-t border-[rgba(232,230,227,0.72)] bg-[rgba(247,243,236,0.65)] px-6 py-2">
        <p className="text-[13px] text-[#8b8680]">
          找到 <span className="font-semibold text-[#4a4744]">{searchResults.length}</span> 家餐厅
        </p>
      </div>
    )}
  </div>
);

  return (
    <>
      <header className="h-15 shrink-0 border-b border-[rgba(226,221,213,0.62)] bg-[#FBF9F7] backdrop-blur-sm">
        <div className="flex h-full items-center px-4">
          {/* 左侧：标题 */}
         <div className="flex w-[260px] items-center gap-2.5">
          {USE_SHEEP_AS_LOGO ? (
            <div className="flex  items-center justify-center">
              <img
                src="/icon4.png"
                alt="小羊logo"
                className="h-12 w-auto object-contain"
              />
            </div>
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgba(212,184,107,0.12)]">
              <MapPin className="h-4 w-4 text-[rgb(201,166,86)] stroke-[2]" />
            </div>
          )}

          <div className="leading-[1.15]">
            <h1 className="font-serif text-[17px] font-medium text-[#2f2c28]">
              Eva&apos;s Beijing Food Map
            </h1>
            <p className="mt-0.75 text-[11px] text-[#8b8680]">
              北京餐厅打卡地图
            </p>
          </div>
        </div>

          {/* 中间：搜索框 */}
          <div className="flex flex-1 justify-center px-5 pl-22">
            <motion.div
              ref={inputWrapperRef}
              className="relative w-full max-w-[680px]"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.995 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <Search className="pointer-events-none absolute left-4 top-[48%] h-[15px] w-[15px] -translate-y-1/2 text-[#958F83]" />
              <input
                ref={inputRef}
                type="text"
                placeholder="搜索餐厅名称或菜系..."
                value={searchQuery}
                onChange={handleInputChange}
                onFocus={() => setShowDropdown(true)}
                className="h-9 w-full rounded-full bg-[#F4F1ED] pl-10 pr-4 text-[14px] text-[#5a544d] placeholder:text-[#b8b2a8] focus:outline-none focus:ring-2 focus:ring-[rgba(212,184,107,0.14)]"
              />
            </motion.div>
          </div>

          {/* 右侧：已收录统计 */}
          <div className="flex items-center gap-2 min-w-[190px] justify-end">
            <div className="w-1.5 h-1.5 rounded-full bg-[#D6B156]" />
            <span className="text-[12px] text-[#8b8680] tracking-wide">
              已收录
              <span className="mx-1 text-[15px] font-medium text-[#c7724f] font-fredoka">
                {restaurants.length}
              </span>
              家餐厅
            </span>
          </div>
        </div>
      </header>
      {typeof document !== 'undefined' && dropdownContent && createPortal(dropdownContent, document.body)}
    </>
  );
}
