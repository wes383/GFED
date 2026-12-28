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
    tag: { zh: "评分算法", en: "Scoring" },
    title: {
      zh: "新榜单计入荣誉分，分段榜单按组内百分位计算",
      en: "New lists join honours scoring; split sections use per-section percentiles",
    },
    items: {
      zh: [
        "四份新年度榜单按年代限定榜单权重计入荣誉分；《卫报》（美国版 / 英国版）、《电影旬报》与《电影评论》等组内重新编号的榜单改按组内位次与组内规模计百分位，关于页的算法说明与权重表已同步。",
      ],
      en: [
        "The four new annual lists now count toward honours with the era-limited discount. Sectioned lists that restart numbering — The Guardian (US / UK), Kinema Junpo and Film Comment — are now scored by percentile within each section. Methodology and list weights on the About page were updated.",
      ],
    },
  },
  {
    date: "2026-12-28",
    tag: { zh: "榜单", en: "Lists" },
    title: {
      zh: "新增四份年度电影榜单",
      en: "Four new annual film lists",
    },
    items: {
      zh: [
        "新增 IndieWire 影评人票选、Metacritic 年度十佳汇总、《卫报》年度佳片与 Cineuropa 年度佳片；支持版本切换与上下年步进，分段榜单整版展示，影片详情页的榜单排名同步显示对应榜名与分组。",
      ],
      en: [
        "Added IndieWire Critics Poll, Metacritic Critics Top Ten Tally, The Guardian Best Films of the Year and Cineuropa Best Films of the Year, with edition switching, year stepping, full-edition section display, and localized titles and sections on film pages.",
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
