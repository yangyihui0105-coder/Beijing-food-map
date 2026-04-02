export interface Restaurant {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  district: string;
  cuisine: string;
  rating: number;
  visited: boolean;
  note?: string;
  dianpingUrl?: string;
  photos?: string[]; // 本地图片路径，如 ["/photos/1-1.jpg", "/photos/1-2.jpg"]
}
