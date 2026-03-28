import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const AMAP_KEY = process.env.AMAP_WEB_SERVICE_KEY;

if (!AMAP_KEY) {
  throw new Error("缺少环境变量AMAP_WEB_SERVICE_KEY");
}

type AmapPoi = {
  id?: string;
  name?: string;
  address?: string;
  location?: string; // "116.xxx,39.xxx"
  pname?: string;
  cityname?: string;
  adname?: string;
};

async function searchPoi(keyword: string, region = "北京") {
  const url = new URL("https://restapi.amap.com/v5/place/text");
  url.searchParams.set("key", AMAP_KEY);
  url.searchParams.set("keywords", keyword);
  url.searchParams.set("region", region);
  url.searchParams.set("city_limit", "true");
  url.searchParams.set("page_size", "5");
  url.searchParams.set("page_num", "1");
  url.searchParams.set("show_fields", "business");

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`请求失败：${res.status} ${res.statusText}`);
  }

  const data = await res.json();

  if (data.status !== "1") {
    throw new Error(`高德返回失败：${data.info || "未知错误"}`);
  }

  return (data.pois || []) as AmapPoi[];
}

function formatFullAddress(poi: AmapPoi) {
  const cityPart =
    poi.cityname && poi.cityname !== poi.pname ? poi.cityname : "";
  return [poi.pname, cityPart, poi.adname, poi.address].filter(Boolean).join("");
}

function printPois(pois: AmapPoi[]) {
  if (pois.length === 0) {
    console.log("没有搜到结果。你可以换一个更完整的名字，或者加上分店名。");
    return;
  }

  console.log("\n搜索结果：\n");

  pois.forEach((poi, index) => {
    const location = poi.location || "无坐标";
    const fullAddress = formatFullAddress(poi);

    console.log(
      `${index + 1}. ${poi.name}\n` +
      `   地址：${fullAddress || "无"}\n` +
      `   坐标：${location}\n`
    );
  });
}

function escapeForTs(str: string) {
  return str
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\n/g, "\\n");
}

function buildRestaurantSnippet(poi: AmapPoi) {
  const [longitudeStr, latitudeStr] = (poi.location || "").split(",");
  const longitude = Number(longitudeStr);
  const latitude = Number(latitudeStr);

  if (Number.isNaN(longitude) || Number.isNaN(latitude)) {
    throw new Error("选中的结果没有有效坐标。");
  }

  const name = poi.name || "";
  const district = poi.adname || "";
  const address = [poi.adname, poi.address].filter(Boolean).join("");

  return `{
  id: "",
  name: "${escapeForTs(name)}",
  address: "${escapeForTs(address)}",
  latitude: ${latitude},
  longitude: ${longitude},
  district: "${escapeForTs(district)}",
  cuisine: "",
  rating: 0,
  visited: true,
  note: ""
},`;
}

async function handleOneSearch(rl: readline.Interface) {
  const keyword = (await rl.question("\n请输入餐厅名字（直接回车结束）：")).trim();

  if (!keyword) {
    return false;
  }

  const regionInput = (await rl.question("请输入城市/区域（直接回车默认北京）：")).trim();
  const region = regionInput || "北京";

  try {
    const pois = await searchPoi(keyword, region);
    printPois(pois);

    if (pois.length === 0) {
      return true;
    }

    const answer = (await rl.question("请输入要采用的序号（如1），如果都不对就直接回车跳过这一家：")).trim();

    if (!answer) {
      console.log("已跳过这一家。");
      return true;
    }

    const index = Number(answer) - 1;

    if (!Number.isInteger(index) || index < 0 || index >= pois.length) {
      console.log("序号无效，已跳过这一家。");
      return true;
    }

    const selected = pois[index];
    const snippet = buildRestaurantSnippet(selected);

    console.log("\n可直接复制到restaurants.ts中的内容如下：\n");
    console.log(snippet);
    console.log("\n你现在只需要手动补充id、cuisine、rating、note即可。\n");
  } catch (err) {
    console.error("本次搜索失败：", err);
  }

  return true;
}

async function main() {
  const rl = readline.createInterface({ input, output });

  try {
    console.log("已进入连续搜索模式。");
    console.log("每次输入一家餐厅，选序号后会直接输出可复制内容。");
    console.log("在“请输入餐厅名字”那一步直接回车，就会退出。\n");

    while (true) {
      const shouldContinue = await handleOneSearch(rl);
      if (!shouldContinue) {
        break;
      }
    }

    console.log("\n已退出连续搜索。");
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});