'use client';

import { useState, useCallback, useEffect } from 'react';
import { Restaurant } from '@/types/restaurant';
import { MapPin, Star, X, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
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
    {/* 主容器：组外统一16px */}
    <div className="flex flex-col gap-3">
      {/* 上部信息组：标题行+信息行，组内间距单独控制 */}
      <DetailHeaderContent restaurant={restaurant} />

      {/* 备注区：和上部信息组之间16px */}
      <DetailScrollContent
        restaurant={restaurant}
        previewOpen={previewOpen}
        previewIndex={previewIndex}
        openPreview={openPreview}
        closePreview={closePreview}
        prevPhoto={prevPhoto}
        nextPhoto={nextPhoto}
      />
    </div>
  </>
);
}

// 抽离的头部内容组件（固定区域）
function DetailHeaderContent({ restaurant }: { restaurant: Restaurant }) {
  return (
    <div className="flex flex-col ml-1 ">
      {/* 标题行：店名 + 评级标签 */}
      <div className="flex items-center justify-between gap-3 ">
        <h2 className="text-[16px] font-semibold text-[#2F2C28] truncate leading-tight">
          {restaurant.name}
        </h2>

        <div
          className={`shrink-0 inline-flex items-center mr-0.5 gap-0.5 ${getRatingColor(
            restaurant.rating
          )}`}
        >
          <Star className="w-[12px] h-[12px] fill-current" />
          <span className="text-[13px] font-semibold ml-0.5">
            {getRatingLabel(restaurant.rating)}
          </span>
        </div>
      </div>

      {/* 信息行：和标题行之间的距离自己调 */}
      <div className="flex items-center gap-1 mt-1.5">
        <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-[#D9AF41] px-[11px] text-[12px] font-medium text-[#FFFFFF]">
          {restaurant.cuisine}
        </span>

        <MapPin className="h-[13.5px] w-[13.5px] shrink-0 text-[#9A9894]" />
        <span className="truncate text-[13.5px] leading-[1.2] text-[#9A9894]">
          {restaurant.address}
        </span>
      </div>
    </div>
  );
}

// 抽离的可滚动内容组件
interface DetailScrollContentProps {
  restaurant: Restaurant;
  previewOpen: boolean;
  previewIndex: number;
  openPreview: (index: number) => void;
  closePreview: () => void;
  prevPhoto: () => void;
  nextPhoto: () => void;
}

// 生成移动端大众点评搜索链接（基于餐厅名称）
function getMobileDianpingSearchUrl(restaurantName: string): string {
  // 移动端大众点评搜索URL格式
  // m.dianping.com/search/keyword/2/0_餐厅名
  return `https://m.dianping.com/search/keyword/2/0_${encodeURIComponent(restaurantName)}`;
}

function DetailScrollContent({
  restaurant,
  previewOpen,
  previewIndex,
  openPreview,
  closePreview,
  prevPhoto,
  nextPhoto,
}: DetailScrollContentProps) {
  // 基于餐厅名称生成移动端大众点评搜索链接
  const mobileDianpingUrl = getMobileDianpingSearchUrl(restaurant.name);

  return (
    <div className="flex flex-col gap-4 ">
      {/* 备注区：和上部信息组之间16px */}
      <p className="px-[4px] text-[14px] leading-[1.72] text-[#7F7B76] whitespace-pre-line">
        {restaurant.note}
      </p>

      {/* 图片区：和正文之间16px，固定两列布局 */}
      {restaurant.photos && restaurant.photos.length > 0 && (
        <div className="grid grid-cols-2 gap-3 px-[5px]">
          {restaurant.photos.slice(0, 3).map((photo, index) => (
            <motion.button
              key={index}
              whileTap={{ scale: 0.95 }}
              onClick={() => openPreview(index)}
              className="relative aspect-[4/3] rounded-md overflow-hidden"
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

      {/* 移动端大众点评入口 - 基于餐厅名称搜索，所有餐厅都显示 */}
      <div className="px-[5px] -mt-3 pb-6 ">
        <a
          href={mobileDianpingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center underline gap-1.5 text-[12px] text-[#C59F3D] hover:text-[#D9AF41] transition-colors"
        >
          <span>去大众点评查看</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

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
  );
}

// 导出供 BottomSheet 使用的组件
export function RestaurantDetailCardHeader({ restaurant }: { restaurant: Restaurant }) {
  return <DetailHeaderContent restaurant={restaurant} />;
}

export function RestaurantDetailCardContent({ restaurant }: { restaurant: Restaurant }) {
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

  return (
    <DetailScrollContent
      restaurant={restaurant}
      previewOpen={previewOpen}
      previewIndex={previewIndex}
      openPreview={openPreview}
      closePreview={closePreview}
      prevPhoto={prevPhoto}
      nextPhoto={nextPhoto}
    />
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
  const [isMobile, setIsMobile] = useState(true);

  useEffect(() => {
    setMounted(true);
    const checkMobile = () => {
      setIsMobile(window.matchMedia('(pointer: coarse)').matches);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 移动端滑动切换处理
  const handleDragEnd = useCallback((_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!isMobile || photos.length <= 1) return;

    const { offset, velocity } = info;
    const threshold = 50; // 滑动阈值(px)
    const velocityThreshold = 300; // 速度阈值

    // 水平滑动超过阈值或速度足够快时切换
    if (Math.abs(offset.x) > threshold || Math.abs(velocity.x) > velocityThreshold) {
      if (offset.x > 0 || velocity.x > velocityThreshold) {
        // 右滑 -> 上一张
        onPrev();
      } else {
        // 左滑 -> 下一张
        onNext();
      }
    }
  }, [isMobile, photos.length, onPrev, onNext]);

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

      {/* 左右切换按钮（桌面端多张图时显示） */}
      {photos.length > 1 && !isMobile && (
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
          drag={isMobile && photos.length > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={handleDragEnd}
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
