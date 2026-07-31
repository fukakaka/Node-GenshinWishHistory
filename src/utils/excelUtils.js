const { HEADER_STYLE } = require("../config/constants");

/**
 * 设置表头样式
 * @param {ExcelJS.Worksheet} worksheet - 工作表
 */
function setHeaderStyle(worksheet) {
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
 * 应用行样式（星级颜色 + 边框 + 背景）
 * @param {ExcelJS.Worksheet} worksheet - 工作表
 * @param {Array} jsonData - 数据数组
 * @param {Object} rankColorMap - 星级颜色映射
 */
function applyRowStyles(worksheet, jsonData, rankColorMap) {
  const rows = worksheet.getRows(2, jsonData.length);
  if (!rows) return;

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
}

/**
 * 设置列宽
 * @param {ExcelJS.Worksheet} worksheet - 工作表
 * @param {Array} columnMapping - 列映射配置
 */
function setColumnWidths(worksheet, columnMapping) {
  columnMapping.forEach((col, index) => {
    worksheet.getColumn(index + 1).width = parseInt(col.width);
  });
}

/**
 * 设置自动换行
 * @param {ExcelJS.Worksheet} worksheet - 工作表
 * @param {Array} colIndexes - 需要换行的列索引（从1开始）
 */
function setWrapText(worksheet, colIndexes) {
  colIndexes.forEach((colIndex) => {
    const column = worksheet.getColumn(colIndex);
    column.eachCell({ includeEmpty: false }, (cell) => {
      cell.alignment = { wrapText: true, vertical: "top" };
    });
  });
}

/**
 * 设置行高
 * @param {ExcelJS.Worksheet} worksheet - 工作表
 * @param {number} height - 行高
 */
function setRowHeight(worksheet, height) {
  worksheet.eachRow((row) => {
    row.height = height;
  });
}

module.exports = {
  setHeaderStyle,
  applyRowStyles,
  setColumnWidths,
  setWrapText,
  setRowHeight,
};
