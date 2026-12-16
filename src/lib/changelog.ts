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
    date: "2026-12-16",
    tag: { zh: "评分算法", en: "Scoring" },
    title: {
      zh: "奖项证据整体饱和，年代限定榜单降权",
      en: "Award evidence now saturates globally; era-limited lists are discounted",
    },
    items: {
      zh: [
        "奖项证据改为整体饱和：各机构贡献相加得到原始和 R，再按 R / (R + 1) 计算，多个机构的奖项不再线性叠加。",
        "年度榜与 21 世纪限定榜单（TSPDT 21st、BBC 21st、Sight & Sound 年度、Cahiers 年度、Film Comment 年度、NSCF 年度、Kinema Junpo 年度）权重减半，全时代榜单权重不变。",
        "影响：依赖多机构奖项横扫的影片荣誉分会下降，靠影史榜单长期沉淀的影片相对上升；总分中的荣誉加分上限仍为 8 分。",
        "关于页的评分算法说明与榜单权重表已同步更新。",
      ],
      en: [
        "Award evidence now saturates globally: body contributions are summed into a raw total R and passed through R / (R + 1), so awards from many bodies no longer add linearly.",
        "Annual and 21st-century-only lists (TSPDT 21st, BBC 21st, Sight & Sound annual, Cahiers annual, Film Comment annual, NSCF annual, Kinema Junpo annual) have their weights halved; all-time lists are unchanged.",
        "Impact: films that relied on award sweeps across many bodies see a lower honours score, while films with deeper all-time list recognition move up. The honours bonus is still capped at 8 points.",
        "The scoring methodology and list weight table on the About page have been updated to match.",
      ],
    },
  },
];

export function getChangelog() {
  return CHANGELOG;
}
