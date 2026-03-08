'use client';

import { useEffect, useRef, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Restaurant } from '@/types/restaurant';
import L from 'leaflet';

// 共享的圆点 marker 图标实例
const dotIcon = L.divIcon({
  className: 'custom-dot-marker',
  html: '<div class="dot-inner"></div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -8],
});

// 北京天安门坐标
const BEIJING_CENTER: [number, number] = [39.9042, 116.4074];

interface MapProps {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect?: (id: string) => void;
}

// 地图控制器组件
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

// 紧凑卡片组件 - Apple Maps 风格
function CompactCard({ restaurant }: { restaurant: Restaurant }) {
  return (
    <div className="compact-card">
      <div className="card-row">
        <span className="restaurant-name">{restaurant.name}</span>
        <span className="rating">⭐ {restaurant.rating}</span>
      </div>
      <div className="card-row secondary">
        {restaurant.cuisine} · {restaurant.address}
      </div>
    </div>
  );
}

// 统一交互 Marker
function MapMarker({
  restaurant,
  isSelected,
  onSelect,
}: {
  restaurant: Restaurant;
  isSelected: boolean;
  onSelect?: (id: string) => void;
}) {
  const markerRef = useRef<L.Marker | null>(null);
  const isOpenRef = useRef(false);

  const eventHandlers = {
    mouseover: () => {
      markerRef.current?.openPopup();
      isOpenRef.current = true;
    },
    mouseout: () => {
      if (!isSelected) {
        markerRef.current?.closePopup();
        isOpenRef.current = false;
      }
    },
    click: () => {
      onSelect?.(restaurant.id);
      markerRef.current?.openPopup();
      isOpenRef.current = true;
    },
  };

  // 当选中状态变化时，保持选中项的 popup 打开
  useEffect(() => {
    if (isSelected && markerRef.current) {
      markerRef.current.openPopup();
    } else if (!isSelected && markerRef.current && isOpenRef.current) {
      markerRef.current.closePopup();
    }
  }, [isSelected]);

  return (
    <Marker
      ref={markerRef}
      position={[restaurant.latitude, restaurant.longitude]}
      icon={dotIcon}
      eventHandlers={eventHandlers}
    >
      <Popup
        closeButton={false}
        className="compact-popup"
        offset={[0, 0]}
        autoPan={false}
      >
        <CompactCard restaurant={restaurant} />
      </Popup>
    </Marker>
  );
}

export default function Map({ restaurants, selectedId, onSelect }: MapProps) {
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
        <MapMarker
          key={restaurant.id}
          restaurant={restaurant}
          isSelected={selectedId === restaurant.id}
          onSelect={onSelect}
        />
      ))}
    </MapContainer>
  );
}
