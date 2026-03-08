'use client';

import dynamic from "next/dynamic";

// 动态导入地图组件，禁用 SSR
const Map = dynamic(() => import("@/components/Map"), {
  ssr: false,
});

export default function Home() {
  return (
    <div className="h-screen w-full">
      <Map />
    </div>
  );
}
