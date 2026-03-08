'use client';

import { useState } from "react";
import dynamic from "next/dynamic";
import TopBar from "@/components/TopBar";
import Sidebar from "@/components/Sidebar";
import AddRestaurantDrawer from "@/components/AddRestaurantDrawer";
import { useRestaurants } from "@/hooks/useRestaurants";

// 动态导入地图组件，禁用 SSR
const Map = dynamic(() => import("@/components/Map"), {
  ssr: false,
});

export default function Home() {
  const { restaurants, isLoaded, addRestaurant } = useRestaurants();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // 等待数据加载完成
  if (!isLoaded) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#f5f3f0]">
        <p className="text-[#a8a5a0]">加载中...</p>
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex flex-col bg-[#f5f3f0]">
      <TopBar onAddClick={() => setIsDrawerOpen(true)} />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          restaurants={restaurants}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
        <main className="flex-1 relative">
          <Map
            restaurants={restaurants}
            selectedId={selectedId}
          />
        </main>
      </div>
      <AddRestaurantDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onAdd={addRestaurant}
      />
    </div>
  );
}
