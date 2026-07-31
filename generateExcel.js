const { generateExcel } = require("./src/services/excelService");

// 执行生成
generateExcel().catch((error) => {
  console.error("发生错误:", error);
});
