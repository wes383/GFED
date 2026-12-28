import type { Locale } from "./prefs";

/**
 * TMDB and the awards API both return English country names, so the Chinese
 * names live here rather than in the payload. Unknown entries fall through
 * unchanged instead of showing a placeholder.
 */
const ZH_COUNTRIES: Record<string, string> = {
  Argentina: "阿根廷",
  Armenia: "亚美尼亚",
  Australia: "澳大利亚",
  Austria: "奥地利",
  Azerbaijan: "阿塞拜疆",
  Bangladesh: "孟加拉国",
  Belarus: "白俄罗斯",
  Belgium: "比利时",
  Bolivia: "玻利维亚",
  "Bosnia and Herzegovina": "波黑",
  Brazil: "巴西",
  Bulgaria: "保加利亚",
  "Burkina Faso": "布基纳法索",
  Cambodia: "柬埔寨",
  Cameroon: "喀麦隆",
  Canada: "加拿大",
  Chile: "智利",
  China: "中国",
  Colombia: "哥伦比亚",
  Croatia: "克罗地亚",
  Cuba: "古巴",
  Cyprus: "塞浦路斯",
  Czechoslovakia: "捷克斯洛伐克",
  Czechia: "捷克",
  "Czech Republic": "捷克",
  Denmark: "丹麦",
  "East Germany": "东德",
  Egypt: "埃及",
  Estonia: "爱沙尼亚",
  Ethiopia: "埃塞俄比亚",
  Europe: "欧洲",
  Finland: "芬兰",
  France: "法国",
  Georgia: "格鲁吉亚",
  Germany: "德国",
  Ghana: "加纳",
  Greece: "希腊",
  "Hong Kong": "中国香港",
  "Hong Kong, China": "中国香港",
  "Hong Kong SAR China": "中国香港",
  "Hong Kong SAR, China": "中国香港",
  Hungary: "匈牙利",
  Iceland: "冰岛",
  India: "印度",
  Indonesia: "印度尼西亚",
  Iran: "伊朗",
  Iraq: "伊拉克",
  Ireland: "爱尔兰",
  Israel: "以色列",
  Italy: "意大利",
  "Ivory Coast": "科特迪瓦",
  Japan: "日本",
  Jordan: "约旦",
  Kazakhstan: "哈萨克斯坦",
  Kenya: "肯尼亚",
  Kosovo: "科索沃",
  Kuwait: "科威特",
  Laos: "老挝",
  Latvia: "拉脱维亚",
  Lebanon: "黎巴嫩",
  Lithuania: "立陶宛",
  Luxembourg: "卢森堡",
  Macao: "中国澳门",
  "Macao, China": "中国澳门",
  "Macao SAR China": "中国澳门",
  "Macau SAR China": "中国澳门",
  Macau: "中国澳门",
  Malaysia: "马来西亚",
  Mali: "马里",
  Malta: "马耳他",
  Mexico: "墨西哥",
  Moldova: "摩尔多瓦",
  Monaco: "摩纳哥",
  Mongolia: "蒙古",
  Morocco: "摩洛哥",
  Myanmar: "缅甸",
  Nepal: "尼泊尔",
  Netherlands: "荷兰",
  "New Zealand": "新西兰",
  Nigeria: "尼日利亚",
  "North Korea": "朝鲜",
  "North Macedonia": "北马其顿",
  Norway: "挪威",
  Pakistan: "巴基斯坦",
  Palestine: "巴勒斯坦",
  Peru: "秘鲁",
  Philippines: "菲律宾",
  Poland: "波兰",
  Portugal: "葡萄牙",
  Qatar: "卡塔尔",
  Romania: "罗马尼亚",
  Russia: "俄罗斯",
  "Saudi Arabia": "沙特阿拉伯",
  Senegal: "塞内加尔",
  Serbia: "塞尔维亚",
  Singapore: "新加坡",
  Slovakia: "斯洛伐克",
  Slovenia: "斯洛文尼亚",
  "South Africa": "南非",
  "South Korea": "韩国",
  "Soviet Union": "苏联",
  Spain: "西班牙",
  "Sri Lanka": "斯里兰卡",
  Sudan: "苏丹",
  Sweden: "瑞典",
  Switzerland: "瑞士",
  Syria: "叙利亚",
  Taiwan: "中国台湾",
  "Taiwan, China": "中国台湾",
  Thailand: "泰国",
  Tunisia: "突尼斯",
  Turkey: "土耳其",
  UK: "英国",
  Ukraine: "乌克兰",
  "United Arab Emirates": "阿联酋",
  "United Kingdom": "英国",
  "United States": "美国",
  "United States of America": "美国",
  Uruguay: "乌拉圭",
  USA: "美国",
  Uzbekistan: "乌兹别克斯坦",
  Venezuela: "委内瑞拉",
  Vietnam: "越南",
  "West Germany": "西德",
  Yemen: "也门",
  Yugoslavia: "南斯拉夫",
  Zimbabwe: "津巴布韦",
};

export function countryName(name: string, locale: Locale) {
  if (locale !== "zh") return name;
  return ZH_COUNTRIES[name] ?? name;
}

const REGION_OVERRIDES: Record<string, Record<Locale, string>> = {
  CN: { zh: "中国大陆", en: "China" },
  HK: { zh: "中国香港", en: "Hong Kong, China" },
  TW: { zh: "中国台湾", en: "Taiwan, China" },
  MO: { zh: "中国澳门", en: "Macao, China" },
  CS: { zh: "捷克斯洛伐克", en: "Czechoslovakia" },
  XC: { zh: "捷克斯洛伐克（旧码）", en: "Czechoslovakia (legacy)" },
  SU: { zh: "苏联", en: "Soviet Union" },
  XG: { zh: "东德", en: "East Germany" },
  XI: { zh: "北爱尔兰", en: "Northern Ireland" },
  XK: { zh: "科索沃", en: "Kosovo" },
  YU: { zh: "南斯拉夫", en: "Yugoslavia" },
};

const displayNamesCache: Partial<Record<Locale, Intl.DisplayNames>> = {};

/** Resolves a two-letter region code to its localized label. */
export function countryLabel(code: string, locale: Locale) {
  const override = REGION_OVERRIDES[code];
  if (override) return override[locale];
  if (!displayNamesCache[locale]) {
    displayNamesCache[locale] = new Intl.DisplayNames(
      [locale === "zh" ? "zh-CN" : "en"],
      { type: "region" },
    );
  }
  try {
    return displayNamesCache[locale].of(code) ?? code;
  } catch {
    return code;
  }
}
