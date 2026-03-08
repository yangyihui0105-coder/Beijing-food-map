import { useState, useEffect } from 'react';
import { Restaurant } from '@/types/restaurant';
import { mockRestaurants } from '@/data/mockRestaurants';

const STORAGE_KEY = 'beijing-restaurants';

export function useRestaurants() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // 初始加载：从 localStorage 读取，没有则使用 mockRestaurants
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setRestaurants(parsed);
        } else {
          setRestaurants(mockRestaurants);
        }
      } catch {
        setRestaurants(mockRestaurants);
      }
    } else {
      setRestaurants(mockRestaurants);
    }
    setIsLoaded(true);
  }, []);

  // 每次修改时同步写入 localStorage
  useEffect(() => {
    if (!isLoaded || typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(restaurants));
  }, [restaurants, isLoaded]);

  const addRestaurant = (newRestaurant: Omit<Restaurant, 'id'>) => {
    const restaurant: Restaurant = {
      ...newRestaurant,
      id: Date.now().toString(),
    };
    setRestaurants((prev) => [...prev, restaurant]);
  };

  const updateRestaurant = (id: string, updates: Partial<Restaurant>) => {
    setRestaurants((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...updates } : r))
    );
  };

  const deleteRestaurant = (id: string) => {
    setRestaurants((prev) => prev.filter((r) => r.id !== id));
  };

  return {
    restaurants,
    isLoaded,
    addRestaurant,
    updateRestaurant,
    deleteRestaurant,
  };
}
