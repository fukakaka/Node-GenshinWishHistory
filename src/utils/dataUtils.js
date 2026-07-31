/**
 * 格式化统计结果
 * @param {Object} countMap - 统计对象 { 名称: 次数 }
 * @param {Array} upList - up列表
 * @returns {string} 格式化后的字符串
 */
function formatCountMap(countMap, upList = null) {
  const upResult = upList.map((name) => `※${name}(${countMap[name] || 0})`);
  const nonUpResult = Object.keys(countMap)
    .filter((name) => !upList.includes(name))
    .sort((a, b) => countMap[b] - countMap[a])
    .map((name) => `${name}(${countMap[name]})`);
  return [...upResult, ...nonUpResult].join("\n");
}

/**
 * 统计所有抽卡记录中各角色/武器的总抽取次数
 * @param {Array} gachaData - 抽卡记录数组
 * @returns {Object} 统计结果
 */
function calculateTotalStats(gachaData) {
  // 初始化统计数据
  const stats = {
    "5star_characters": {}, // up五星角色统计
    "4star_characters": {}, // up四星角色统计
    "5star_weapons": {}, // 五星武器统计
    "4star_weapons": {}, // 四星武器统计
    "3star_weapons": {}, // 三星武器统计
  };
  gachaData.forEach((record) => {
    // 获取记录的基本信息
    const { category, rank, name } = record;

    // 根据类型和稀有度分类统计
    if (category === "角色") {
      stats[rank + "star_characters"][name] = (stats[rank + "star_characters"][name] || 0) + 1;
    } else if (category === "武器") {
      stats[rank + "star_weapons"][name] = (stats[rank + "star_weapons"][name] || 0) + 1;
    }
  });
  return stats;
}

/**
 * 按次数从高到低排序
 */
function sortByCount(statMap) {
  return Object.entries(statMap).sort((a, b) => b[1] - a[1]);
}

/**
 * 格式化并合并数据
 * @param {Array} newList - 新数据列表
 * @param {Array} oldData - 旧数据
 * @param {string} type - 卡池类型
 * @returns {Array} 合并后的数据
 */
async function mergeData(newList, oldData, type) {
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
}

module.exports = {
  formatCountMap,
  calculateTotalStats,
  sortByCount,
  mergeData,
};
