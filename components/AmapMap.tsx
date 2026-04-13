'use client';

import { useEffect, useRef, useState } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';
import { Restaurant } from '@/types/restaurant';
import { Star } from "lucide-react";
import { motion } from 'framer-motion';

// 北京天安门坐标（GCJ-02）
const BEIJING_CENTER: [number, number] = [116.4074, 39.9042];

// 移动端 marker 半径随 zoom 动态变化
function getMobileMarkerRadiusByZoom(zoom: number, isActive: boolean): number {
  if (zoom <= 10) {
    return isActive ? 5.5 : 4.5;
  } else if (zoom <= 12) {
    return isActive ? 6.5 : 5.5;
  } else if (zoom <= 14) {
    return isActive ? 7.5 : 6;
  } else {
    return isActive ? 8.5 : 7;
  }
}
function getInitialMobileCenter(map: any, AMap: any) {
  const tiananmen = new AMap.LngLat(BEIJING_CENTER[0], BEIJING_CENTER[1]);
  const size = map.getSize();

  const width = size.getWidth();
  const height = size.getHeight();

  // 可见区域中心大约在整屏高度的 28% 位置
  const targetX = width * 0.54;
  const targetY = height * 0.28;

  // 天安门当前在容器里的像素位置
  const tiananmenPixel = map.lngLatToContainer(tiananmen);

  // 计算：为了让天安门出现在 targetX / targetY，
  // 地图中心点应该对应哪个容器像素
  const dx = tiananmenPixel.getX() - targetX;
  const dy = tiananmenPixel.getY() - targetY;

  const centerPixel = new AMap.Pixel(width / 2 + dx, height / 2 + dy);

  return map.containerToLngLat(centerPixel);
}

interface AmapMapProps {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect?: (id: string) => void;
  isMobile?: boolean;
  sheetHeight?: 'mid' | 'expanded';
}

const getRatingColor = (rating: number) => {
  if (rating === 5.0) return 'text-[#f7ab2f]';
  if (rating === 4.5) return 'text-[#c79c4a]';
  if (rating === 4.0) return 'text-[#e4bb55]';
  if (rating === 3.5) return 'text-[#a8a5a0]';
  return 'text-[#a8a5a0]';
};

const getRatingLabel = (rating: number) => {
  if (rating === 5.0) return '夯';
  if (rating === 4.5) return '顶级';
  if (rating === 4.0) return '人上人';
  if (rating === 3.5) return 'NPC';
  return '拉完了';
};

// 左下角固定信息卡片 - 只显示两行
function FloatingInfoCard({ restaurant }: { restaurant: Restaurant }) {
  return (
    <motion.div
      className="amap-floating-card"
      whileHover={{ y: -1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      <div className="amap-floating-card__row">
        <h3 className="amap-floating-card__title">{restaurant.name}</h3>
        <div className={`amap-floating-card__rating inline-flex items-center gap-1 ${getRatingColor(restaurant.rating)}`}>
          <Star className="w-[13px] h-[13px] fill-current shrink-0 translate-y-[-0.5px]" />
          <div className="inline-flex items-baseline gap-1">
            <span className="text-[13px] font-semibold leading-none tracking-[-0.01em]">
              {restaurant.rating}
            </span>
            <span className="text-[12px] font-medium leading-none tracking-[-0.01em]">
              {getRatingLabel(restaurant.rating)}
            </span>
          </div>
        </div>
      </div>
      <div className="amap-floating-card__meta">
        {restaurant.cuisine} · {restaurant.district}
      </div>
    </motion.div>
  );
}

// Bottom Sheet高度配置（与BottomSheet.tsx保持一致）
const SHEET_HEIGHT_CONFIG = {
  mid: 0.60,
  expanded: 0.8,
} as const;

// easeOutQuad缓动函数
function easeOutQuad(t: number): number {
  return t * (2 - t);
}

// 移动端自定义地图中心动画
function animateMapCenter(
  map: any,
  AMap: any,
  targetCenter: [number, number],
  duration: number
) {
  const startCenter = map.getCenter();
  const startLng = startCenter.getLng();
  const startLat = startCenter.getLat();
  const targetLng = targetCenter[0];
  const targetLat = targetCenter[1];

  const startTime = performance.now();

  function step(currentTime: number) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = easeOutQuad(progress);

    const currentLng = startLng + (targetLng - startLng) * easedProgress;
    const currentLat = startLat + (targetLat - startLat) * easedProgress;

    map.setCenter([currentLng, currentLat]);

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

export default function AmapMap({ restaurants, selectedId, onSelect, isMobile = false, sheetHeight = 'mid' }: AmapMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const aMapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);
  const prevRestaurantsRef = useRef<Restaurant[]>([]);
  // 使用 ref 保存最新的 onSelect，确保 marker 点击时调用的是最新函数
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const activeId = hoveredId ?? selectedId;
  const activeRestaurant = restaurants.find((r) => r.id === activeId) ?? null;

  // 用于追踪上一次处理的selectedId，避免重复触发地图移动
  const lastProcessedSelectedIdRef = useRef<string | null>(null);
  // 使用ref保存最新的sheetHeight，避免effect因sheetHeight变化而重新执行
  const sheetHeightRef = useRef(sheetHeight);
  sheetHeightRef.current = sheetHeight;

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
          zoom: 11,
          center: BEIJING_CENTER,
          viewMode: '2D',
          // 移动端：关闭高德默认动画，使用自定义动画控制
          ...(isMobile && {
            animateEnable: false,
            jogEnable: false,
          }),
        });

        mapInstanceRef.current = map;

        map.on('complete', () => {
          if (!isMounted) return;

          // 只在移动端初始未选中状态下，静态修正首屏中心
          if (isMobile && selectedId === null) {
            const initialCenter = getInitialMobileCenter(map, AMap);
            map.setCenter(initialCenter, false);
          }

          setIsMapReady(true);
        });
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

  // 创建 markers（只在地图ready和餐厅数据变化时执行）
  useEffect(() => {
    if (!isMapReady || !mapInstanceRef.current || !aMapRef.current) return;

    // 检查餐厅数据是否真的变化（比较id列表）
    const prevIds = prevRestaurantsRef.current.map(r => r.id).join(',');
    const currentIds = restaurants.map(r => r.id).join(',');
    if (prevIds === currentIds && markersRef.current.length > 0) {
      return; // 数据没变，不重新创建
    }

    const AMap = aMapRef.current;
    const map = mapInstanceRef.current;

    // 清空现有 markers
    markersRef.current.forEach((marker) => {
      marker.setMap(null);
    });
    markersRef.current = [];

    // 创建新 markers
    restaurants.forEach((restaurant) => {
      const gcjLng = restaurant.longitude;
      const gcjLat = restaurant.latitude;

      // 使用 CircleMarker 实现圆点效果
      // 移动端：根据当前 zoom 动态计算半径；桌面端：固定 4.5
      const currentZoom = map.getZoom();
      const initialRadius = isMobile
        ? getMobileMarkerRadiusByZoom(currentZoom, false)
        : 4.5;
      const marker = new AMap.CircleMarker({
        center: [gcjLng, gcjLat],
        radius: initialRadius,
        fillColor: '#f59e0b',
        fillOpacity: 0.9,
        strokeColor: '#ffffff',
        strokeWeight: 1.5,
        strokeOpacity: 1,
        cursor: 'pointer',
        extData: { id: restaurant.id },
      });

      // 点击事件 - 通过 ref 调用最新的 onSelect
      marker.on('click', () => {
        onSelectRef.current?.(restaurant.id);
      });

      // hover 事件
      marker.on('mouseover', () => {
        setHoveredId(restaurant.id);
        const isSelected = selectedId === restaurant.id;
        if (!isSelected) {
          // 移动端：根据 zoom 动态计算 active 半径；桌面端：固定 6
          const hoverRadius = isMobile
            ? getMobileMarkerRadiusByZoom(map.getZoom(), true)
            : 6;
          marker.setOptions({
            radius: hoverRadius,
            fillOpacity: 1,
            strokeColor: '#ffffff',
          strokeWeight: 1.5,
          strokeOpacity: 1,
          });
        }
      });

      marker.on('mouseout', () => {
        setHoveredId(null);
        const isSelected = selectedId === restaurant.id;
        if (!isSelected) {
          // 移动端：根据 zoom 动态计算默认半径；桌面端：固定 4.5
          const defaultRadius = isMobile
            ? getMobileMarkerRadiusByZoom(map.getZoom(), false)
            : 4.5;
          marker.setOptions({
            radius: defaultRadius,
            fillOpacity: 0.9,
          });
        }
      });

      marker.setMap(map);
      markersRef.current.push(marker);
    });

    // 保存当前餐厅数据引用
    prevRestaurantsRef.current = restaurants;

    // 立即应用一次选中样式
    const initialSelectedId = selectedId;
    if (initialSelectedId) {
      const currentZoom = map.getZoom();
      markersRef.current.forEach((marker) => {
        const extData = marker.getExtData();
        const isSelected = initialSelectedId === extData?.id;
        // 移动端：根据 zoom 动态计算半径；桌面端：固定值
        const radius = isMobile
          ? getMobileMarkerRadiusByZoom(currentZoom, isSelected)
          : isSelected ? 6 : 4.5;
        marker.setOptions({
          radius,
          fillColor: isSelected ? '#ea580c' : '#f59e0b',
          fillOpacity: isSelected ? 1 : 0.9,
          strokeColor: '#ffffff',
          strokeWeight: isSelected ? 2 : 1.5,
          strokeOpacity: 1,
        });
      });
    }
  }, [isMapReady, restaurants]);

  // 移动端：监听 zoom 变化，动态更新所有 marker 半径
  useEffect(() => {
    if (!isMapReady || !mapInstanceRef.current || !isMobile) return;

    const map = mapInstanceRef.current;

    const handleZoomChange = () => {
      const zoom = map.getZoom();
      markersRef.current.forEach((marker) => {
        const extData = marker.getExtData();
        const isSelected = selectedId === extData?.id;
        const isHovered = hoveredId === extData?.id;
        const isActive = isSelected || isHovered;
        const radius = getMobileMarkerRadiusByZoom(zoom, isActive);

        marker.setOptions({
          radius,
        });
      });
    };

    map.on('zoomchange', handleZoomChange);

    return () => {
      map.off('zoomchange', handleZoomChange);
    };
  }, [isMapReady, isMobile, selectedId, hoveredId]);

  // 更新 marker 选中样式（只在 selectedId 变化时执行，不重建 markers）
  useEffect(() => {
    if (!isMapReady || markersRef.current.length === 0) return;

    const map = mapInstanceRef.current;
    const currentZoom = map?.getZoom() ?? 11;

    // 更新所有 marker 样式
    markersRef.current.forEach((marker) => {
      const extData = marker.getExtData();
      const isSelected = selectedId === extData?.id;

      // 移动端：根据 zoom 动态计算半径；桌面端：固定值
      const radius = isMobile
        ? getMobileMarkerRadiusByZoom(currentZoom, isSelected)
        : isSelected ? 6 : 4.5;

      marker.setOptions({
        radius,
        fillColor: isSelected ? '#eb6720' : '#f59e0b',
        fillOpacity: isSelected ? 1 : 0.9,
        strokeColor: '#ffffff',
        strokeWeight: isSelected ? 2 : 1.5,
        strokeOpacity: 1,
      });

    });

    // 飞到选中的餐厅
    if (selectedId) {
      // 避免重复处理同一个selectedId
      if (selectedId === lastProcessedSelectedIdRef.current) return;
      lastProcessedSelectedIdRef.current = selectedId;
    } else {
      // 清空时重置ref，允许下次再次选中同一餐厅
      lastProcessedSelectedIdRef.current = null;
    }

    if (selectedId) {

      const map = mapInstanceRef.current;
      const restaurant = restaurants.find((r) => r.id === selectedId);
      if (restaurant && map) {
        const gcjLng = restaurant.longitude;
        const gcjLat = restaurant.latitude;

        if (isMobile) {
          // 移动端：使用地图像素坐标稳定计算，只改center不改zoom，使用自定义短动画
          const AMap = aMapRef.current;
          const containerHeight = map.getContainer().offsetHeight;
          const sheetHeightPercent = SHEET_HEIGHT_CONFIG[sheetHeightRef.current];

          // 计算目标位置：让marker出现在Bottom Sheet上方可视区域的舒适位置
          const visibleMapHeight = containerHeight * (1 - sheetHeightPercent);
          const targetYFromTop = visibleMapHeight * 0.6;

          const markerTargetPixelY = targetYFromTop;
          const centerPixelY = containerHeight * 0.5;
          const pixelOffset = centerPixelY - markerTargetPixelY;

          const markerLngLat = new AMap.LngLat(gcjLng, gcjLat);
          const markerPixel = map.lngLatToPixel(markerLngLat);

          const newCenterPixel = new AMap.Pixel(
            markerPixel.getX(),
            markerPixel.getY() + pixelOffset
          );

          const newCenter = map.pixelToLngLat(newCenterPixel);
          const targetCenter: [number, number] = [newCenter.getLng(), newCenter.getLat()];

          // 计算当前中心与目标中心的距离（像素）
          const currentCenter = map.getCenter();
          const currentPixel = map.lngLatToPixel(currentCenter);
          const distance = Math.sqrt(
            Math.pow(currentPixel.getX() - newCenterPixel.getX(), 2) +
            Math.pow(currentPixel.getY() - newCenterPixel.getY(), 2)
          );

          // 距离很小直接到位，否则使用自定义短动画
          if (distance < 50) {
            map.setCenter(targetCenter);
          } else {
            // 根据距离轻微调整时长，但限制在120-180ms
            const duration = Math.min(Math.max(distance * 2, 120), 180);
            animateMapCenter(map, AMap, targetCenter, duration);
          }
        } else {
          // 桌面端：直接居中
          map.setZoomAndCenter(14, [gcjLng, gcjLat], true, 800);
        }
      }
    }
  }, [selectedId, isMapReady, isMobile]);

  return (
    <div className="relative h-full w-full">
      <div ref={mapContainerRef} className="h-full w-full" />
      {/* 桌面端显示浮动卡片，移动端由 BottomSheet 显示详情 */}
      {activeRestaurant && !isMobile && (
        <div className="amap-card-container">
          <FloatingInfoCard restaurant={activeRestaurant} />
        </div>
      )}
    </div>
  );
}
