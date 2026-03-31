'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Restaurant } from '@/types/restaurant';
import { MapPin, Search } from "lucide-react";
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
        top: rect.bottom + 8,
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
          top: rect.bottom + 8,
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
    className="overflow-hidden rounded-2xl border border-[rgba(232,230,227,0.95)] bg-[rgba(250,249,247,0.98)] shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
  >
    <div className="dropdown-scrollbar max-h-72 overflow-y-auto">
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
            className="w-full border-b border-[rgba(240,238,235,0.9)] px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-[#f8f4ee]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1 truncate text-sm font-medium text-[#4a4744]">
                {restaurant.name}
              </div>
              <div className="shrink-0 text-xs text-amber-500">
                ★ {RATING_LABEL_MAP[restaurant.rating] || restaurant.rating}
              </div>
            </div>
            <div className="mt-0.5 text-xs text-[#8b8680]">
              {restaurant.cuisine} · {restaurant.district}
            </div>
          </button>
        ))
      ) : (
        <div className="px-4 py-3 text-sm text-[#8b8680]">未找到结果</div>
      )}
    </div>
  </div>
);

  return (
    <>
      <header className="h-15 shrink-0 border-b border-[rgba(226,221,213,0.62)] bg-[rgba(250,249,247,0.88)] backdrop-blur-sm">
        <div className="flex h-full items-center px-4">
          {/* 左侧：标题 */}
          <div className="flex w-[260px] items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgba(212,184,107,0.12)]">
              <MapPin className="h-4 w-4 text-[rgb(201,166,86)] stroke-[2]" />
            </div>
            <div className="leading-[1.15]">
              <h1 className="font-serif text-[16px] font-medium text-[#2f2c28]">
                Eva&apos;s Beijing Food Map
              </h1>
              <p className="mt-0.5 text-[11px] text-[#8b8680]">
                北京餐厅打卡地图
              </p>
            </div>
          </div>

          {/* 中间：搜索框 */}
          <div className="flex flex-1 justify-center px-5">
            <motion.div
              ref={inputWrapperRef}
              className="relative w-full max-w-[560px]"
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
                className="h-8 w-full rounded-full border border-[rgba(226,221,213,0.62)] bg-[#F4F1ED] pl-10 pr-4 text-[13px] text-[#5a544d] placeholder:text-[#b8b2a8] focus:outline-none focus:border-[rgba(212,184,107,0.38)] focus:ring-2 focus:ring-[rgba(212,184,107,0.14)]"
              />
            </motion.div>
          </div>

          {/* 右侧：统计 */}
          <div className="flex w-[180px] items-center justify-end gap-2 text-xs text-[#8b8680]">
            <span className="h-2 w-2 rounded-full bg-[rgb(191,199,174)]" />
            <span>已打卡</span>
            <span className="font-medium text-[#2f2c28]">
              {visitedCount}/{restaurants.length}
            </span>
          </div>
        </div>
      </header>
      {typeof document !== 'undefined' && dropdownContent && createPortal(dropdownContent, document.body)}
    </>
  );
}
