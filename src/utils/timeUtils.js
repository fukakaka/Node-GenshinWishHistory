/**
 * 睡眠函数
 * @param {number} ms - 毫秒数
 * @returns {Promise} Promise
 */
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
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

module.exports = {
  sleep,
  isTimeInRange,
};
