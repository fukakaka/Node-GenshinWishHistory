const ExcelJS = require("exceljs");
const fs = require("fs");
const path = require("path");

// --- 配置区域 ---
const DATA_DIR = path.join(__dirname, "data");
// 输出文件名
const OUTPUT_FILE = path.join(__dirname, "data", "output.xlsx");

// 自定义字段映射：将JSON中的key映射为Excel列名
const COLUMN_MAPPING = [
  { header: "时间", key: "time", width: "24" },
  { header: "名称", key: "name", width: "32" },
  { header: "分类", key: "category", width: "16" },
  { header: "星级", key: "rank", width: "12" },
  { header: "总抽数", key: "totalCount", width: "12" },
  { header: "保底内", key: "guarantee", width: "12" },
  { header: "备注", key: "remark", width: "8" },
];
const COLUMN_MAPPING_HISTORY = [
  { header: "版本号", key: "version", width: "6" },
  { header: "期数", key: "phase", width: "12" },
  { header: "开始时间", key: "start", width: "24" },
  { header: "结束时间", key: "end", width: "24" },
  { header: "当期抽数", key: "num", width: "10" },
  { header: "五星角色", key: "5star_characters", width: "24" },
  { header: "四星角色", key: "4star_characters", width: "24" },
  { header: "五星武器", key: "5star_weapons", width: "24" },
  { header: "四星武器", key: "4star_weapons", width: "24" },
  { header: "三星武器", key: "3star_weapon", width: "24" },
];
// 样式配置

function getDataFromName(...paths) {
  const filePath = path.join(__dirname, ...paths);
  const fileContent = fs.readFileSync(filePath, "utf8");
  let jsonData;
  try {
    jsonData = JSON.parse(fileContent);
  } catch (error) {
    console.error(`解析文件${paths}失败:`, error.message);
  }
  return jsonData;
}
// --- 核心逻辑 ---

async function main() {
  // 1. 创建工作簿
  const workbook = new ExcelJS.Workbook();
  const SHEET_ORDER = ["角色活动祈愿", "武器活动祈愿", "集录祈愿", "常驻祈愿", "新手祈愿"];
  // 2. 读取 data 目录下所有的 .json 文件
  const allFiles = fs.readdirSync(DATA_DIR).filter((file) => file.endsWith(".json"));
  const files = SHEET_ORDER.map((name) => allFiles.find((file) => file.includes(name)));
  if (files.length === 0) {
    console.log("在 data 目录下没有找到 JSON 文件。");
    return;
  }

  console.log(`找到 ${files.length} 个 JSON 文件，开始处理...`);

  const totalData = files.map((file) => getDataFromName("data", file));
  const summarySheet = workbook.addWorksheet("统计(全部卡池)");
  setSummarySheet(summarySheet, totalData);

  for (const file of files) {
    // 读取并解析JSON
    const jsonData = getDataFromName("data", file);

    if (file.includes("301")) {
      const historySheet = workbook.addWorksheet("历史卡池(角色+武器)");

      const weaponData = getDataFromName("data", "gacha_302_武器活动祈愿.json");
      setHistorySheet(historySheet, jsonData, weaponData);
    }
    // Sheet名称
    const sheetName = path.basename(file, ".json").split("_").at(-1);
    const worksheet = workbook.addWorksheet(sheetName, { views: [{ state: "frozen", ySplit: 1 }] });

    // --- 3. 定义列（自定义字段名称） ---
    // 使用 Column Mapping 生成列定义
    worksheet.columns = file.includes("301") ? COLUMN_MAPPING : COLUMN_MAPPING.slice(0, -1);

    // --- 4. 应用表头样式 ---
    // 注意：ExcelJS中，列定义后会自动生成表头行（第1行）
    setHeaderStyle(worksheet);

    // --- 5. 填充数据并应用行样式 ---
    const rows = worksheet.addRows(jsonData);
    const rankColorMap = {
      3: "ff8e8e8e",
      4: "ffa256e1",
      5: "ffbd6932",
    };
    rows.forEach((row, index) => {
      const rank = jsonData[index].rank;
      row.eachCell((cell) => {
        cell.border = {
          top: { style: "thin", color: { argb: "ffc4c2bf" } },
          left: { style: "thin", color: { argb: "ffc4c2bf" } },
          bottom: { style: "thin", color: { argb: "ffc4c2bf" } },
          right: { style: "thin", color: { argb: "ffc4c2bf" } },
        };
        cell.font = {
          name: "微软雅黑",
          color: { argb: rankColorMap[rank] },
          bold: rank != "3",
        };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "ffebebeb" },
        };
      });
    });

    console.log(`Sheet "${sheetName}" 处理完成，共 ${jsonData.length} 行数据。`);
  }

  // 6. 写入Excel文件
  await workbook.xlsx.writeFile(OUTPUT_FILE);
  console.log(`\n✅ Excel 文件已成功生成: ${OUTPUT_FILE}`);
}

function setHeaderStyle(worksheet) {
  const HEADER_STYLE = {
    fill: {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "ffdbd7d3" },
    },
    font: {
      name: "微软雅黑",
      color: { argb: "ff757575" },
      bold: true,
    },
    alignment: {
      horizontal: "center",
      vertical: "middle",
    },
  };

  const headerRow = worksheet.getRow(1);
  headerRow.eachCell((cell) => {
    // 应用表头样式
    cell.fill = HEADER_STYLE.fill;
    cell.font = HEADER_STYLE.font;
    cell.alignment = HEADER_STYLE.alignment;
    // 加边框让表头更清晰
    cell.border = {
      top: { style: "thin", color: { argb: "ffc4c2bf" } },
      left: { style: "thin", color: { argb: "ffc4c2bf" } },
      bottom: { style: "thin", color: { argb: "ffc4c2bf" } },
      right: { style: "thin", color: { argb: "ffc4c2bf" } },
    };
  });
}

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
 * 判断时间是否在区间内（包含边界）
 * @param {string} timeStr - 待判断的时间
 * @param {string} startStr - 区间开始时间
 * @param {string} endStr - 区间结束时间
 * @returns {boolean} 是否在区间内
 */
function isTimeInRange(timeStr, startStr, endStr) {
  return timeStr >= startStr && timeStr <= endStr;
}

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
    wrapColumns.forEach((colIndex) => {
      const column = historySheet.getColumn(colIndex);
      column.eachCell({ includeEmpty: false }, (cell) => {
        cell.alignment = { wrapText: true, vertical: "top" };
      });
    });

    // 设置行高，让换行内容可见
    historySheet.eachRow((row) => {
      row.height = 120; // 根据内容调整
    });
  });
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
 * 生成汇总统计sheet
 * @param {XLSX.WorkSheet} summarySheet - 目标工作表
 * @param {Array} gachaData - 抽卡记录数组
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

// 执行主函数
main().catch((error) => {
  console.error("发生错误:", error);
});
