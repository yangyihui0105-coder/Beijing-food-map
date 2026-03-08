import { Restaurant } from "@/types/restaurant";

export const mockRestaurants: Restaurant[] = [
  {
    id: "1",
    name: "鸟鹏烧鸟居酒屋(中关村店)",
    address: "海淀区中关村南三街6号中科资源大厦B1",
    latitude: 39.9836,
    longitude: 116.3165,
    district: "海淀区",
    cuisine: "日料",
    rating: 5.0,
    visited: true
  },
  {
    id: "2",
    name: "Cenchi Coffee(卫星厂店)",
    address: "海淀区知春路63号卫星制造厂科技园",
    latitude: 39.9829,
    longitude: 116.3231,
    district: "海淀区",
    cuisine: "咖啡",
    rating: 5.0,
    visited: true
  },
  {
    id: "3",
    name: "海盗说椰子鸡(大融城店)",
    address: "海淀区大融城购物中心",
    latitude: 39.9795,
    longitude: 116.3079,
    district: "海淀区",
    cuisine: "火锅",
    rating: 4.6,
    visited: true
  },
  {
    id: "4",
    name: "新荣记(金融街店)",
    address: "西城区金融街购物中心",
    latitude: 39.9138,
    longitude: 116.3631,
    district: "西城区",
    cuisine: "中餐",
    rating: 4.6,
    visited: false
  }
];