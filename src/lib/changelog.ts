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
    date: "2026-12-17",
    tag: { zh: "专题", en: "Topics" },
    title: {
      zh: "新专题：哪位导演拥有「最强处女作」？",
      en: "New topic: Who has the strongest directorial debut?",
    },
    items: {
      zh: [
        "新增专题栏目，首篇长文《最佳导演处女作》从 8655 位导演中筛出 4259 位，按观众分与荣誉分分别排序他们的处女作，内嵌 10 张榜单并公开评分口径与剔除规则。",
      ],
      en: [
        "Added the Topics section with its first long-form piece, Best Directorial Debuts: the eligible debuts of 4,259 directors from a pool of 8,655, ranked separately by audience and by acclaim, with ten tables and the scoring and exclusion rules documented inline.",
      ],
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
