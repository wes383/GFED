import type { Locale } from "./prefs";

export type MovieSort =
  | "-lists_count"
  | "lists_count"
  | "-awards_count"
  | "awards_count"
  | "-top_prizes_count"
  | "top_prizes_count"
  | "best_rank"
  | "-best_rank"
  | "year"
  | "-year"
  | "title"
  | "-title"
  | "runtime"
  | "-runtime";

export const DEFAULT_SORT: MovieSort = "-lists_count";

export const MOVIE_SORTS: MovieSort[] = [
  "-lists_count",
  "-top_prizes_count",
  "-awards_count",
  "best_rank",
  "-year",
  "year",
  "runtime",
  "-runtime",
  "-best_rank",
  "lists_count",
  "awards_count",
  "title",
  "-title",
];

export interface MovieFilters {
  yearFrom?: number;
  yearTo?: number;
  runtimeMin?: number;
  runtimeMax?: number;
  includeUnknown: boolean;
  genres: string[];
  genreMode: "any" | "all";
  countries: string[];
  countryMode: "any" | "all";
  languages: string[];
  languageMode: "any" | "all";
  lists: string[];
  listMode: "any" | "all";
  listLatest: boolean;
  maxRank?: number;
  minLists?: number;
  prizeTop: boolean;
  awards: string[];
  awardMode: "any" | "all";
  categoryByAward: Record<string, string[]>;
  categoryMode: "any" | "all";
  minAwards?: number;
  sort: MovieSort;
  page: number;
}

export const SORT_OPTIONS: MovieSort[] = [
  "-lists_count",
  "-top_prizes_count",
  "-awards_count",
  "best_rank",
  "-year",
  "year",
  "runtime",
  "-runtime",
];

export const YEAR_SLIDER_MIN = 1895;
export function currentYearMax(): number {
  return Math.max(2026, new Date().getFullYear());
}
export const RUNTIME_SLIDER_MAX = 300;

/** Non-linear rank cutoffs so Top 10 and Top 1000 both get comfortable slider room. */
export const MAX_RANK_STOPS = [
  5, 10, 20, 50, 100, 250, 500, 1000,
] as const;

/** Index 0 on the slider means unlimited; indices 1..n map onto MAX_RANK_STOPS. */
export function maxRankToSliderIndex(value: number | undefined): number {
  if (value == null || value <= 0) return 0;
  let best = 0;
  let bestDistance = Infinity;
  MAX_RANK_STOPS.forEach((stop, index) => {
    const distance = Math.abs(stop - value);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = index + 1;
    }
  });
  return best;
}

export function sliderIndexToMaxRank(index: number): number | undefined {
  if (index <= 0) return undefined;
  return MAX_RANK_STOPS[Math.min(index, MAX_RANK_STOPS.length) - 1];
}

export const DEFAULT_FILTERS: MovieFilters = {
  includeUnknown: false,
  genres: [],
  genreMode: "any",
  countries: [],
  countryMode: "any",
  languages: [],
  languageMode: "any",
  lists: [],
  listMode: "any",
  listLatest: false,
  prizeTop: false,
  awards: [],
  awardMode: "any",
  categoryByAward: {},
  categoryMode: "any",
  sort: DEFAULT_SORT,
  page: 1,
};

export const GENRES = [
  "Drama",
  "Comedy",
  "Thriller",
  "Crime",
  "Romance",
  "Documentary",
  "Action",
  "Adventure",
  "Mystery",
  "Science Fiction",
  "Horror",
  "Fantasy",
  "Animation",
  "Family",
  "History",
  "War",
  "Music",
  "Western",
  "Biography",
  "Short",
  "Sport",
  "Action & Adventure",
  "Sci-Fi & Fantasy",
  "War & Politics",
  "News",
  "Talk",
] as const;

export const GENRE_ZH: Record<string, string> = {
  Drama: "剧情",
  Comedy: "喜剧",
  Thriller: "惊悚",
  Crime: "犯罪",
  Romance: "爱情",
  Documentary: "纪录片",
  Action: "动作",
  Adventure: "冒险",
  Mystery: "悬疑",
  "Science Fiction": "科幻",
  Horror: "恐怖",
  Fantasy: "奇幻",
  Animation: "动画",
  Family: "家庭",
  History: "历史",
  War: "战争",
  Music: "音乐",
  Western: "西部",
  Biography: "传记",
  Short: "短片",
  Sport: "运动",
  "Action & Adventure": "动作与冒险",
  "Sci-Fi & Fantasy": "科幻与奇幻",
  "War & Politics": "战争与政治",
  News: "新闻",
  Talk: "脱口秀",
};

export function genreLabel(name: string, locale: Locale) {
  return locale === "zh" ? (GENRE_ZH[name] ?? name) : name;
}

// English names are the API values for `language`.
export const LANGUAGES = [
  "Chinese",
  "Cantonese",
  "English",
  "Japanese",
  "Korean",
  "French",
  "Italian",
  "German",
  "Spanish",
  "Hindi",
  "Russian",
  "Persian",
  "Portuguese",
  "Arabic",
  "Polish",
  "Swedish",
  "Danish",
  "Thai",
  "Turkish",
  "Vietnamese",
  "Indonesian",
  "Tamil",
  "Telugu",
  "Bengali",
  "Hebrew",
  "Dutch",
  "Norwegian",
  "Finnish",
  "Czech",
  "Hungarian",
  "Romanian",
  "Greek",
  "Ukrainian",
  "Urdu",
  "Malay",
  "Tagalog",
  "Swahili",
  "Afrikaans",
  "Albanian",
  "Amharic",
  "Armenian",
  "Assamese",
  "Basque",
  "Belarusian",
  "Bosnian",
  "Bulgarian",
  "Burmese",
  "Catalan",
  "Croatian",
  "Estonian",
  "Georgian",
  "Gujarati",
  "Icelandic",
  "Irish",
  "Kannada",
  "Kazakh",
  "Khmer",
  "Kurdish",
  "Lao",
  "Latvian",
  "Lithuanian",
  "Macedonian",
  "Malayalam",
  "Mongolian",
  "Marathi",
  "Nepali",
  "Punjabi",
  "Serbian",
  "Sinhala",
  "Slovak",
  "Slovenian",
  "Tibetan",
  "Uzbek",
  "Welsh",
  "Yiddish",
  "Abkhazian",
  "Afar",
  "Akan",
  "Aragonese",
  "Aymara",
  "Azerbaijani",
  "Bambara",
  "Breton",
  "Chechen",
  "Chichewa",
  "Cornish",
  "Corsican",
  "Cree",
  "Dzongkha",
  "Esperanto",
  "Ewe",
  "Faroese",
  "Fulah",
  "Galician",
  "Guarani",
  "Haitian",
  "Hausa",
  "Ido",
  "Igbo",
  "Inuktitut",
  "Inupiaq",
  "Javanese",
  "Kalaallisut",
  "Kashmiri",
  "Kinyarwanda",
  "Kyrgyz",
  "Latin",
  "Lingala",
  "Luxembourgish",
  "Malagasy",
  "Maltese",
  "Maori",
  "Navajo",
  "Northern Sami",
  "Occitan",
  "Oriya",
  "Oromo",
  "Ossetian",
  "Pashto",
  "Quechua",
  "Romansh",
  "Rundi",
  "Samoan",
  "Sanskrit",
  "Sardinian",
  "Scottish Gaelic",
  "Serbo-Croatian",
  "Somali",
  "Southern Sotho",
  "Sundanese",
  "Tahitian",
  "Tatar",
  "Tswana",
  "Turkmen",
  "Twi",
  "Uyghur",
  "Wolof",
  "Xhosa",
  "Yoruba",
  "Zulu",
] as const;

export const LANGUAGE_ZH: Record<string, string> = {
  Chinese: "中文",
  Cantonese: "粤语",
  English: "英语",
  Japanese: "日语",
  Korean: "韩语",
  French: "法语",
  Italian: "意大利语",
  German: "德语",
  Spanish: "西班牙语",
  Hindi: "印地语",
  Russian: "俄语",
  Persian: "波斯语",
  Portuguese: "葡萄牙语",
  Arabic: "阿拉伯语",
  Polish: "波兰语",
  Swedish: "瑞典语",
  Danish: "丹麦语",
  Thai: "泰语",
  Turkish: "土耳其语",
  Vietnamese: "越南语",
  Indonesian: "印尼语",
  Tamil: "泰米尔语",
  Telugu: "泰卢固语",
  Bengali: "孟加拉语",
  Hebrew: "希伯来语",
  Dutch: "荷兰语",
  Norwegian: "挪威语",
  Finnish: "芬兰语",
  Czech: "捷克语",
  Hungarian: "匈牙利语",
  Romanian: "罗马尼亚语",
  Greek: "希腊语",
  Ukrainian: "乌克兰语",
  Urdu: "乌尔都语",
  Malay: "马来语",
  Tagalog: "他加禄语",
  Swahili: "斯瓦希里语",
  Tibetan: "藏语",
  Uyghur: "维吾尔语",
  Mongolian: "蒙古语",
  Pashto: "普什图语",
  Kurdish: "库尔德语",
  Armenian: "亚美尼亚语",
  Georgian: "格鲁吉亚语",
  Icelandic: "冰岛语",
  Irish: "爱尔兰语",
  Welsh: "威尔士语",
  Catalan: "加泰罗尼亚语",
  Basque: "巴斯克语",
  Serbian: "塞尔维亚语",
  Croatian: "克罗地亚语",
  Bulgarian: "保加利亚语",
  Slovak: "斯洛伐克语",
  Slovenian: "斯洛文尼亚语",
  Estonian: "爱沙尼亚语",
  Latvian: "拉脱维亚语",
  Lithuanian: "立陶宛语",
};

export function languageLabel(name: string, locale: Locale) {
  return locale === "zh" ? (LANGUAGE_ZH[name] ?? name) : name;
}

export const COUNTRY_CODES = [
  "CN", "HK", "TW", "JP", "KR", "US", "FR", "GB", "IT", "DE",
  "ES", "IN", "IR", "RU", "SE", "DK", "PL", "TR", "BR", "MX",
  "CA", "AU", "IL", "PT", "GR", "CZ", "HU", "AR", "TH", "PH",
  "ID", "AE", "AF", "AL", "AM", "AO", "AQ", "AT", "BA", "BD",
  "BE", "BF", "BG", "BJ", "BO", "BS", "BT", "BY", "CD", "CG",
  "CH", "CI", "CL", "CM", "CO", "CR", "CS", "CU", "CV", "CY",
  "DO", "DZ", "EC", "EE", "EG", "ET", "FI", "FO", "GA", "GE",
  "GF", "GH", "GL", "GT", "GW", "HR", "HT", "IE", "IQ", "IS",
  "JM", "JO", "KE", "KG", "KH", "KY", "KZ", "LA", "LB", "LI",
  "LK", "LS", "LT", "LU", "LV", "MA", "MC", "ME", "MK", "ML",
  "MM", "MN", "MO", "MR", "MT", "MY", "NA", "NG", "NL", "NO",
  "NP", "NZ", "PA", "PE", "PF", "PG", "PK", "PR", "PS", "PY",
  "QA", "RE", "RO", "RS", "RW", "SA", "SD", "SG", "SI", "SK",
  "SN", "SO", "SR", "SU", "SV", "SY", "TD", "TN", "TZ", "UA",
  "UY", "UZ", "VE", "VG", "VN", "XC", "XG", "XI", "XK", "YU",
  "ZA", "ZM", "ZW",
] as const;

export { countryLabel } from "./countries";

const SLUG_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const SORT_SET = new Set<string>(MOVIE_SORTS);
const LANGUAGE_SET = new Set<string>(LANGUAGES);

type RawParams = Record<string, string | string[] | undefined>;

function strings(value: string | string[] | undefined): string[] {
  if (value == null) return [];
  const list = Array.isArray(value) ? value : [value];
  return list.flatMap((item) => item.split(",")).map((item) => item.trim());
}

function uniqueStrings(value: string | string[] | undefined): string[] {
  return [...new Set(strings(value).filter(Boolean))];
}

function slugArray(value: string | string[] | undefined): string[] {
  return uniqueStrings(value).filter((item) => SLUG_RE.test(item));
}

function intInRange(
  value: string | string[] | undefined,
  min: number,
  max: number,
): number | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !/^\d+$/.test(raw.trim())) return undefined;
  const n = Number(raw);
  return n >= min && n <= max ? n : undefined;
}

function text(value: string | string[] | undefined, maxLength = 80) {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = (raw ?? "").trim().slice(0, maxLength);
  return trimmed || undefined;
}

function modeParam(value: string | string[] | undefined): "any" | "all" {
  const raw = Array.isArray(value) ? value[0] : value;
  const normalised = raw?.trim().toLowerCase();
  return normalised === "all" || normalised === "and" ? "all" : "any";
}

function canonicalLanguage(value: string): string {
  const match = [...LANGUAGE_SET].find(
    (name) => name.toLowerCase() === value.toLowerCase(),
  );
  return match ?? value;
}

/** Mode flags only take effect when at least two values are selected. */
function activeMode(mode: "any" | "all", count: number): "any" | "all" {
  return mode === "all" && count >= 2 ? "all" : "any";
}

/** Keeps non-empty category lists whose slugs are in the selected award bodies. */
export function normalizeCategoryByAward(
  awards: string[],
  map: Record<string, string[]> | undefined,
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (!map) return out;
  for (const slug of awards) {
    const list = map[slug];
    if (!list?.length) continue;
    const clean = [
      ...new Set(
        list
          .map((item) => item.trim())
          .filter((item) => item.length > 0 && item.length <= 120),
      ),
    ];
    if (clean.length) out[slug] = clean;
  }
  return out;
}

/** Category mode applies within each body's own category list, so it needs a body with >=2. */
function activeCategoryMode(
  mode: "any" | "all",
  map: Record<string, string[]>,
): "any" | "all" {
  return mode === "all" && Object.values(map).some((list) => list.length >= 2)
    ? "all"
    : "any";
}

function parseCategoryPairs(
  value: string | string[] | undefined,
): Array<[string, string]> {
  const list = Array.isArray(value) ? value : value != null ? [value] : [];
  const pairs: Array<[string, string]> = [];
  for (const item of list) {
    const trimmed = item.trim();
    const sep = trimmed.indexOf("|");
    if (sep <= 0) continue;
    const slug = trimmed.slice(0, sep).trim();
    const category = trimmed.slice(sep + 1).trim().slice(0, 120);
    if (!SLUG_RE.test(slug) || !category) continue;
    pairs.push([slug, category]);
  }
  return pairs;
}

/** Parses and sanitises URL query params so upstream never rejects them with 400. */
export function parseMovieFilters(raw: RawParams): MovieFilters {
  const genres = uniqueStrings(raw.genre);
  const languages = uniqueStrings(
    uniqueStrings(raw.language)
      .map((item) => item.slice(0, 60))
      .map(canonicalLanguage),
  );

  const yearFrom = intInRange(raw.year_from, 1850, 2100);
  const yearTo = intInRange(raw.year_to, 1850, 2100);
  const runtimeMin = intInRange(raw.runtime_min, 0, 2000);
  const runtimeMax = intInRange(raw.runtime_max, 0, 2000);
  const maxRank = intInRange(raw.max_rank, 1, 100000);
  // Minimum thresholds of 0 match every film, so treat them as unset.
  const minLists = intInRange(raw.min_lists, 1, 10000);
  const minAwards = intInRange(raw.min_awards, 1, 10000);

  const sortRaw = Array.isArray(raw.sort) ? raw.sort[0] : raw.sort;
  const sort = SORT_SET.has(sortRaw ?? "")
    ? (sortRaw as MovieSort)
    : DEFAULT_SORT;
  const countries = uniqueStrings(raw.country)
    .map((code) => code.toUpperCase())
    .filter((code) => /^[A-Z]{2}$/.test(code));
  const lists = slugArray(raw.list);
  const awards = slugArray(raw.award);
  const rawCategoryMap: Record<string, string[]> = {};
  for (const [slug, category] of parseCategoryPairs(raw.award_cat)) {
    (rawCategoryMap[slug] ??= []).push(category);
  }
  const categoryByAward = normalizeCategoryByAward(awards, rawCategoryMap);
  const includeUnknownRaw = Array.isArray(raw.include_unknown)
    ? raw.include_unknown[0]
    : raw.include_unknown;
  const prizeRaw = Array.isArray(raw.prize_tier) ? raw.prize_tier[0] : raw.prize_tier;
  const listLatestRaw = Array.isArray(raw.list_latest)
    ? raw.list_latest[0]
    : raw.list_latest;

  return {
    yearFrom,
    yearTo,
    runtimeMin,
    runtimeMax,
    includeUnknown: includeUnknownRaw === "true" || includeUnknownRaw === "1",
    genres,
    genreMode: activeMode(modeParam(raw.genre_mode), genres.length),
    countries,
    countryMode: activeMode(modeParam(raw.country_mode), countries.length),
    languages,
    languageMode: activeMode(
      modeParam(raw.language_mode),
      languages.length,
    ),
    lists,
    listMode: activeMode(modeParam(raw.list_mode), lists.length),
    listLatest: listLatestRaw === "true" || listLatestRaw === "1",
    maxRank,
    minLists,
    prizeTop: prizeRaw === "top",
    awards,
    awardMode: activeMode(modeParam(raw.award_mode), awards.length),
    categoryByAward,
    categoryMode: activeCategoryMode(
      modeParam(raw.category_mode),
      categoryByAward,
    ),
    minAwards,
    sort,
    page: Math.max(1, intInRange(raw.page, 1, 100000) ?? 1),
  };
}

/** Converts filters to clean URL params (defaults and `page=1` are omitted). */
export function movieFiltersToQuery(
  filters: MovieFilters,
): Record<string, string | string[] | undefined> {
  const out: Record<string, string | string[] | undefined> = {};
  if (filters.yearFrom != null) out.year_from = String(filters.yearFrom);
  if (filters.yearTo != null) out.year_to = String(filters.yearTo);
  if (filters.runtimeMin != null) out.runtime_min = String(filters.runtimeMin);
  if (filters.runtimeMax != null) out.runtime_max = String(filters.runtimeMax);
  if (filters.includeUnknown) out.include_unknown = "true";
  if (filters.genres.length) out.genre = filters.genres;
  if (filters.genreMode === "all" && filters.genres.length >= 2) {
    out.genre_mode = "all";
  }
  if (filters.countries.length) out.country = filters.countries;
  if (activeMode(filters.countryMode, filters.countries.length) === "all") {
    out.country_mode = "all";
  }
  if (filters.languages.length) out.language = filters.languages;
  if (activeMode(filters.languageMode, filters.languages.length) === "all") {
    out.language_mode = "all";
  }
  if (filters.lists.length) out.list = filters.lists;
  if (activeMode(filters.listMode, filters.lists.length) === "all") {
    out.list_mode = "all";
  }
  if (filters.listLatest) out.list_latest = "true";
  if (filters.maxRank != null) out.max_rank = String(filters.maxRank);
  if (filters.minLists != null) out.min_lists = String(filters.minLists);
  if (filters.prizeTop) out.prize_tier = "top";
  if (filters.awards.length) out.award = filters.awards;
  if (activeMode(filters.awardMode, filters.awards.length) === "all") {
    out.award_mode = "all";
  }
  const cleanCategories = normalizeCategoryByAward(
    filters.awards,
    filters.categoryByAward,
  );
  const categoryParams: string[] = [];
  for (const slug of filters.awards) {
    for (const category of cleanCategories[slug] ?? []) {
      categoryParams.push(`${slug}|${category}`);
    }
  }
  if (categoryParams.length) out.award_cat = categoryParams;
  if (activeCategoryMode(filters.categoryMode, cleanCategories) === "all") {
    out.category_mode = "all";
  }
  if (filters.minAwards != null) out.min_awards = String(filters.minAwards);
  if (filters.sort !== DEFAULT_SORT) out.sort = filters.sort;
  if (filters.page > 1) out.page = String(filters.page);
  return out;
}

export function movieFiltersToPath(filters: MovieFilters): string {
  const search = new URLSearchParams();
  const query = movieFiltersToQuery(filters);
  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) {
      for (const item of value) search.append(key, item);
    } else if (value !== undefined) {
      search.set(key, value);
    }
  }
  const qs = search.toString();
  return qs ? `/movies?${qs}` : "/movies";
}

/** Canonical comparable string for dirty-state and preset matching. */
export function movieFiltersKey(filters: MovieFilters): string {
  const query = movieFiltersToQuery({ ...filters, page: 1 });
  const parts: string[] = [];
  for (const key of Object.keys(query).sort()) {
    const value = query[key];
    if (Array.isArray(value)) {
      for (const item of [...value].sort()) parts.push(`${key}=${item}`);
    } else if (value !== undefined) {
      parts.push(`${key}=${value}`);
    }
  }
  return parts.join("&");
}

export function countActiveFilters(filters: MovieFilters): number {
  let count = 0;
  if (filters.yearFrom != null || filters.yearTo != null) count++;
  if (filters.runtimeMin != null || filters.runtimeMax != null) count++;
  if (filters.genres.length) count++;
  if (filters.countries.length) count++;
  if (filters.languages.length) count++;
  if (filters.lists.length) count++;
  if (filters.listLatest) count++;
  if (filters.maxRank != null) count++;
  if (filters.minLists != null) count++;
  if (filters.prizeTop) count++;
  if (filters.awards.length) count++;
  if (
    Object.keys(
      normalizeCategoryByAward(filters.awards, filters.categoryByAward),
    ).length > 0
  ) {
    count++;
  }
  if (filters.minAwards != null) count++;
  return count;
}

/** Maps filters to API query parameters (repeated arrays supported). */
export function movieFiltersToApiParams(
  filters: MovieFilters,
  pageSize: number,
  offset: number,
): Record<string, string | number | string[] | undefined> {
  const cleanCategories = normalizeCategoryByAward(
    filters.awards,
    filters.categoryByAward,
  );
  const awardCategoryParams: string[] = [];
  let hasBoundCategory = false;
  for (const slug of filters.awards) {
    const categories = cleanCategories[slug] ?? [];
    if (categories.length) {
      hasBoundCategory = true;
      for (const category of categories) {
        awardCategoryParams.push(`${slug}|${category}`);
      }
    } else {
      awardCategoryParams.push(slug);
    }
  }
  const useAwardCategory = filters.awards.length > 0 && hasBoundCategory;

  return {
    year_from: filters.yearFrom,
    year_to: filters.yearTo,
    runtime_min: filters.runtimeMin,
    runtime_max: filters.runtimeMax,
    include_unknown: filters.includeUnknown ? "true" : undefined,
    genre: filters.genres.length ? filters.genres : undefined,
    genre_mode:
      filters.genreMode === "all" && filters.genres.length >= 2
        ? "all"
        : undefined,
    country: filters.countries.length ? filters.countries : undefined,
    country_mode:
      activeMode(filters.countryMode, filters.countries.length) === "all"
        ? "all"
        : undefined,
    language: filters.languages.length ? filters.languages : undefined,
    language_mode:
      activeMode(filters.languageMode, filters.languages.length) === "all"
        ? "all"
        : undefined,
    list: filters.lists.length ? filters.lists : undefined,
    list_mode:
      activeMode(filters.listMode, filters.lists.length) === "all"
        ? "all"
        : undefined,
    list_latest: filters.listLatest ? "true" : undefined,
    max_rank: filters.maxRank,
    min_lists: filters.minLists,
    prize_tier: filters.prizeTop ? "top" : undefined,
    award:
      !useAwardCategory && filters.awards.length
        ? filters.awards
        : undefined,
    award_mode:
      activeMode(filters.awardMode, filters.awards.length) === "all"
        ? "all"
        : undefined,
    award_category: useAwardCategory ? awardCategoryParams : undefined,
    category_mode:
      useAwardCategory &&
      activeCategoryMode(filters.categoryMode, cleanCategories) === "all"
        ? "all"
        : undefined,
    min_awards: filters.minAwards,
    sort: filters.sort,
    limit: pageSize,
    offset,
  };
}
