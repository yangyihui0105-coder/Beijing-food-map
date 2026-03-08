'use client';

interface TopBarProps {
  visitedCount: number;
}

export default function TopBar({ visitedCount }: TopBarProps) {
  return (
    <header className="h-14 bg-[#faf9f7] border-b border-[#e8e6e3] flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-3">
        <span className="text-xl">🍽️</span>
        <h1 className="text-lg font-medium text-[#4a4744]"><span className="italic font-light mr-1">Eva's</span>北京餐厅地图</h1>
      </div>
      <div className="text-sm text-[#6b6864]">
        今天已吃 <span className="font-medium text-[#4a4744]">{visitedCount}</span> 家餐厅 ❤️
      </div>
    </header>
  );
}
