'use client';

interface TopBarProps {
  onAddClick: () => void;
}

export default function TopBar({ onAddClick }: TopBarProps) {
  return (
    <header className="h-14 bg-[#faf9f7] border-b border-[#e8e6e3] flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-3">
        <span className="text-xl">🍽️</span>
        <h1 className="text-lg font-medium text-[#4a4744]"><span className="italic font-light mr-1">Eva's</span>北京餐厅地图</h1>
      </div>
      <button
        onClick={onAddClick}
        className="px-4 py-1.5 bg-[#e8e2d9] hover:bg-[#ddd5c9] text-[#5c564d] text-sm rounded-full transition-colors"
      >
        添加餐厅
      </button>
    </header>
  );
}
