'use client';

import { Restaurant } from '@/types/restaurant';

interface SidebarProps {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export default function Sidebar({ restaurants, selectedId, onSelect }: SidebarProps) {
  return (
    <aside className="w-80 bg-[#faf9f7] border-r border-[#e8e6e3] flex flex-col shrink-0">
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
                    {restaurant.district} · {restaurant.cuisine}
                  </p>
                </div>
                <span className="text-amber-500 text-sm">★ {restaurant.rating}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
