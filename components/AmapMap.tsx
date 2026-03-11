'use client';

import { useEffect, useRef, useState } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';
import { Restaurant } from '@/types/restaurant';

// 北京天安门坐标（GCJ-02）
const BEIJING_CENTER: [number, number] = [116.4074, 39.9042];

interface AmapMapProps {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect?: (id: string) => void;
}

// WGS-84 转 GCJ-02（火星坐标系）
function wgs84ToGcj02(lng: number, lat: number): [number, number] {
  const pi = 3.1415926535897932384626;
  const a = 6378245.0;
  const ee = 0.00669342162296594323;

  let dlat = transformLat(lng - 105.0, lat - 35.0);
  let dlng = transformLng(lng - 105.0, lat - 35.0);
  const radlat = lat / 180.0 * pi;
  let magic = Math.sin(radlat);
  magic = 1 - ee * magic * magic;
  const sqrtmagic = Math.sqrt(magic);
  dlat = (dlat * 180.0) / ((a * (1 - ee)) / (magic * sqrtmagic) * pi);
  dlng = (dlng * 180.0) / (a / sqrtmagic * Math.cos(radlat) * pi);
  const mglat = lat + dlat;
  const mglng = lng + dlng;
  return [mglng, mglat];
}

function transformLat(lng: number, lat: number): number {
  let ret = -100.0 + 2.0 * lng + 3.0 * lat + 0.2 * lat * lat + 0.1 * lng * lat + 0.2 * Math.sqrt(Math.abs(lng));
  ret += (20.0 * Math.sin(6.0 * lng * 3.1415926535897932384626) + 20.0 * Math.sin(2.0 * lng * 3.1415926535897932384626)) * 2.0 / 3.0;
  ret += (20.0 * Math.sin(lat * 3.1415926535897932384626) + 40.0 * Math.sin(lat / 3.0 * 3.1415926535897932384626)) * 2.0 / 3.0;
  ret += (160.0 * Math.sin(lat / 12.0 * 3.1415926535897932384626) + 320 * Math.sin(lat * 3.1415926535897932384626 / 30.0)) * 2.0 / 3.0;
  return ret;
}

function transformLng(lng: number, lat: number): number {
  let ret = 300.0 + lng + 2.0 * lat + 0.1 * lng * lng + 0.1 * lng * lat + 0.1 * Math.sqrt(Math.abs(lng));
  ret += (20.0 * Math.sin(6.0 * lng * 3.1415926535897932384626) + 20.0 * Math.sin(2.0 * lng * 3.1415926535897932384626)) * 2.0 / 3.0;
  ret += (20.0 * Math.sin(lng * 3.1415926535897932384626) + 40.0 * Math.sin(lng / 3.0 * 3.1415926535897932384626)) * 2.0 / 3.0;
  ret += (150.0 * Math.sin(lng / 12.0 * 3.1415926535897932384626) + 300.0 * Math.sin(lng / 30.0 * 3.1415926535897932384626)) * 2.0 / 3.0;
  return ret;
}

// 左下角固定信息卡片 - 只显示两行
function FloatingInfoCard({ restaurant }: { restaurant: Restaurant }) {
  return (
    <div className="amap-floating-card">
      <div className="amap-floating-card__row">
        <h3 className="amap-floating-card__title">{restaurant.name}</h3>
        <span className="amap-floating-card__rating">★ {restaurant.rating}</span>
      </div>
      <div className="amap-floating-card__meta">
        {restaurant.cuisine} · {restaurant.district}
      </div>
    </div>
  );
}

export default function AmapMap({ restaurants, selectedId, onSelect }: AmapMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const aMapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  const activeId = selectedId ?? hoveredId;
  const activeRestaurant = restaurants.find((r) => r.id === activeId) ?? null;

  // 初始化地图
  useEffect(() => {
    if (!mapContainerRef.current) return;

    let isMounted = true;

    const initMap = async () => {
      try {
        const AMap = await AMapLoader.load({
          key: process.env.NEXT_PUBLIC_AMAP_KEY || '',
          version: '2.0',
          plugins: [],
        });

        if (!isMounted) return;

        aMapRef.current = AMap;

        const map = new AMap.Map(mapContainerRef.current, {
          zoom: 12,
          center: BEIJING_CENTER,
          viewMode: '2D',
          mapStyle: 'amap://styles/macaron',
        });

        mapInstanceRef.current = map;
        setIsMapReady(true);
      } catch (error) {
        console.error('高德地图加载失败:', error);
      }
    };

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.destroy();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // 创建/更新 markers
  useEffect(() => {
    if (!isMapReady || !mapInstanceRef.current || !aMapRef.current) return;

    const AMap = aMapRef.current;
    const map = mapInstanceRef.current;

    // 清空现有 markers
    markersRef.current.forEach((marker) => {
      marker.setMap(null);
    });
    markersRef.current = [];

    // 创建新 markers
    restaurants.forEach((restaurant) => {
      const isSelected = selectedId === restaurant.id;

      // 坐标转换：WGS-84 -> GCJ-02
      const gcjLng = restaurant.longitude;
      const gcjLat = restaurant.latitude;

      // 使用 CircleMarker 实现圆点效果
      const marker = new AMap.CircleMarker({
        center: [gcjLng, gcjLat],
        radius: isSelected ? 7.5 : 5,
        fillColor: isSelected ? '#d97706' : '#f59e0b',
        fillOpacity: isSelected ? 1 : 0.92,
        strokeColor: '#ffffff',
        strokeWeight: isSelected ? 3 : 2,
        strokeOpacity: 1,
        cursor: 'pointer',
        extData: { id: restaurant.id },
      });

      // 点击事件
      marker.on('click', () => {
        onSelect?.(restaurant.id);
      });

      // hover 事件
      marker.on('mouseover', () => {
        if (!selectedId) {
          setHoveredId(restaurant.id);
        }
        if (!isSelected) {
          marker.setOptions({
            radius: 6.5,
            fillOpacity: 1,
          });
        }
      });

      marker.on('mouseout', () => {
        if (!selectedId) {
          setHoveredId(null);
        }
        if (!isSelected) {
          marker.setOptions({
            radius: 5,
            fillOpacity: 0.92,
          });
        }
      });

      marker.setMap(map);
      markersRef.current.push(marker);
    });
  }, [restaurants, isMapReady, onSelect, selectedId]);

  // 选中状态变化：飞过去 + 更新 marker 样式
  useEffect(() => {
    if (!isMapReady || !mapInstanceRef.current) return;

    const map = mapInstanceRef.current;

    // 更新所有 marker 样式
    markersRef.current.forEach((marker) => {
      const extData = marker.getExtData();
      const isSelected = selectedId === extData?.id;

      marker.setOptions({
        radius: isSelected ? 6.5 : 5,
        fillColor: isSelected ? '#ff9419' : '#f59e0b',
        fillOpacity: isSelected ? 1 : 0.92,
        strokeColor: '#ffffff',
        strokeWeight: 2,
        strokeOpacity: 1,
      });
    });

    // 飞到选中的餐厅
    if (selectedId) {
      const restaurant = restaurants.find((r) => r.id === selectedId);
      if (restaurant) {
        const gcjLng = restaurant.longitude;
        const gcjLat = restaurant.latitude;
        map.setZoomAndCenter(15, [gcjLng, gcjLat], true, 800);
      }
    }
  }, [selectedId, restaurants, isMapReady]);

  return (
    <div className="relative h-full w-full">
      <div ref={mapContainerRef} className="h-full w-full" />
      {activeRestaurant && (
        <div className="amap-card-container">
          <FloatingInfoCard restaurant={activeRestaurant} />
        </div>
      )}
    </div>
  );
}
