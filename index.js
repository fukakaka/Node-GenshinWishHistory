const fs = require("fs").promises;

const { syncGachaData } = require("./src/services/gachaService");

// 执行同步
syncGachaData().catch((error) => {
  console.error("错误:", error.message);
});
