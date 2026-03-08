'use client';

import { useState } from 'react';
import { Restaurant } from '@/types/restaurant';

interface AddRestaurantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (restaurant: Omit<Restaurant, 'id'>) => void;
}

const DISTRICTS = ['东城区', '西城区', '朝阳区', '海淀区', '丰台区', '石景山区', '通州区', '昌平区', '大兴区', '顺义区'];
const CUISINES = ['中餐', '日料', '韩餐', '西餐', '东南亚菜', '火锅', '烧烤', '咖啡', '甜品', '其他'];

export default function AddRestaurantDrawer({ isOpen, onClose, onAdd }: AddRestaurantDrawerProps) {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    latitude: '',
    longitude: '',
    district: '海淀区',
    cuisine: '中餐',
    rating: '',
    visited: true,
  });
  const [ratingError, setRatingError] = useState(false);

  const handleRatingChange = (value: string) => {
    setFormData({ ...formData, rating: value });
    const num = parseFloat(value);
    setRatingError(value !== '' && (isNaN(num) || num < 0 || num > 5));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rating = parseFloat(formData.rating);
    if (isNaN(rating) || rating < 0 || rating > 5) {
      setRatingError(true);
      return;
    }
    onAdd({
      name: formData.name,
      address: formData.address,
      latitude: parseFloat(formData.latitude),
      longitude: parseFloat(formData.longitude),
      district: formData.district,
      cuisine: formData.cuisine,
      rating,
      visited: formData.visited,
    });
    setFormData({
      name: '',
      address: '',
      latitude: '',
      longitude: '',
      district: '海淀区',
      cuisine: '中餐',
      rating: '',
      visited: true,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* 遮罩层 - 最高层级 */}
      <div
        className="fixed inset-0 bg-black/20 z-[9998]"
        onClick={onClose}
      />
      {/* Drawer - 最高层级，确保在地图之上 */}
      <div className="fixed right-0 top-0 h-screen w-96 bg-[#faf9f7] shadow-xl z-[9999] flex flex-col">
        {/* Header */}
        <div className="h-14 border-b border-[#e8e6e3] flex items-center justify-between px-6 bg-[#f5f0e8] flex-shrink-0">
          <h2 className="font-medium text-[#4a4744]">添加餐厅</h2>
          <button
            onClick={onClose}
            className="text-[#a8a5a0] hover:text-[#4a4744] text-xl w-8 h-8 flex items-center justify-center"
          >
            ×
          </button>
        </div>
        {/* Body - flex-1 占据剩余空间 */}
        <div className="flex-1 overflow-hidden">
          <form
            onSubmit={handleSubmit}
            className="h-full overflow-y-auto p-6 space-y-4"
          >
            {/* 名称 */}
            <div>
              <label className="block text-sm text-[#6b6864] mb-1.5">餐厅名称 *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#e8e6e3] rounded-xl text-sm text-[#4a4744] focus:outline-none focus:border-[#d4cfc7]"
                placeholder="如：海底捞火锅"
              />
            </div>

            {/* 地址 */}
            <div>
              <label className="block text-sm text-[#6b6864] mb-1.5">详细地址 *</label>
              <input
                type="text"
                required
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#e8e6e3] rounded-xl text-sm text-[#4a4744] focus:outline-none focus:border-[#d4cfc7]"
                placeholder="如：中关村大街1号"
              />
            </div>

            {/* 经纬度 */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-[#6b6864] mb-1.5">纬度 *</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#e8e6e3] rounded-xl text-sm text-[#4a4744] focus:outline-none focus:border-[#d4cfc7]"
                  placeholder="如：39.98"
                />
              </div>
              <div>
                <label className="block text-sm text-[#6b6864] mb-1.5">经度 *</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#e8e6e3] rounded-xl text-sm text-[#4a4744] focus:outline-none focus:border-[#d4cfc7]"
                  placeholder="如：116.31"
                />
              </div>
            </div>

            {/* 区 */}
            <div>
              <label className="block text-sm text-[#6b6864] mb-1.5">所在区域 *</label>
              <select
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#e8e6e3] rounded-xl text-sm text-[#4a4744] focus:outline-none focus:border-[#d4cfc7]"
              >
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* 菜系 */}
            <div>
              <label className="block text-sm text-[#6b6864] mb-1.5">菜系类型 *</label>
              <select
                value={formData.cuisine}
                onChange={(e) => setFormData({ ...formData, cuisine: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-[#e8e6e3] rounded-xl text-sm text-[#4a4744] focus:outline-none focus:border-[#d4cfc7]"
              >
                {CUISINES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* 评分 */}
            <div>
              <label className="block text-sm text-[#6b6864] mb-1.5">评分 *</label>
              <input
                type="number"
                min="0"
                max="5"
                step="0.1"
                required
                value={formData.rating}
                onChange={(e) => handleRatingChange(e.target.value)}
                className={`w-full px-3 py-2 bg-white border rounded-xl text-sm text-[#4a4744] focus:outline-none focus:border-[#d4cfc7] ${
                  ratingError ? 'border-red-400' : 'border-[#e8e6e3]'
                }`}
                placeholder="0-5，如 4.5"
              />
              {ratingError && (
                <p className="text-xs text-red-500 mt-1">评分必须在 0-5 之间</p>
              )}
            </div>

            {/* 打卡状态 */}
            <div className="flex items-center justify-between py-2">
              <label className="text-sm text-[#6b6864]">已打卡</label>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, visited: !formData.visited })}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  formData.visited ? 'bg-[#d4cfc7]' : 'bg-[#e8e6e3]'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
                    formData.visited ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* 提交按钮 */}
            <div className="pt-4 pb-2">
              <button
                type="submit"
                className="w-full py-2.5 bg-[#e8e2d9] hover:bg-[#ddd5c9] text-[#5c564d] font-medium rounded-xl transition-colors"
              >
                保存
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
