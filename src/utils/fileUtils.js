const fs = require("fs");
const path = require("path");

/**
 * 读取并解析 JSON 文件
 * @param {...string} paths - 路径片段
 * @returns {Object|Array} 解析后的 JSON 数据
 */
function getDataFromName(...paths) {
  const filePath = path.join(__dirname, "../..", ...paths);
  const fileContent = fs.readFileSync(filePath, "utf8");
  let jsonData;
  try {
    jsonData = JSON.parse(fileContent);
  } catch (error) {
    console.error(`解析文件${paths}失败:`, error.message);
  }
  return jsonData;
}

/**
 * 读取本地已有数据
 * @param {string} type - 卡池类型
 * @param {string} name - 卡池名称
 * @returns {Promise<Array|null>} 数据数组或 null
 */
async function readLocalData(type, name) {
  const file = `../output/gacha_${type}_${name}.json`;
  try {
    const content = await fs.promises.readFile(file, "utf8");
    const data = JSON.parse(content);
    return Array.isArray(data) && data.length ? data : null;
  } catch {
    return null;
  }
}

/**
 * 创建默认文件
 * @param {string} type - 卡池类型
 * @param {string} name - 卡池名称
 */
async function createDefaultFile(type, name) {
  const filePath = `../output/gacha_${type}_${name}.json`;
  try {
    await fs.promises.access(filePath, fs.constants.F_OK);
  } catch (error) {
    await fs.promises.writeFile(filePath, JSON.stringify([], null, 0));
  }
}

/**
 * 保存数据到文件
 * @param {string} type - 卡池类型
 * @param {string} name - 卡池名称
 * @param {Array} data - 数据数组
 */
async function saveData(type, name, data) {
  const file = `../output/gacha_${type}_${name}.json`;
  const jsonStr = "[\n" + data.map((item) => "  " + JSON.stringify(item)).join(",\n") + "\n]";
  await fs.promises.writeFile(file, jsonStr);
  console.log(`已保存: ${file}, 共 ${data.length} 条`);
}

module.exports = {
  getDataFromName,
  readLocalData,
  createDefaultFile,
  saveData,
};
