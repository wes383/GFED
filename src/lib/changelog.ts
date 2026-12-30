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
    date: "2026-12-30",
    tag: { zh: "榜单", en: "Lists" },
    title: {
      zh: "新增四份百佳榜单并计入荣誉分",
      en: "Four new top-100 lists added and scored",
    },
    items: {
      zh: [
        "收录《纽约时报》二十一世纪百大佳片，以及 BBC 百大美国电影、百大喜剧片、女性导演百大佳片并计入荣誉分。",
      ],
      en: [
        "Added The New York Times' 100 Best Movies of the 21st Century and BBC Culture's lists for American films, comedies and films directed by women to honours scoring.",
      ],
    },
  },
  {
    date: "2026-12-30",
    tag: { zh: "奖项", en: "Awards" },
    title: {
      zh: "新增四个奖项机构及新类别",
      en: "New award bodies and categories",
    },
    items: {
      zh: [
        "新增评论家选择奖、美国演员工会奖、制片工会奖（PGA）和安妮奖并计入荣誉分；补充奥斯卡、戛纳、威尼斯、柏林等已有奖项的新类别。",
      ],
      en: [
        "Added Critics' Choice, SAG, PGA and Annie Awards to honours scoring, plus new categories at the Oscars, Cannes, Venice, Berlin and other existing bodies.",
      ],
    },
  },
  {
    date: "2026-12-30",
    tag: { zh: "筛选", en: "Filter" },
    title: {
      zh: "按机构筛选类目与只看最新一届",
      en: "Per-body categories and latest edition filter",
    },
    items: {
      zh: [
        "获奖类目改为在每个入选机构下单独勾选；榜单新增「只看最新一届」开关，上映年份支持只选单一年份。",
      ],
      en: [
        "Choose award categories separately under each selected body, filter lists to their latest edition only, or select a single release year.",
      ],
    },
  },
  {
    date: "2026-12-28",
    tag: { zh: "筛选", en: "Filter" },
    title: {
      zh: "新增多维筛选页",
      en: "New multi-facet filter",
    },
    items: {
      zh: [
        "支持按年份、类型、国家、语言、片长、榜单与奖项组合筛选，多选项可切换「满足任一 / 全部满足」。",
      ],
      en: [
        "Filter films by year, genre, country, language, runtime, lists and awards, with Match any / Match all switching on multi-select filters.",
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
