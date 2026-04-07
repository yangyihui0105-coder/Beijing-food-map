'use client';

import { useState, useCallback, useEffect } from 'react';
import { Restaurant } from '@/types/restaurant';
import { MapPin, Star, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';

interface RestaurantDetailCardProps {
  restaurant: Restaurant;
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

export function RestaurantDetailCard({ restaurant }: RestaurantDetailCardProps) {
  // 图片预览状态
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);

  const openPreview = useCallback((index: number) => {
    setPreviewIndex(index);
    setPreviewOpen(true);
  }, []);

  const closePreview = useCallback(() => {
    setPreviewOpen(false);
  }, []);

  const prevPhoto = useCallback(() => {
    if (restaurant.photos) {
      setPreviewIndex((prev) => (prev > 0 ? prev - 1 : restaurant.photos!.length - 1));
    }
  }, [restaurant.photos]);

  const nextPhoto = useCallback(() => {
    if (restaurant.photos) {
      setPreviewIndex((prev) => (prev < restaurant.photos!.length - 1 ? prev + 1 : 0));
    }
  }, [restaurant.photos]);

  // 键盘事件监听
  useEffect(() => {
    if (!previewOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closePreview();
      } else if (e.key === 'ArrowLeft') {
        prevPhoto();
      } else if (e.key === 'ArrowRight') {
        nextPhoto();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewOpen, closePreview, prevPhoto, nextPhoto]);

  return (
    <>
      {/* 主容器：统一 gap 16px */}
      <div className="flex flex-col">
        {/* 标题行：店名 + 评级标签 */}
        <div className="flex items-center justify-between gap-3 mt-1 ml-1 ">
          <h2 className="text-[16px] font-semibold text-[#2F2C28] truncate leading-tight">
            {restaurant.name}
          </h2>

          <div
            className={`shrink-0 inline-flex items-center mr-0.5 gap-0.5 ${getRatingColor(
              restaurant.rating
            )}`}
          >
            <Star className="w-[12px] h-[12px] fill-current" />
            <span className="text-[12px] font-semibold ml-0.5">
              {getRatingLabel(restaurant.rating)}
            </span>
          </div>
        </div>

        {/* 信息行：菜系pill + location pin + 地址 */}
        <div className="flex items-center gap-1 mt-1.5">
          {/* 菜系pill */}
          <span className="h-6 px-3 rounded-full ml-0.5 bg-[#F3EFE6] text-[#7A746B] text-xs font-medium flex items-center shrink-0">
            {restaurant.cuisine}
          </span>
          {/* 地址 */}
          <MapPin className="w-3 h-3 text-[#8C8B89] shrink-0" />
          <span className="text-[13px] text-[#8C8B89] truncate">
            {restaurant.address}
          </span>
        </div>

        {/* 备注区：无背景卡片，纯文本 */}
        {restaurant.note && (
          <p className="text-[15px] px-0.5  mt-2 leading-[1.5] text-[#888888] whitespace-pre-line">
            {restaurant.note}
          </p>
        )}

        {/* 图片区：最多3张，4:3比例，圆角12 */}
        {restaurant.photos && restaurant.photos.length > 0 && (
          <div className="flex gap-3">
            {restaurant.photos.slice(0, 3).map((photo, index) => (
              <motion.button
                key={index}
                whileTap={{ scale: 0.95 }}
                onClick={() => openPreview(index)}
                className="relative flex-1 aspect-[4/3] rounded-xl overflow-hidden"
              >
                <img
                  src={photo}
                  alt={`${restaurant.name} ${index + 1}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </motion.button>
            ))}
          </div>
        )}

        {/* 图片预览层 */}
        <AnimatePresence>
          {previewOpen && restaurant.photos && (
            <ImagePreview
              photos={restaurant.photos}
              currentIndex={previewIndex}
              restaurantName={restaurant.name}
              onClose={closePreview}
              onPrev={prevPhoto}
              onNext={nextPhoto}
            />
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

// 图片预览组件
interface ImagePreviewProps {
  photos: string[];
  currentIndex: number;
  restaurantName: string;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

function ImagePreview({ photos, currentIndex, restaurantName, onClose, onPrev, onNext }: ImagePreviewProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[99999] flex items-center justify-center"
      onClick={onClose}
    >
      {/* 半透明背景 */}
      <div className="absolute inset-0 bg-[rgba(45,42,38,0.92)] backdrop-blur-sm" />

      {/* 关闭按钮 */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[rgba(255,255,255,0.12)] text-white/80 transition-colors hover:bg-[rgba(255,255,255,0.2)] hover:text-white"
      >
        <X className="h-5 w-5" />
      </button>

      {/* 左右切换按钮（只有多张图时显示） */}
      {photos.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPrev();
            }}
            className="absolute left-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[rgba(255,255,255,0.12)] text-white/80 transition-colors hover:bg-[rgba(255,255,255,0.2)] hover:text-white"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            className="absolute right-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[rgba(255,255,255,0.12)] text-white/80 transition-colors hover:bg-[rgba(255,255,255,0.2)] hover:text-white"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      {/* 图片容器 */}
      <div
        className="relative z-10 max-h-[70vh] max-w-[90vw]"
        onClick={(e) => e.stopPropagation()}
      >
        <motion.img
          key={currentIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          src={photos[currentIndex]}
          alt={`${restaurantName} ${currentIndex + 1}`}
          className="max-h-[70vh] max-w-[90vw] rounded-xl object-contain shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)]"
        />
      </div>

      {/* 指示器 */}
      {photos.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex gap-2">
          {photos.map((_, index) => (
            <button
              key={index}
              onClick={(e) => {
                e.stopPropagation();
              }}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === currentIndex ? 'bg-white' : 'bg-white/40'
              }`}
            />
          ))}
        </div>
      )}
    </motion.div>,
    document.body
  );
}
