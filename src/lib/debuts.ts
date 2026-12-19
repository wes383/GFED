import raw from "@/data/director-debuts.json";
import type { Locale } from "./prefs";

export const DEBUT_LIST_IDS = [
  "debutAudience",
  "debutHonours",
  "longAudience",
  "longHonours",
  "singleAudience",
  "singleHonours",
  "secondAudience",
  "secondHonours",
  "lastAudience",
  "lastHonours",
  "animationAudience",
  "animationHonours",
  "animationLongAudience",
  "animationLongHonours",
  "documentaryAudience",
  "documentaryHonours",
  "documentaryLongAudience",
  "documentaryLongHonours",
] as const;

export type DebutListId = (typeof DEBUT_LIST_IDS)[number];

export type DebutTag =
  | "debut-peak"
  | "sophomore-slump"
  | "late-peak"
  | "rising"
  | "steady"
  | "single-film"
  | "low-coverage"
  | "acclaim-debut-peak"
  | "acclaim-late-peak"
  | "acclaim-rising";

export type CareerType = "single" | "duo" | "multi";

export interface DebutPeak {
  tconst: string;
  position: number;
  score: number;
}

export interface DebutCareerDimension {
  scoredCount: number;
  avg: number | null;
  stdDev: number | null;
  debut: number | null;
  second: number | null;
  secondHighest: number | null;
  debutDelta: number | null;
  secondDelta: number | null;
  coverage: number;
  avgZero?: number | null;
  peak: DebutPeak | null;
}

export interface DebutEntryDirector {
  directorId: string;
  directorName: string | null;
  birthYear: number | null;
  deathYear: number | null;
  tags: DebutTag[];
  careerType: CareerType;
  filmCount: number;
  ratedFilmCount: number;
  honouredCount: number;
  coverage: number;
  career: {
    audience: DebutCareerDimension;
    acclaim: DebutCareerDimension;
  };
  /** Rated films in chronological order. */
  films: string[];
}

export interface DebutEntry {
  rank: number;
  tconst: string;
  directorName: string | null;
  directorIds: string[];
  /** Individual career data for each ranked director of this entry. */
  directors: DebutEntryDirector[];
  coDirected: boolean;
  /** Debut co-directed with another credited director; the ranked debut
   *  director(s) come first in directorName/directorIds. */
  coDirectedDebut?: boolean;
  /** Number of leading entries in directorIds that are ranked debut directors. */
  debutDirectorCount?: number;
  birthYear: number | null;
  deathYear: number | null;
  title: string;
  originalTitle: string;
  year: number | null;
  tmdbId: number | null;
  audience: number | null;
  acclaim: number | null;
  rankHonours: number | null;
  rankAudience: number | null;
  tags: DebutTag[];
  careerType: CareerType;
  filmCount: number;
  ratedFilmCount: number;
  honouredCount: number;
  coverage: number;
  career: {
    audience: DebutCareerDimension;
    acclaim: DebutCareerDimension;
  };
  /** Rated films in chronological order. */
  films: string[];
}

export interface DebutFilm {
  tconst: string;
  tmdbId: number | null;
  title: string;
  originalTitle: string;
  titleZh?: string | null;
  titleEn?: string | null;
  year: number | null;
  rating: number | null;
  votes: number | null;
  audience: number | null;
  acclaim: number | null;
}

export interface DebutPerson {
  nameZh: string | null;
}

export interface DebutSnapshot {
  generatedAt: string;
  stats: {
    /** Directors with at least one dated feature after title exclusions. */
    candidateDirectors: number;
    /** Directors remaining in the main tables after debut-type exclusions. */
    directorPool: number;
    honouredDirectors: number;
    prior: number;
    minVotes: number;
    /** 0 means no minimum vote threshold for debuts. */
    minDebutVotes: number;
    tagCounts: Record<DebutTag, number>;
    careerTypes: Record<CareerType, number>;
  };
  films: Record<string, DebutFilm>;
  people?: Record<string, DebutPerson>;
  lists: Record<DebutListId, DebutEntry[]>;
}

export const DEBUT_SNAPSHOT = raw as unknown as DebutSnapshot;

export function localizeDebutTitle(
  film: Pick<DebutFilm, "title" | "titleZh" | "titleEn"> | null | undefined,
  fallback: string,
  locale: Locale,
): string {
  if (!film) return fallback;
  const localized = locale === "zh" ? film.titleZh : film.titleEn;
  return localized?.trim() || film.title?.trim() || fallback;
}

export function localizeDirectorNames(
  entry: Pick<DebutEntry, "directorName" | "directorIds">,
  locale: Locale,
): string[] {
  if (!entry.directorName) return [];
  const parts = entry.directorName.split(" / ");
  if (locale !== "zh") return parts;
  const people = DEBUT_SNAPSHOT.people;
  if (!people) return parts;
  return parts.map((name, index) => {
    const id = entry.directorIds?.[index];
    return (id && people[id]?.nameZh?.trim()) || name;
  });
}

export function localizeDirectorName(
  entry: Pick<DebutEntry, "directorName" | "directorIds">,
  locale: Locale,
): string | null {
  const names = localizeDirectorNames(entry, locale);
  return names.length ? names.join(" / ") : null;
}

export function formatDebutScore(value: number | null | undefined): string {
  return typeof value === "number" ? value.toFixed(2) : "—";
}
