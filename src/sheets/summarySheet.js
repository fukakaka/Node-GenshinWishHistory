const { calculateTotalStats, sortByCount } = require("../utils/dataUtils");

/**
 * 生成汇总统计sheet
 * @param {ExcelJS.Worksheet} summarySheet - 目标工作表
 * @param {Array} data - 抽卡记录数组（二维数组）
 */
function setSummarySheet(summarySheet, data) {
  // 计算总统计
  let workingData = data.flat();
  const stats = calculateTotalStats(workingData);

  // 构建数据行
  const rows = [];

  // 每个分类单独处理
  const categories = [
    { key: "五星角色", data: sortByCount(stats["5star_characters"]) },
    { key: "四星角色", data: sortByCount(stats["4star_characters"]) },
    { key: "五星武器", data: sortByCount(stats["5star_weapons"]) },
    { key: "四星武器", data: sortByCount(stats["4star_weapons"]) },
    { key: "三星武器", data: sortByCount(stats["3star_weapons"]) },
  ];

  categories.forEach((category, index) => {
    // 添加分类标题行
    rows.push([category.key]);
    // 名称行
    rows.push(["名称", ...category.data.map((item) => item[0])]);
    // 次数行
    rows.push(["次数", ...category.data.map((item) => item[1])]);
    // 每个分类之间空一行（最后一个分类不加）
    if (index < categories.length - 1) {
      rows.push([]);
    }
  });

  // 写入sheet
  summarySheet.addRows(rows);
  // 获取最大列数
  const maxCols = Math.max(...rows.map((row) => row.length));

  // 第二列起设置宽度
  for (let i = 2; i <= maxCols; i++) {
    summarySheet.getColumn(i).width = 12;
  }
}

module.exports = {
  setSummarySheet,
};
