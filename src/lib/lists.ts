import type { Locale } from "./prefs";

export const LIST_TYPES = ["all-time", "annual", "century"] as const;
export type ListType = (typeof LIST_TYPES)[number];

export interface ListMeta {
  slug: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  publisher: string;
  /** Editorial grouping used by the index filter. */
  type: ListType;
  editions: number;
  yearRange: string;
  /** Editions are single years, so the detail page switches years instead of editions. */
  annual?: boolean;
}

// Curated by editorial importance, not by publisher grouping.
export const LISTS: ListMeta[] = [
  {
    slug: "sight-and-sound-critics",
    title: { zh: "Sight & Sound 影评人票选", en: "Sight & Sound Critics' Poll" },
    description: {
      zh: "《视与听》每十年邀请全球影评人投票评选的影史最伟大影片总榜。",
      en: "The decade poll in which Sight & Sound asks critics worldwide for their ten greatest films.",
    },
    publisher: "BFI",
    type: "all-time",
    editions: 8,
    yearRange: "1952 – 2022",
  },
  {
    slug: "tspdt-1000",
    title: { zh: "TSPDT 影史千佳", en: "TSPDT 1,000 Greatest Films" },
    description: {
      zh: "They Shoot Pictures, Don't They? 汇总全球影评人与导演投票得出的影史最伟大一千部影片。",
      en: "They Shoot Pictures, Don't They? aggregates critics' and directors' votes into the greatest films of all time.",
    },
    publisher: "They Shoot Pictures, Don't They?",
    type: "all-time",
    editions: 21,
    yearRange: "2006 – 2026",
  },
  {
    slug: "sight-and-sound-directors",
    title: {
      zh: "Sight & Sound 导演票选",
      en: "Sight & Sound Directors' Poll",
    },
    description: {
      zh: "《视与听》邀请全球导演每十年评选一次的影史十佳。",
      en: "The decade poll in which Sight & Sound asks directors worldwide for their ten greatest films.",
    },
    publisher: "BFI",
    type: "all-time",
    editions: 4,
    yearRange: "1992 – 2022",
  },
  {
    slug: "cahiers-top10",
    title: { zh: "《电影手册》年度十佳", en: "Cahiers du Cinéma Top Ten" },
    description: {
      zh: "法国《电影手册》自 1951 年起的年度十佳。",
      en: "The annual top ten of the French magazine Cahiers du Cinéma since 1951.",
    },
    publisher: "Cahiers du Cinéma",
    type: "annual",
    editions: 64,
    yearRange: "1951 – 2026",
    annual: true,
  },
  {
    slug: "film-comment-year-end",
    title: {
      zh: "Film Comment 年度影评人榜单",
      en: "Film Comment Year-End Critics' Poll",
    },
    description: {
      zh: "美国《电影评论》杂志每年邀请影评人投票选出的年度佳片，分已发行与未发行两部分。",
      en: "Film Comment's annual critics' poll of the year's best films, split into released and undistributed titles.",
    },
    publisher: "Film Comment",
    type: "annual",
    editions: 26,
    yearRange: "2000 – 2026",
    annual: true,
  },
  {
    slug: "afi-100",
    title: { zh: "AFI 百年百大", en: "AFI's 100 Years…100 Movies" },
    description: {
      zh: "美国电影学会评选的百年百大美国电影。",
      en: "The American Film Institute's ranking of the greatest American films.",
    },
    publisher: "American Film Institute",
    type: "all-time",
    editions: 2,
    yearRange: "1998 – 2007",
  },
  {
    slug: "sight-and-sound-annual",
    title: {
      zh: "Sight & Sound 年度佳片",
      en: "Sight & Sound Best Films of the Year",
    },
    description: {
      zh: "《视与听》每年邀请影评人投票评选的年度最佳影片，榜单逐年加长，近年为五十部。",
      en: "Sight & Sound polls critics for the best films of each year; the list has grown from a dozen entries to fifty in recent editions.",
    },
    publisher: "BFI",
    type: "annual",
    editions: 22,
    yearRange: "2005 – 2026",
    annual: true,
  },
  {
    slug: "tspdt-21st-century",
    title: {
      zh: "TSPDT 二十一世纪最受赞誉影片",
      en: "TSPDT 21st Century's Most Acclaimed",
    },
    description: {
      zh: "二十一世纪以来最受赞誉的影片排名。",
      en: "The most acclaimed films released since the year 2000.",
    },
    publisher: "They Shoot Pictures, Don't They?",
    type: "century",
    editions: 19,
    yearRange: "2008 – 2026",
  },
  {
    slug: "bbc-21st-century-100",
    title: {
      zh: "BBC 二十一世纪百大佳片",
      en: "The 21st Century's 100 Greatest Films",
    },
    description: {
      zh: "BBC Culture 于 2016 年邀请全球影评人评选的二十一世纪最伟大影片。",
      en: "BBC Culture's 2016 poll of critics worldwide for the greatest films of the 21st century.",
    },
    publisher: "BBC Culture",
    type: "century",
    editions: 1,
    yearRange: "2016",
  },
  {
    slug: "bbc-foreign-language-100",
    title: {
      zh: "BBC 百大外语片",
      en: "The 100 Greatest Foreign-Language Films",
    },
    description: {
      zh: "BBC Culture 于 2018 年邀请影评人评选的影史最佳外语片。",
      en: "BBC Culture's 2018 critics' poll of the greatest foreign-language films.",
    },
    publisher: "BBC Culture",
    type: "all-time",
    editions: 1,
    yearRange: "2018",
  },
  {
    slug: "nscf-top3",
    title: { zh: "美国影评人协会年度前三", en: "NSFC Best Picture Top 3" },
    description: {
      zh: "美国国家影评人协会每年票选的年度最佳影片前三名。",
      en: "The three best films of the year voted by the National Society of Film Critics.",
    },
    publisher: "National Society of Film Critics",
    type: "annual",
    editions: 60,
    yearRange: "1966 – 2025",
    annual: true,
  },
  {
    slug: "kinema-junpo-best-ten",
    title: { zh: "电影旬报年度十佳", en: "Kinema Junpo Best Ten" },
    description: {
      zh: "日本最权威的电影杂志《电影旬报》自 1924 年起评选的年度十佳，分日本电影与外国电影两组。",
      en: "Kinema Junpo's annual top ten since 1924, split into Japanese and foreign films.",
    },
    publisher: "Kinema Junpo",
    type: "annual",
    editions: 99,
    yearRange: "1924 – 2025",
    annual: true,
  },
  {
    slug: "tspdt-1001-2500",
    title: {
      zh: "TSPDT 1001–2500",
      en: "TSPDT Greatest Films 1001–2500",
    },
    description: {
      zh: "TSPDT 千佳之外的延伸榜单，覆盖影史第 1001 至 2500 名。",
      en: "The extended TSPDT ranking covering places 1001 to 2500.",
    },
    publisher: "They Shoot Pictures, Don't They?",
    type: "all-time",
    editions: 1,
    yearRange: "2026",
  },
];

export function getListMeta(slug: string) {
  return LISTS.find((list) => list.slug === slug) ?? null;
}

export function isListType(value: string | undefined): value is ListType {
  return (LIST_TYPES as readonly string[]).includes(value ?? "");
}
