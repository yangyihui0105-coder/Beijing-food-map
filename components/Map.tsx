'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Restaurant } from '@/types/restaurant';
import L from 'leaflet';

// 修复 Leaflet 默认图标
// 使用 CDN 图片路径避免 Next.js 图片导入问题
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = defaultIcon;

// 北京天安门坐标
const BEIJING_CENTER: [number, number] = [39.9042, 116.4074];

interface MapProps {
  restaurants: Restaurant[];
  selectedId: string | null;
}

// 地图控制器组件，用于响应选中变化移动地图
function MapController({ selectedId, restaurants }: { selectedId: string | null; restaurants: Restaurant[] }) {
  const map = useMap();

  useEffect(() => {
    if (selectedId) {
      const restaurant = restaurants.find(r => r.id === selectedId);
      if (restaurant) {
        map.flyTo([restaurant.latitude, restaurant.longitude], 15, {
          duration: 1,
        });
      }
    }
  }, [selectedId, restaurants, map]);

  return null;
}

export default function Map({ restaurants, selectedId }: MapProps) {
  return (
    <MapContainer
      center={BEIJING_CENTER}
      zoom={12}
      style={{ height: '100%', width: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapController selectedId={selectedId} restaurants={restaurants} />
      {restaurants.map((restaurant) => (
        <Marker
          key={restaurant.id}
          position={[restaurant.latitude, restaurant.longitude]}
        >
          <Popup>
            <div className="min-w-[140px] leading-none">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-medium text-[#4a4744] leading-tight">{restaurant.name}</h3>
                <span className="text-amber-500 text-sm shrink-0">★ {restaurant.rating}</span>
              </div>
              <p className="text-xs text-[#a8a5a0] leading-tight">{restaurant.district} · {restaurant.cuisine}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
