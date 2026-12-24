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
    date: "2026-12-24",
    tag: { zh: "专题", en: "Topics" },
    title: {
      zh: "新专题：今晚看哪部圣诞电影？",
      en: "New topic: Which Christmas film should we watch tonight?",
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
