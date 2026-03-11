'use client';

import { useState } from "react";
import dynamic from "next/dynamic";
import TopBar from "@/components/TopBar";
import Sidebar from "@/components/Sidebar";
import { restaurants } from "@/data/restaurants";

// 动态导入地图组件，禁用 SSR
const AmapMap = dynamic(() => import("@/components/AmapMap"), {
  ssr: false,
});

export default function Home() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const visitedCount = restaurants.filter(r => r.visited).length;

  return (
    <div className="h-screen w-full flex flex-col bg-[#f5f3f0]">
      <TopBar visitedCount={visitedCount} />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          restaurants={restaurants}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
        <main className="flex-1 relative">
          <AmapMap
            restaurants={restaurants}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </main>
      </div>
    </div>
  );
}
