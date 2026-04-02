'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Restaurant } from '@/types/restaurant';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, X, ChevronLeft, ChevronRight } from "lucide-react";
import { createPortal } from 'react-dom';

interface SidebarProps {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  selectedRating: number | null;
  onRatingChange: (rating: number | null) => void;
}

// 评分分级配置
const RATING_LEVELS = [
  { text: '全部', score: null, value: null },
  { text: '夯', score: '5.0', value: 5.0 },
  { text: '顶级', score: '4.5', value: 4.5 },
  { text: '人上人', score: '4.0', value: 4.0 },
  { text: 'NPC', score: '3.5', value: 3.5 },
  { text: '拉完了', score: '3.0', value: 3.0 },
] as const;


export default function Sidebar({
  restaurants,
  selectedId,
  onSelect,
  selectedRating,
  onRatingChange
}: SidebarProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const listContainerRef = useRef<HTMLDivElement>(null);

  // 图片预览状态
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewPhotos, setPreviewPhotos] = useState<string[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [previewRestaurantName, setPreviewRestaurantName] = useState('');

  // 主列表筛选：只受评分筛选影响
  const filteredRestaurants = useMemo(() => {
    let result = restaurants;

    // 如果选了具体评分，再按评分筛选
    if (selectedRating !== null) {
      result = result.filter(r => r.rating === selectedRating);
    }

    return result;
  }, [restaurants, selectedRating]);

  // 当 selectedId 变化时，滚动到对应卡片
  useEffect(() => {
    if (!selectedId || !listContainerRef.current) return;

    // 使用 requestAnimationFrame 确保在浏览器重绘后执行
    // 此时 DOM 肯定已经更新完成
    const rafId = requestAnimationFrame(() => {
      const cardElement = cardRefs.current.get(selectedId);
      if (!cardElement || !listContainerRef.current) return;

      const container = listContainerRef.current;
      const containerRect = container.getBoundingClientRect();
      const cardRect = cardElement.getBoundingClientRect();

      // 计算目标位置：卡片顶部相对于容器的偏移 + 容器当前滚动位置 - 上边距(16px)
      const targetScrollTop =
        cardRect.top - containerRect.top + container.scrollTop - 16;

      container.scrollTo({
        top: Math.max(0, targetScrollTop),
        behavior: 'smooth',
      });
    });

    return () => cancelAnimationFrame(rafId);
  }, [selectedId]);

  // 当 selectedId 变化时，展开对应餐厅的备注（点击marker时联动）
  useEffect(() => {
    if (selectedId) {
      setExpandedId(selectedId);
    } else {
      setExpandedId(null);
    }
  }, [selectedId]);

  const toggleNote = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (expandedId !== id) {
      onSelect(id);
    }
    setExpandedId(expandedId === id ? null : id);
  };

  const handleRatingClick = (rating: number | null) => {
    onRatingChange(rating);
  };

  // 打开图片预览
  const openPreview = useCallback((photos: string[], index: number, restaurantName: string) => {
    setPreviewPhotos(photos);
    setPreviewIndex(index);
    setPreviewRestaurantName(restaurantName);
    setPreviewOpen(true);
  }, []);

  // 关闭预览
  const closePreview = useCallback(() => {
    setPreviewOpen(false);
  }, []);

  // 切换到上一张
  const prevPhoto = useCallback(() => {
    setPreviewIndex((prev) => (prev > 0 ? prev - 1 : previewPhotos.length - 1));
  }, [previewPhotos.length]);

  // 切换到下一张
  const nextPhoto = useCallback(() => {
    setPreviewIndex((prev) => (prev < previewPhotos.length - 1 ? prev + 1 : 0));
  }, [previewPhotos.length]);

  // 键盘事件监听（Esc关闭，左右箭头切换）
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

  return (
    <aside className="w-[50%]  min-h-0 bg-[#FBF9F7] border-r border-[#e8e6e3] flex flex-col shrink-0">
      {/* 评分筛选标签 */}
      <div className="px-4.5 py-3 border-b border-[#e8e6e3]">
        <div className="flex flex-wrap gap-2.5">
          {RATING_LEVELS.map((level) => (
            <motion.button
              key={level.text}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleRatingClick(level.value)}
              className={`h-8 rounded-full px-2.5 text-[11px] font-medium transition-all duration-200 ${
                selectedRating === level.value
                  ? 'bg-[rgb(214,177,86)] text-[#fffaf1] border border-transparent shadow-[0_1px_6px_rgba(214,177,86,0.10)]'
                  : 'bg-[rgba(245,240,232,0.88)] text-[#564F43] border border-transparent hover:bg-[rgba(241,235,226,0.96)]'
              }`}
            >
              <span>{level.text}</span>
              {level.score && (
                <span
                  className={`ml-1.5 font-medium ${
                    selectedRating === level.value ? 'opacity-80' : 'opacity-60'
                  }`}
                >
                  {level.score}
                </span>
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* 餐厅列表（使用筛选后的数据） */}
      <div
        ref={listContainerRef}
        className="flex-1 min-h-0 overflow-y-auto p-3 space-y-1 custom-scrollbar"
      >
        {filteredRestaurants.length === 0 ? (
          <div className="text-center text-[#a8a5a0] text-sm py-8">
            暂无符合条件的餐厅
          </div>
        ) : (
          filteredRestaurants.map((restaurant) => (
            <motion.div
              key={restaurant.id}
              ref={(el) => {
                if (el) {
                  cardRefs.current.set(restaurant.id, el);
                }
              }}
              onClick={() => onSelect(restaurant.id)}
              whileHover={{ y: -1 }}
              className={`group cursor-pointer rounded-2xl border px-5 py-4 transition-all duration-200 ${
                selectedId === restaurant.id
                  ? 'bg-[#F7F0E4] border-[rgba(214,177,86,0.20)] shadow-[0_4px_20px_-4px_rgba(120,98,60,0.10)]'
                  : 'bg-[rgba(255,252,247,0.55)] border-transparent shadow-none hover:bg-[rgba(245,240,232,0.45)] hover:border-[rgba(232,230,227,0.7)] hover:shadow-[0_2px_12px_-2px_rgba(120,98,60,0.08)]'
              }`}
            >
             <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-[#4a4744] transition-colors duration-200 group-hover:text-[#c29b4e]">
                  {restaurant.name}
                </h3>
                  <div className="mt-1.25 flex items-center gap-1 min-w-0">
                    <span className="text-[12px] text-[#a8a5a0] truncate leading-none">
                      {restaurant.cuisine} · {restaurant.address}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(
                          `https://www.dianping.com/search/keyword/2/0_${encodeURIComponent(restaurant.name)}`,
                          "_blank",
                          "noopener,noreferrer"
                        );
                      }}
                      className="shrink-0 inline-flex items-center justify-center opacity-70 transition-transform transition-opacity duration-150 hover:scale-110 hover:opacity-100"
                      title="打开大众点评"
                    >
                      <span className="text-[0.8em] truncate">🔗</span>
                    </button>
                  </div>
                </div>
                  <div className={`shrink-0 inline-flex items-center gap-1 pt-[2.5px] ${getRatingColor(restaurant.rating)}`}>
                    <Star className={`w-[12px] h-[12px] fill-current shrink-0 translate-y-[1px] ${getRatingColor(restaurant.rating)}`} />
                    <div className="inline-flex items-baseline gap-1">
                      <span className="text-[13px] font-semibold leading-none tracking-[-0.01em] pt-[2.5px]">
                        {restaurant.rating}
                      </span>
                      <span className="text-[12px] font-medium leading-none tracking-[-0.01em] opacity-80">
                        {getRatingLabel(restaurant.rating)}
                      </span>
                    </div>
                  </div>
              </div>

              {/* 展开备注/照片按钮 */}
              {(restaurant.note || restaurant.photos?.length) && (
                <div className="mt-2.5">
                  <button
                    onClick={(e) => toggleNote(e, restaurant.id)}
                    className="text-[10px] text-[#a8a5a0] hover:text-[#8b8680] flex items-center gap-1 transition-colors"
                  >
                    {expandedId === restaurant.id ? '收起' : '展开'}
                    <span className={`transition-transform duration-200 ${expandedId === restaurant.id ? 'rotate-180' : ''}`}>
                      ▼
                    </span>
                  </button>
                </div>
              )}

              {/* 备注和照片内容 */}
              {(restaurant.note || restaurant.photos?.length) && (
                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    expandedId === restaurant.id ? 'max-h-[620px] opacity-100 mt-2' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="rounded-xl bg-[#F7F0E4] p-2 max-h-50 overflow-y-auto custom-scrollbar">
                    {/* 备注文字 */}
                    {restaurant.note && (
                      <div className="whitespace-pre-line text-[12px] leading-relaxed text-[#6b6864]">
                        {restaurant.note}
                      </div>
                    )}
                    {/* 照片条 */}
                    {restaurant.photos && restaurant.photos.length > 0 && (
                      <div className={`flex gap-2 overflow-x-auto ${restaurant.note ? 'mt-3' : ''}`}>
                        {restaurant.photos.map((photo, index) => (
                          <button
                            key={index}
                            onClick={(e) => {
                              e.stopPropagation();
                              openPreview(restaurant.photos!, index, restaurant.name);
                            }}
                            className="relative w-[100px] h-[75px] rounded-md overflow-hidden flex-shrink-0 hover:opacity-90 transition-opacity"
                          >
                            <img
                              src={photo}
                              alt={`${restaurant.name} ${index + 1}`}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          ))
        )}
      </div>

      {/* 图片预览层 */}
      <AnimatePresence>
        {previewOpen && (
          <ImagePreview
            photos={previewPhotos}
            currentIndex={previewIndex}
            restaurantName={previewRestaurantName}
            onClose={closePreview}
            onPrev={prevPhoto}
            onNext={nextPhoto}
          />
        )}
      </AnimatePresence>
    </aside>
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
      <div className="absolute inset-0 bg-[rgba(45,42,38,0.88)] backdrop-blur-sm" />

      {/* 关闭按钮 */}
      <button
        onClick={onClose}
        className="absolute top-5 right-5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[rgba(255,255,255,0.12)] text-white/80 transition-colors hover:bg-[rgba(255,255,255,0.2)] hover:text-white"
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
            className="absolute left-5 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[rgba(255,255,255,0.12)] text-white/80 transition-colors hover:bg-[rgba(255,255,255,0.2)] hover:text-white"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            className="absolute right-5 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[rgba(255,255,255,0.12)] text-white/80 transition-colors hover:bg-[rgba(255,255,255,0.2)] hover:text-white"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      {/* 图片容器 */}
      <div
        className="relative z-10 max-h-[65vh] max-w-[70vw]"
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
          className="max-h-[65vh] max-w-[70vw] rounded-xl object-contain shadow-[0_20px_60px_-15px_rgba(0,0,0,0.4)]"
        />
      </div>
    </motion.div>,
    document.body
  );
}
