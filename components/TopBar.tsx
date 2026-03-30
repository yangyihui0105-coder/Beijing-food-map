'use client';

interface TopBarProps {
  visitedCount: number;
}

export default function TopBar({ visitedCount }: TopBarProps) {
  return (
    <header className="h-10 bg-[#6f4735] border-b border-[#e8e6e3] flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-2.5">
        <span className="text-lg opacity-90">🍽️</span>
        <h1 className="text-base font-medium text-white">
          <span className="italic font-light mr-1">Eva's</span>北京餐厅地图
        </h1>
      </div>
      <div className="text-xs text-white/85">
        已吃<span className="font-medium text-white mx-0.5">{visitedCount}</span>家餐厅❤️
      </div>
    </header>
  );
}