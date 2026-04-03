'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Restaurant } from '@/types/restaurant';
import { Search, X, Utensils, Star } from 'lucide-react';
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
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const cuisines = useMemo(() => {
    const cuisineSet = new Set(restaurants.map((r) => r.cuisine));
    return Array.from(cuisineSet).sort();
  }, [restaurants]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    return restaurants.filter(
      (r) =>
        r.name.toLowerCase().includes(query) ||
        r.cuisine.toLowerCase().includes(query)
    );
  }, [searchQuery, restaurants]);

  // 打开搜索时聚焦输入框
  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isSearchOpen]);

  const handleResultClick = (id: string) => {
    onSearchSelect(id);
    setSearchQuery('');
    setIsSearchOpen(false);
  };

  const handleCuisineClick = (cuisine: string) => {
    setSearchQuery(cuisine);
  };

  return (
    <>
      {/* 移动端头部 */}
      <header className="h-[48px] shrink-0 bg-[#FBF9F7]/95 backdrop-blur-md border-b border-[rgba(226,221,213,0.5)] flex items-center justify-between px-3.5 z-50 relative">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <img
              src="/icon4.png"
              alt="小羊logo"
              className="h-7 w-auto object-contain"
            />
            <div className="absolute -inset-1 bg-[#D6B156]/10 rounded-full blur-md -z-10" />
          </div>
          <span className="text-[13px] font-medium text-[#3d3a36] tracking-tight">
            北京美食地图
          </span>
        </div>

        {/* 搜索按钮 */}
        <motion.button
          onClick={() => setIsSearchOpen(true)}
          whileTap={{ scale: 0.92 }}
          className="flex items-center justify-center w-8 h-8 rounded-full bg-[#F4F1ED] text-[#8b8680] hover:bg-[#ebe7e0] hover:text-[#6b6864] transition-colors"
        >
          <Search className="w-4 h-4" />
        </motion.button>
      </header>

      {/* 全屏搜索模态框 */}
      <AnimatePresence>
        {isSearchOpen && (
          <>
            {createPortal(
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                className="fixed inset-0 z-[99999] bg-[#FBF9F7] flex flex-col"
              >
                {/* 搜索头部 */}
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-[rgba(226,221,213,0.5)] bg-[#FBF9F7]/95 backdrop-blur-md">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a8a5a0]" />
                    <input
                      ref={inputRef}
                      type="text"
                      placeholder="搜索餐厅名称或菜系..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full h-9 pl-10 pr-3 rounded-full bg-[#F4F1ED] text-[13px] text-[#3d3a36] placeholder:text-[#b8b2a8] focus:outline-none focus:ring-2 focus:ring-[rgba(214,177,86,0.2)] transition-shadow"
                    />
                  </div>
                  <motion.button
                    onClick={() => {
                      setIsSearchOpen(false);
                      setSearchQuery('');
                    }}
                    whileTap={{ scale: 0.95 }}
                    className="px-2 py-1 text-[13px] font-medium text-[#6b6864] hover:text-[#3d3a36] transition-colors"
                  >
                    取消
                  </motion.button>
                </div>

                {/* 搜索内容 */}
                <div className="flex-1 overflow-y-auto">
                  {!searchQuery.trim() ? (
                    // 默认显示菜系筛选
                    <div className="p-4">
                      <div className="text-[12px] font-medium text-[#9a958d] mb-3">按菜系筛选</div>
                      <div className="flex flex-wrap gap-2">
                        {cuisines.map((cuisine) => (
                          <motion.button
                            key={cuisine}
                            onClick={() => handleCuisineClick(cuisine)}
                            whileTap={{ scale: 0.94 }}
                            className="rounded-full bg-[#f5f0e8] px-3.5 py-1.5 text-[12px] text-[#5a544d] transition-colors hover:bg-[#ebe5db] active:bg-[#e5e0d3]"
                          >
                            {cuisine}
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  ) : searchResults.length > 0 ? (
                    // 搜索结果
                    <div className="py-2 px-1">
                      {searchResults.map((restaurant) => (
                        <motion.button
                          key={restaurant.id}
                          onClick={() => handleResultClick(restaurant.id)}
                          whileTap={{ scale: 0.98, backgroundColor: 'rgba(247,243,236,0.9)' }}
                          className="w-full mx-2 px-3 py-3 text-left flex items-center gap-3 rounded-xl hover:bg-[rgba(247,243,236,0.6)] transition-colors"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f5f0e8] ring-1 ring-[rgba(0,0,0,0.03)]">
                            <Utensils className="h-4 w-4 text-[#d3ab5f]" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate text-[13px] font-semibold text-[#3d3a36]">
                                {restaurant.name}
                              </span>
                              <div className={`shrink-0 inline-flex items-center gap-0.5 ${getRatingColor(restaurant.rating)}`}>
                                <Star className="w-3 h-3 fill-current" />
                                <span className="text-[11px] font-semibold">{restaurant.rating}</span>
                              </div>
                            </div>
                            <div className="text-[11px] text-[#9a958d] mt-0.5">
                              {restaurant.cuisine} · {restaurant.district}
                            </div>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  ) : (
                    // 无结果
                    <div className="flex flex-col items-center justify-center py-16 text-[#9a958d]">
                      <div className="w-12 h-12 rounded-full bg-[#f5f0e8] flex items-center justify-center mb-3">
                        <Search className="w-5 h-5 text-[#c9c4bc]" />
                      </div>
                      <div className="text-[14px] font-medium">未找到相关餐厅</div>
                      <div className="text-[12px] mt-1 opacity-70">换个关键词试试</div>
                    </div>
                  )}
                </div>

                {/* 底部统计 */}
                {searchQuery.trim() && searchResults.length > 0 && (
                  <div className="px-4 py-3 border-t border-[rgba(232,230,227,0.6)] bg-[rgba(247,243,236,0.5)]">
                    <p className="text-[12px] text-[#9a958d]">
                      找到 <span className="font-semibold text-[#3d3a36]">{searchResults.length}</span> 家餐厅
                    </p>
                  </div>
                )}
              </motion.div>,
              document.body
            )}
          </>
        )}
      </AnimatePresence>
    </>
  );
}
