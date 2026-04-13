'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { Restaurant } from '@/types/restaurant';
import { Search, X, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MobileHeaderProps {
  restaurants: Restaurant[];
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

export default function MobileHeader({ restaurants, onSearchSelect }: MobileHeaderProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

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

  const hasInput = searchQuery.trim().length > 0;

  // 点击外部关闭下拉框（包括点击地图区域）
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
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

  const handleClear = () => {
    setSearchQuery('');
    setShowDropdown(false);
    inputRef.current?.blur();
  };

  return (
    <>
      {/* 移动端头部 */}
      <header ref={headerRef} className="h-[75px] shrink-0 bg-[#FBF9F7] border-b border-[rgba(226,221,213,0.5)] flex items-center justify-between px-[10px] py-[8px] z-[100] relative">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <img
            src="/icon4.png"
            alt="小羊logo"
            className="w-[82px] h-[62px] object-contain"
          />
        </div>

        {/* 搜索框 - 可输入 */}
        <div className="flex-1 ml-3 relative" ref={searchContainerRef}>
          <div className="flex items-center h-[40px] px-4 bg-[#F5F3F0] rounded-full transition-shadow focus-within:ring-2 focus-within:ring-[rgba(214,177,86,0.3)]">
            <Search className="w-4 h-4 text-[#9a958d] shrink-0" />
            <input
              ref={inputRef}
              type="text"
              placeholder="搜索餐厅名称或菜系..."
              value={searchQuery}
              onChange={handleInputChange}
              onFocus={() => setShowDropdown(true)}
              className="flex-1 ml-2 bg-transparent text-[16px] md:text-[13px] text-[#3d3a36] placeholder:text-[#9a958d] focus:outline-none"
            />
            {(searchQuery || showDropdown) && (
              <button
                onClick={handleClear}
                className="ml-1 p-0.5 rounded-full hover:bg-[#e8e4df] transition-colors"
              >
                <X className="w-3.5 h-3.5 text-[#9a958d]" />
              </button>
            )}
          </div>

          {/* 搜索结果下拉面板 */}
          <AnimatePresence>
            {showDropdown && (
              <motion.div
                ref={dropdownRef}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="absolute top-full left-0 right-0 mt-2 bg-[rgba(255,255,253,0.98)] rounded-[16px] border border-[rgba(232,230,227,0.68)] shadow-[0_8px_24px_-6px_rgba(120,98,60,0.12)] backdrop-blur-sm overflow-hidden z-[200]"
              >
                <div className="max-h-[60vh] overflow-y-auto">
                  {!hasInput ? (
                    // 默认显示菜系筛选
                    <div className="p-3">
                      <div className="text-[12px] font-medium text-[#9a958d] mb-2">按菜系筛选</div>
                      <div className="flex flex-wrap gap-2">
                        {cuisines.map((cuisine) => (
                          <motion.button
                            key={cuisine}
                            onClick={() => handleCuisineClick(cuisine)}
                            whileTap={{ scale: 0.94 }}
                            className="rounded-full bg-[#f5f0e8] px-2.5 py-1.5 text-[12px] text-[#5a544d] transition-colors hover:bg-[#ebe5db] active:bg-[#e5e0d3]"
                          >
                            {cuisine}
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  ) : searchResults.length > 0 ? (
                    // 搜索结果
                    <div className="py-1">
                      {searchResults.map((restaurant) => (
                        <motion.button
                          key={restaurant.id}
                          onClick={() => handleResultClick(restaurant.id)}
                          whileTap={{ scale: 0.98, backgroundColor: 'rgba(247,243,236,0.9)' }}
                          className="w-full px-4 py-2.5 text-left hover:bg-[rgba(247,243,236,0.6)] transition-colors"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="truncate text-[14px] font-semibold text-[#3d3a36]">
                              {restaurant.name}
                            </span>
                            <div className={`shrink-0 inline-flex items-center translate-y-[1.5px] gap-0.5 ${getRatingColor(restaurant.rating)}`}>
                              <Star className="w-3 h-3 fill-current -translate-y-[1px]" />
                              <span className="text-[12px] font-semibold leading-none">{RATING_LABEL_MAP[restaurant.rating]}</span>
                            </div>
                          </div>
                          <div className="text-[12px] text-[#9a958d] mt-0.5">
                            {restaurant.cuisine} · {restaurant.district}
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  ) : (
                    // 无结果
                    <div className="flex flex-col items-center justify-center py-8 text-[#9a958d]">
                      <div className="w-10 h-10 rounded-full bg-[#f5f0e8] flex items-center justify-center mb-2">
                        <Search className="w-4 h-4 text-[#c9c4bc]" />
                      </div>
                      <div className="text-[13px] font-medium">未找到相关餐厅</div>
                      <div className="text-[11px] mt-0.5 opacity-70">换个关键词试试</div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>
    </>
  );
}
