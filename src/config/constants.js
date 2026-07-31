const path = require("path");

// 目录配置
const DATA_DIR = path.join(__dirname, "../../data");
const OUTPUT_FILE = path.join(__dirname, "../../data", "output.xlsx");
const CACHE_FILE_PATH = "D:/Game/miHoYo Launcher/games/Genshin Impact Game/YuanShen_Data/webCaches/2.52.0.0/Cache/Cache_Data/data_2";

// 卡池类型配置
const GACHA_TYPES = [
  ["301", "角色活动祈愿"],
  ["302", "武器活动祈愿"],
  ["200", "常驻祈愿"],
  ["500", "集录祈愿"],
  ["100", "新手祈愿"],
];

// Sheet 顺序
const SHEET_ORDER = ["角色活动祈愿", "武器活动祈愿", "集录祈愿", "常驻祈愿", "新手祈愿"];

// 星级颜色映射
const RANK_COLOR_MAP = {
  3: "ff8e8e8e",
  4: "ffa256e1",
  5: "ffbd6932",
};

// 列映射配置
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

// 表头样式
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

module.exports = {
  DATA_DIR,
  OUTPUT_FILE,
  CACHE_FILE_PATH,
  GACHA_TYPES,
  SHEET_ORDER,
  RANK_COLOR_MAP,
  COLUMN_MAPPING,
  COLUMN_MAPPING_HISTORY,
  HEADER_STYLE,
};
