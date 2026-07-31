const { COLUMN_MAPPING_HISTORY } = require("../config/constants");
const { getDataFromName } = require("../utils/fileUtils");
const { isTimeInRange } = require("../utils/timeUtils");
const { formatCountMap, calculateTotalStats } = require("../utils/dataUtils");
const { setHeaderStyle, setWrapText, setRowHeight } = require("../utils/excelUtils");

/**
 * 设置历史卡池 sheet
 * @param {ExcelJS.Worksheet} historySheet - 工作表
 * @param {Array} gachaData - 角色祈愿数据
 * @param {Array} weaponData - 武器祈愿数据
 */
function setHistorySheet(historySheet, gachaData, weaponData) {
  historySheet.columns = COLUMN_MAPPING_HISTORY;
  setHeaderStyle(historySheet);

  // 读取历史卡池配置
  const historyData = getDataFromName("history.json");

  // 克隆抽卡数据（后续会从中删除已处理的记录）
  let workingData = [...gachaData, ...weaponData];

  // 准备数据行
  const rows = [];

  historyData.forEach((history) => {
    const { version, phase, start, end } = history;
    // 获取up角色和武器列表
    const up5StarChars = history["5star_characters"] || [];
    const up4StarChars = history["4star_characters"] || [];
    const up5StarWeapons = history["5star_weapons"] || [];
    const up4StarWeapons = history["4star_weapons"] || [];

    // 使用filter分离出当前卡池的记录和剩余记录
    const currentData = [];
    const remainingData = [];

    workingData.forEach((record) => {
      if (isTimeInRange(record.time, start, end)) {
        currentData.push(record);
      } else {
        remainingData.push(record);
      }
    });

    // 更新workingData为剩余记录
    workingData = remainingData;

    let stats = calculateTotalStats(currentData);
    stats.total = currentData.length;

    // 构建一行数据（顺序与COLUMN_MAPPING_HISTORY对应）
    const rowData = [
      version, // 版本号
      phase, // 期数
      start, // 开始时间
      end, // 结束时间
      stats.total, // 当期抽数
      formatCountMap(stats["5star_characters"], up5StarChars), // 五星角色（up角色带※）
      formatCountMap(stats["4star_characters"], up4StarChars), // 四星角色（up角色带※）
      formatCountMap(stats["5star_weapons"], up5StarWeapons), // 五星武器（up武器带※）
      formatCountMap(stats["4star_weapons"], up4StarWeapons), // 四星武器（up武器带※）
      formatCountMap(stats["3star_weapons"], []), // 三星武器
    ];

    // 将数据行追加到sheet末尾
    historySheet.addRow(rowData);

    // 设置自动换行
    const wrapColumns = [6, 7, 8, 9, 10]; // 列索引从1开始
    setWrapText(historySheet, wrapColumns);

    // 设置行高，让换行内容可见
    setRowHeight(historySheet, 120);
  });
}

module.exports = {
  setHistorySheet,
};
