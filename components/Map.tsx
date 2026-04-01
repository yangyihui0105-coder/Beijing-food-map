'use client';

import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Restaurant } from '@/types/restaurant';
import L from 'leaflet';
import StarIcon from './icons/StarIcon';

// 北京天安门坐标
const BEIJING_CENTER: [number, number] = [39.9042, 116.4074];

interface MapProps {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect?: (id: string) => void;
}

// 普通 marker 图标
function createDotIcon(isSelected: boolean) {
  return L.divIcon({
    className: 'custom-dot-marker',
    html: `<div class="dot-inner${isSelected ? ' selected' : ''}"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

// 地图控制器：选中后飞到对应餐厅
function MapController({
  selectedId,
  restaurants,
}: {
  selectedId: string | null;
  restaurants: Restaurant[];
}) {
  const map = useMap();

  useEffect(() => {
    if (!selectedId) return;

    const restaurant = restaurants.find((r) => r.id === selectedId);
    if (restaurant) {
      map.flyTo([restaurant.latitude, restaurant.longitude], 15, {
        duration: 0.8,
      });
    }
  }, [selectedId, restaurants, map]);

  return null;
}

// 点击地图空白处时清除 hover
function MapInteractionLayer({
  clearHover,
}: {
  clearHover: () => void;
}) {
  useMapEvents({
    mousemove: () => {},
    click: () => {
      clearHover();
    },
  });

  return null;
}

// 左下角固定信息卡片
function FloatingInfoCard({
  restaurant,
}: {
  restaurant: Restaurant;
}) {
  return (
    <div className="floating-info-card">
      <div className="floating-info-card__row">
        <h3 className="floating-info-card__title">
          {restaurant.name}
        </h3>

        <span className="floating-info-card__rating">
          <StarIcon className="inline-block h-[1em] w-[1em] -mt-0.5 align-middle" /> {restaurant.rating}
        </span>
      </div>

      <div className="floating-info-card__meta">
        {restaurant.cuisine} · {restaurant.district}
      </div>
    </div>
  );
}

// 单个 marker
function MapMarker({
  restaurant,
  isSelected,
  hasLockedSelection,
  onHover,
  onHoverEnd,
  onSelect,
}: {
  restaurant: Restaurant;
  isSelected: boolean;
  hasLockedSelection: boolean;
  onHover: (id: string) => void;
  onHoverEnd: () => void;
  onSelect?: (id: string) => void;
}) {
  const icon = useMemo(() => createDotIcon(isSelected), [isSelected]);

  const eventHandlers = {
    mouseover: () => {
      if (!hasLockedSelection) {
        onHover(restaurant.id);
      }
    },
    mouseout: () => {
      if (!hasLockedSelection) {
        onHoverEnd();
      }
    },
    click: () => {
      onSelect?.(restaurant.id);
    },
  };

  return (
    <Marker
      position={[restaurant.latitude, restaurant.longitude]}
      icon={icon}
      eventHandlers={eventHandlers}
    />
  );
}

function MapContent({
  restaurants,
  selectedId,
  onSelect,
  hoveredId,
  setHoveredId,
}: {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect?: (id: string) => void;
  hoveredId: string | null;
  setHoveredId: (id: string | null) => void;
}) {
  const activeId = selectedId ?? hoveredId;
  const activeRestaurant =
    restaurants.find((r) => r.id === activeId) ?? null;

  return (
    <>
     <TileLayer
        url="https://webrd02.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=7&x={x}&y={y}&z={z}"
      />

      <MapController selectedId={selectedId} restaurants={restaurants} />
      <MapInteractionLayer clearHover={() => setHoveredId(null)} />

      {restaurants.map((restaurant) => (
        <MapMarker
          key={restaurant.id}
          restaurant={restaurant}
          isSelected={selectedId === restaurant.id}
          hasLockedSelection={!!selectedId}
          onHover={setHoveredId}
          onHoverEnd={() => setHoveredId(null)}
          onSelect={onSelect}
        />
      ))}

      {activeRestaurant && (
        <div className="map-floating-card-container">
          <FloatingInfoCard
            restaurant={activeRestaurant}
          />
        </div>
      )}
    </>
  );
}

export default function Map({ restaurants, selectedId, onSelect }: MapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={BEIJING_CENTER}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
      >
        <MapContent
          restaurants={restaurants}
          selectedId={selectedId}
          onSelect={onSelect}
          hoveredId={hoveredId}
          setHoveredId={setHoveredId}
        />
      </MapContainer>
    </div>
  );
}