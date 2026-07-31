const fs = require("fs").promises;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const request = async (url) => (await fetch(url)).json();

// 1. 从缓存读取URL
const getUrlFromCache = async () => {
  const filePath = "D:/Game/miHoYo Launcher/games/Genshin Impact Game/YuanShen_Data/webCaches/2.52.0.0/Cache/Cache_Data/data_2";
  const content = await fs.readFile(filePath, "utf8");
  const matches = content.match(/https.+?auth_appid=webview_gacha.+?authkey=.+?game_biz=hk4e_\w+/g);
  return matches?.[matches.length - 1];
};

// 2. 解析参数
const getQueryString = (url) => {
  const mr = url.match(/authkey=([^&]+)/);
  if (mr && mr[1] && mr[1].includes("=") && !mr[1].includes("%")) {
    url = url.replace(/authkey=([^&]+)/, `authkey=${encodeURIComponent(mr[1])}`);
  }
  const { searchParams } = new URL(url);
  ["page", "size", "gacha_type", "end_id"].forEach((p) => searchParams.delete(p));
  return searchParams;
};

// 3. 获取一页数据
const fetchPage = async (qs, type, page, endId = "") => {
  const url = `https://public-operation-hk4e.mihoyo.com/gacha_info/api/getGachaLog?${qs}&gacha_type=${type}&page=${page}&size=20${endId ? "&end_id=" + endId : ""}`;
  const res = await request(url);
  if (res.retcode !== 0) {
    throw new Error(res.message === "authkey timeout" ? "身份认证已过期，请重新打开游戏抽卡记录" : res.message);
  }
  return res.data.list || [];
};

// 4. 获取某个类型全部数据
const fetchAll = async (qs, type, name, lastTime) => {
  const all = [];
  let page = 1,
    endId = "";

  while (true) {
    console.log(`第 ${page} 页 ${name}`);
    const list = await fetchPage(qs, type, page, endId);
    if (!list.length) break;
    // 每一页都检查第一条数据是否比已有数据新
    if (lastTime && list[0].time <= lastTime) {
      console.log(`第 ${page} 页已下载，中止`);
      break;
    }

    all.push(...list);
    endId = list.at(-1).id;
    page++;
    await sleep(300);
  }
  return all;
};

// 5. 读取本地已有数据
const readLocalData = async (type, name) => {
  const file = `./data/gacha_${type}_${name}.json`;
  try {
    const content = await fs.readFile(file, "utf8");
    const data = JSON.parse(content);
    return Array.isArray(data) && data.length ? data : null;
  } catch {
    return null;
  }
};

const createDefaultFile = async (type, name) => {
  const filePath = `./data/gacha_${type}_${name}.json`;
  try {
    await fs.access(filePath, fs.constants.F_OK);
  } catch (error) {
    fs.writeFile(filePath, JSON.stringify([], null, 0));
  }
};

// 6. 格式化并合并数据
const mergeData = async (newList, oldData, type) => {
  let totalCount = 0;
  let guarantee = 0;
  let filtered = newList;
  if (oldData) {
    const lastDataLength = oldData.length;
    const { time, totalCount: baseCount, guarantee: baseGuarantee } = oldData[lastDataLength - 1];
    totalCount = baseCount;
    guarantee = baseGuarantee;
    filtered = newList.filter((item) => item.time > time);
  }

  // 格式化数据
  const formatted = [...filtered].reverse().map((item) => {
    const rank = parseInt(item.rank_type);
    let result = {
      time: item.time,
      category: item.item_type,
      rank,
      totalCount: ++totalCount,
      guarantee: ++guarantee,
      name: item.name,
    };

    if (type === "301") {
      result.remark = item.gacha_type === "400" ? "祈愿2" : "";
    }

    if (rank === 5) guarantee = 0;
    return result;
  });
  const finalData = oldData ? [...oldData, ...formatted] : formatted;
  console.log(`新增 ${formatted.length} 条，总计 ${finalData.length} 条`);
  return finalData;
};

// 7. 保存数据
const saveData = async (type, name, data) => {
  const file = `./data/gacha_${type}_${name}.json`;
  const jsonStr = "[\n" + data.map((item) => "  " + JSON.stringify(item)).join(",\n") + "\n]";
  await fs.writeFile(file, jsonStr);
  console.log(`已保存: ${file}, 共 ${data.length} 条`);
};

// ============ 主函数 ============
const main = async () => {
  try {
    console.log("读取缓存...");
    const url = await getUrlFromCache();
    if (!url) {
      console.log("未找到URL，请打开游戏并查看抽卡记录");
      return;
    }

    const qs = getQueryString(url);
    const types = [
      ["301", "角色活动祈愿"],
      ["302", "武器活动祈愿"],
      ["200", "常驻祈愿"],
      ["500", "集录祈愿"],
      ["100", "新手祈愿"],
    ];

    for (const [type, name] of types) {
      console.log(`\n处理 ${name}...`);

      const oldData = await readLocalData(type, name);
      const lastTime = oldData?.[oldData.length - 1].time;
      if (oldData) {
        console.log(`已有 ${oldData.length} 条数据`);
      } else {
        console.log(`没有数据`);
      }

      const newData = await fetchAll(qs, type, name, lastTime);
      if (!newData.length) {
        console.log("已是最新或没有数据，跳过");
        createDefaultFile(type, name);
        continue;
      } else {
        console.log(`获取到 ${newData.length} 条数据`);
      }

      const finalData = await mergeData(newData, oldData, type);
      await saveData(type, name, finalData);
    }

    console.log("\n完成！");
  } catch (error) {
    console.error("错误:", error.message);
  }
};

main();
