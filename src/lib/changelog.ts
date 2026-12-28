import type { Locale } from "./prefs";

export interface ChangelogEntry {
  date: string;
  tag: Record<Locale, string>;
  title: Record<Locale, string>;
  items: Record<Locale, string[]>;
}

/** Newest first. */
export const CHANGELOG: ChangelogEntry[] = [
  {
    date: "2026-12-28",
    tag: { zh: "找片", en: "Discover" },
    title: {
      zh: "新增多维找片筛选页",
      en: "New multi-facet movie filter",
    },
    items: {
      zh: [
        "支持按年份、类型、国家、语言、片长、导演、榜单名次与奖项类目组合筛选；年份、片长、名次与数量阈值可用滑块调节。",
      ],
      en: [
        "Filter films by year, genre, country, language, runtime, director, list rank and award category, with sliders for ranges and thresholds.",
      ],
    },
  },
  {
    date: "2026-12-28",
    tag: { zh: "榜单", en: "Lists" },
    title: {
      zh: "新增四份年度榜单并计入荣誉分",
      en: "Four new annual lists added and scored",
    },
    items: {
      zh: [
        "收录 IndieWire 影评人票选、Metacritic 十佳汇总、《卫报》与 Cineuropa 年度佳片并计入荣誉分；分段榜单改按组内百分位计分。",
      ],
      en: [
        "Added IndieWire Critics Poll, Metacritic Top Ten Tally, The Guardian and Cineuropa annual lists to the site and honours scoring, with per-section percentiles for split lists.",
      ],
    },
  },
  {
    date: "2026-12-24",
    tag: { zh: "专题", en: "Topics" },
    title: {
      zh: "新专题：圣诞电影推荐",
      en: "New topic: Christmas Movie Recommendations",
    },
    items: {
      zh: [],
      en: [],
    },
  },
  {
    date: "2026-12-17",
    tag: { zh: "专题", en: "Topics" },
    title: {
      zh: "新专题：哪位导演拥有「最强处女作」？",
      en: "New topic: Who has the strongest directorial debut?",
    },
    items: {
      zh: [],
      en: [],
    },
  },
  {
    date: "2026-12-16",
    tag: { zh: "评分算法", en: "Scoring" },
    title: {
      zh: "奖项证据整体饱和，年代限定榜单降权",
      en: "Award evidence now saturates globally; era-limited lists are discounted",
    },
    items: {
      zh: [
        "奖项证据改为整体饱和，年度榜与 21 世纪限定榜单权重减半；关于页的评分说明与榜单权重表已同步。",
      ],
      en: [
        "Award evidence now saturates globally and annual or 21st-century-only lists carry half weight; the About page's methodology and list weight table were updated to match.",
      ],
    },
  },
];

export function getChangelog() {
  return CHANGELOG;
}
