const { GACHA_TYPES, CACHE_FILE_PATH } = require("../config/constants");
const { sleep } = require("../utils/timeUtils");
const { readLocalData, createDefaultFile, saveData } = require("../utils/fileUtils");
const { mergeData } = require("../utils/dataUtils");

/**
 * 从缓存读取URL
 * @returns {Promise<string|null>} URL 或 null
 */
async function getUrlFromCache() {
  const filePath = CACHE_FILE_PATH;
  const content = await fs.promises.readFile(filePath, "utf8");
  const matches = content.match(/https.+?auth_appid=webview_gacha.+?authkey=.+?game_biz=hk4e_\w+/g);
  return matches?.[matches.length - 1];
}

/**
 * 解析URL参数
 * @param {string} url - URL
 * @returns {URLSearchParams} 查询参数
 */
function getQueryString(url) {
  const mr = url.match(/authkey=([^&]+)/);
  if (mr && mr[1] && mr[1].includes("=") && !mr[1].includes("%")) {
    url = url.replace(/authkey=([^&]+)/, `authkey=${encodeURIComponent(mr[1])}`);
  }
  const { searchParams } = new URL(url);
  ["page", "size", "gacha_type", "end_id"].forEach((p) => searchParams.delete(p));
  return searchParams;
}

/**
 * 请求API
 * @param {string} url - 请求URL
 * @returns {Promise<Object>} 响应数据
 */
async function request(url) {
  return (await fetch(url)).json();
}

/**
 * 获取一页数据
 * @param {URLSearchParams} qs - 查询参数
 * @param {string} type - 卡池类型
 * @param {number} page - 页码
 * @param {string} endId - 结束ID
 * @returns {Promise<Array>} 数据列表
 */
async function fetchPage(qs, type, page, endId = "") {
  const url = `https://public-operation-hk4e.mihoyo.com/gacha_info/api/getGachaLog?${qs}&gacha_type=${type}&page=${page}&size=20${endId ? "&end_id=" + endId : ""}`;
  const res = await request(url);
  if (res.retcode !== 0) {
    throw new Error(res.message === "authkey timeout" ? "身份认证已过期，请重新打开游戏抽卡记录" : res.message);
  }
  return res.data.list || [];
}

/**
 * 获取某个类型全部数据
 * @param {URLSearchParams} qs - 查询参数
 * @param {string} type - 卡池类型
 * @param {string} name - 卡池名称
 * @param {string} lastTime - 最后一条数据的时间
 * @returns {Promise<Array>} 数据列表
 */
async function fetchAll(qs, type, name, lastTime) {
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
}

/**
 * 同步抽卡数据
 */
async function syncGachaData() {
  console.log("读取缓存...");
  const url = await getUrlFromCache();
  if (!url) {
    console.log("未找到URL，请打开游戏并查看抽卡记录");
    return;
  }

  const qs = getQueryString(url);

  for (const [type, name] of GACHA_TYPES) {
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
}

module.exports = {
  getUrlFromCache,
  getQueryString,
  request,
  fetchPage,
  fetchAll,
  syncGachaData,
};
