import type { Award, MovieProfile, Ranking } from "./awards";
import { awardClass, bodyWeight, CLASS_WEIGHT } from "./awardWeights";
import type { MdblistMedia, MdblistRating } from "./mdblist";

export type Grade = "S" | "A" | "B" | "C" | "D";
export type Confidence = "high" | "medium" | "low";

export interface MovieScore {
  total: number | null;
  grade: Grade | null;
  audience: number | null;
  critic: number | null;
  /** Null when the film has no list placement and no awards. */
  acclaim: number | null;
  /** Ratings-only score before the honours bonus, unrounded. */
  base: number | null;
  /** Points the honours bonus adds on top of the base, unrounded. */
  bonus: number;
  confidence: Confidence;
}

/**
 * MDBList already normalises every source to 0–100, but vote counts span six
 * orders of magnitude (a dozen Metacritic reviews against millions of
 * Letterboxd ratings), so each source is pulled toward its own typical value
 * until it has enough votes to speak for itself.
 */
export interface Source {
  prior: number;
  minVotes: number;
  weight: number;
}

export const AUDIENCE_SOURCES: Record<string, Source> = {
  imdb: { prior: 68, minVotes: 10000, weight: 0.28 },
  letterboxd: { prior: 72, minVotes: 5000, weight: 0.24 },
  tmdb: { prior: 66, minVotes: 2000, weight: 0.14 },
  popcorn: { prior: 70, minVotes: 5000, weight: 0.16 },
  trakt: { prior: 72, minVotes: 1000, weight: 0.1 },
  metacriticuser: { prior: 72, minVotes: 200, weight: 0.08 },
};

export const CRITIC_SOURCES: Record<string, Source> = {
  metacritic: { prior: 68, minVotes: 10, weight: 0.5 },
  tomatoes: { prior: 72, minVotes: 20, weight: 0.5 },
};

interface ListConfig {
  family: string;
  weight: number;
  /**
   * Annual or 21st-century-only lists cover a narrow period, so they are
   * discounted to keep them from inflating contemporary films against
   * all-time lists.
   */
  eraLimited?: boolean;
  /**
   * Sections restart their own rank numbering (Guardian US/UK, Kinema Junpo,
   * Film Comment), so each placement is scored within its own section.
   */
  perSection?: boolean;
  /**
   * Denominator for the percentile. Only TSPDT needs one: its two lists are a
   * single 1–2500 ranking split across two slugs, and the second half starts
   * at rank 1001, so its own entry count would place #1001 in the top third.
   */
  scale?: number;
}

export const LISTS: Record<string, ListConfig> = {
  "sight-and-sound-critics": { family: "ssc", weight: 1.2 },
  "tspdt-1000": { family: "tspdt", weight: 1.1, scale: 2500 },
  "tspdt-1001-2500": { family: "tspdt", weight: 1.1, scale: 2500 },
  "sight-and-sound-directors": { family: "ssd", weight: 0.8 },
  "afi-100": { family: "afi", weight: 0.5 },
  "tspdt-21st-century": {
    family: "tspdt21",
    weight: 0.5,
    eraLimited: true,
  },
  "sight-and-sound-annual": {
    family: "ssa",
    weight: 0.25,
    eraLimited: true,
  },
  "cahiers-top10": { family: "cahiers", weight: 0.25, eraLimited: true },
  "film-comment-year-end": {
    family: "filmcomment",
    weight: 0.25,
    eraLimited: true,
    perSection: true,
  },
  "indiewire-critics-poll": {
    family: "indiewire",
    weight: 0.25,
    eraLimited: true,
  },
  "metacritic-critics-top10-tally": {
    family: "metacritic",
    weight: 0.3,
    eraLimited: true,
  },
  "guardian-best-films": {
    family: "guardian",
    weight: 0.25,
    eraLimited: true,
    perSection: true,
  },
  "cineuropa-best-films": {
    family: "cineuropa",
    weight: 0.25,
    eraLimited: true,
  },
  "nscf-top3": { family: "nscf", weight: 0.25, eraLimited: true },
  "kinema-junpo-best-ten": {
    family: "kinema",
    weight: 0.3,
    eraLimited: true,
    perSection: true,
  },
  "bbc-21st-century-100": {
    family: "bbc21",
    weight: 0.5,
    eraLimited: true,
  },
  "bbc-foreign-language-100": { family: "bbcfl", weight: 0.5 },
  "bbc-american-100": { family: "bbcus", weight: 0.5 },
  "bbc-comedies-100": { family: "bbccomedy", weight: 0.5 },
  "bbc-women-directors-100": { family: "bbcwomen", weight: 0.5 },
  "nyt-21st-century-100": {
    family: "nyt21",
    weight: 0.5,
    eraLimited: true,
  },
};

/** Effective weight of era-limited lists (annual / 21st-century-only lists). */
export const ERA_LIST_WEIGHT = 0.5;

/** Being listed at all is evidence; the curve only ranks how deep it sits. */
export const LIST_FLOOR = 0.15;
const LIST_GAMMA = 1.5;
/** Weight of the newest edition against the mean of every edition. */
export const LATEST_SHARE = 0.7;
/** Evidence at which the honour score reaches half of its ceiling. */
export const ACCLAIM_HALF = 0.5;
/**
 * Lists are curated by critics across decades while an award sweep reflects a
 * single year, so list evidence counts for more than award evidence.
 */
export const LIST_EVIDENCE_SCALE = 1.5;
/** Points a perfect honour score adds to the ratings-only score. */
export const HONOUR_BONUS = 0.08;

export const WEIGHTS = { audience: 0.4, critic: 0.3 };
export const GRADES: { grade: Grade; min: number }[] = [
  { grade: "S", min: 90 },
  { grade: "A", min: 80 },
  { grade: "B", min: 70 },
  { grade: "C", min: 60 },
  { grade: "D", min: 0 },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function aggregate(
  ratings: MdblistRating[],
  sources: Record<string, Source>,
): { score: number; count: number } | null {
  let weighted = 0;
  let total = 0;
  let count = 0;

  for (const [key, source] of Object.entries(sources)) {
    const rating = ratings.find((item) => item.source === key);
    if (!rating || rating.score === null) continue;

    // A source that has barely been voted on would otherwise drag the average
    // toward its prior, so it is down-weighted by its own effective sample
    // size and drops out entirely at zero votes.
    const votes = rating.votes ?? 0;
    const weight = source.weight * (votes / (votes + source.minVotes));
    if (weight <= 0) continue;

    weighted +=
      weight *
      ((votes * rating.score + source.minVotes * source.prior) /
        (votes + source.minVotes));
    total += weight;
    count += 1;
  }

  return total > 0 ? { score: weighted / total, count } : null;
}

function editionValue(ranking: Ranking, config: ListConfig) {
  const perSection =
    config.perSection &&
    ranking.section !== null &&
    ranking.section_size > 0;
  const scale = perSection
    ? ranking.section_size
    : (config.scale ?? ranking.edition_size);
  // Section-relative position keeps restarting ranks inside one list comparable.
  const position = perSection
    ? ranking.rank - ranking.section_start + 1
    : ranking.rank;
  // Ties share a position, so the group is scored at its middle rank.
  const rank = position + (ranking.tie_size - 1) / 2;
  const percentile = clamp(1 - (rank - 1) / scale, 0, 1);
  return LIST_FLOOR + (1 - LIST_FLOOR) * Math.pow(percentile, LIST_GAMMA);
}

function listEvidence(rankings: Ranking[]) {
  const families = new Map<
    string,
    { weight: number; items: { edition: string; value: number }[] }
  >();

  for (const ranking of rankings) {
    const config = LISTS[ranking.list_slug];
    if (!config) continue;

    const family = families.get(config.family) ?? {
      weight: config.weight * (config.eraLimited ? ERA_LIST_WEIGHT : 1),
      items: [],
    };
    family.items.push({
      edition: ranking.edition,
      value: editionValue(ranking, config),
    });
    families.set(config.family, family);
  }

  let evidence = 0;

  for (const { weight, items } of families.values()) {
    items.sort((a, b) => a.edition.localeCompare(b.edition));
    const latest = items[items.length - 1].value;
    const mean = items.reduce((sum, item) => sum + item.value, 0) / items.length;

    evidence += weight * (LATEST_SHARE * latest + (1 - LATEST_SHARE) * mean);
  }

  return evidence;
}

function awardEvidence(awards: Award[]) {
  const byBody = new Map<string, number[]>();
  for (const award of awards) {
    const weights = byBody.get(award.body) ?? [];
    weights.push(CLASS_WEIGHT[awardClass(award.category)]);
    byBody.set(award.body, weights);
  }

  let evidence = 0;
  for (const [body, weights] of byBody) {
    // Noisy-OR: a body can never contribute more than its own weight, however
    // many categories it hands out.
    const missed = weights.reduce((product, weight) => product * (1 - weight), 1);
    evidence += bodyWeight(body) * (1 - missed);
  }
  // Bodies saturate globally as well: an award sweep across many bodies should
  // not add linearly and outweigh decades of list recognition.
  return evidence / (evidence + 1);
}

function gradeOf(score: number): Grade {
  return GRADES.find((entry) => score >= entry.min)?.grade ?? "D";
}

export function scoreMovie(
  profile: MovieProfile | null,
  media: MdblistMedia | null,
): MovieScore {
  const audience = media ? aggregate(media.ratings, AUDIENCE_SOURCES) : null;
  const critic = media ? aggregate(media.ratings, CRITIC_SOURCES) : null;

  const rankings = profile?.rankings ?? [];
  const awards = profile?.awards ?? [];
  const hasHonours = rankings.length > 0 || awards.length > 0;

  const evidence =
    listEvidence(rankings) * LIST_EVIDENCE_SCALE + awardEvidence(awards);
  const acclaim = hasHonours
    ? (100 * evidence) / (evidence + ACCLAIM_HALF)
    : null;

  const ratingWeight =
    (audience ? WEIGHTS.audience : 0) + (critic ? WEIGHTS.critic : 0);
  const ratingSum =
    (audience ? WEIGHTS.audience * audience.score : 0) +
    (critic ? WEIGHTS.critic * critic.score : 0);

  // Honours are a bonus on top of the ratings-only score, so a thin honour
  // record can never rank a film below one that has no records at all. With no
  // audience and no critic ratings there is no score to bonus, so honours alone
  // leave the total empty rather than standing in as a score of their own.
  const base = ratingWeight > 0 ? ratingSum / ratingWeight : null;
  const bonus = base === null ? 0 : HONOUR_BONUS * (acclaim ?? 0);
  const total =
    base === null ? null : Math.round(clamp(base + bonus, 0, 100));
  const dimensions =
    (audience ? 1 : 0) + (critic ? 1 : 0) + (hasHonours ? 1 : 0);

  return {
    total,
    grade: total === null ? null : gradeOf(total),
    audience: audience?.score ?? null,
    critic: critic?.score ?? null,
    acclaim,
    base,
    bonus,
    confidence:
      dimensions === 3 && (audience?.count ?? 0) >= 4
        ? "high"
        : dimensions >= 2
          ? "medium"
          : "low",
  };
}
