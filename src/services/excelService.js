const ExcelJS = require("exceljs");
const fs = require("fs");
const path = require("path");

const { DATA_DIR, OUTPUT_FILE, SHEET_ORDER, COLUMN_MAPPING, RANK_COLOR_MAP } = require("../config/constants");
const { getDataFromName } = require("../utils/fileUtils");
const { setHeaderStyle, applyRowStyles, setColumnWidths } = require("../utils/excelUtils");
const { setHistorySheet } = require("../sheets/historySheet");
const { setSummarySheet } = require("../sheets/summarySheet");

/**
 * 生成 Excel 报告
 */
async function generateExcel() {
  // 1. 创建工作簿
  const workbook = new ExcelJS.Workbook();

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
    worksheet.addRows(jsonData);
    applyRowStyles(worksheet, jsonData, RANK_COLOR_MAP);

    console.log(`Sheet "${sheetName}" 处理完成，共 ${jsonData.length} 行数据。`);
  }

  // 6. 写入Excel文件
  await workbook.xlsx.writeFile(OUTPUT_FILE);
  console.log(`\n✅ Excel 文件已成功生成: ${OUTPUT_FILE}`);
}

module.exports = {
  generateExcel,
};
