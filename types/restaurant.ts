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
}
