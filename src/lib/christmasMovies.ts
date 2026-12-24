import christmasMoviesJson from "../data/christmas-movies.json";

export const CHRISTMAS_WHO = [
  "一个人",
  "和对象",
  "和家人（有小孩）",
  "和朋友",
] as const;
export type ChristmasWho = (typeof CHRISTMAS_WHO)[number];

export const CHRISTMAS_MOODS = [
  "暖心治愈",
  "笑到停不下",
  "心跳刺激",
  "有点心酸",
] as const;
export type ChristmasMood = (typeof CHRISTMAS_MOODS)[number];

export const CHRISTMAS_LEVELS = [
  "越浓越好",
  "有节日氛围就行",
  "圣诞只是背景",
] as const;
export type ChristmasLevel = (typeof CHRISTMAS_LEVELS)[number];

export const CHRISTMAS_ERAS = ["1970前", "1970-1999", "2000后"] as const;
export type ChristmasEra = (typeof CHRISTMAS_ERAS)[number];
export const CHRISTMAS_ERA_ANSWERS = [...CHRISTMAS_ERAS, "无所谓"] as const;
export type ChristmasEraAnswer = (typeof CHRISTMAS_ERA_ANSWERS)[number];

export const CHRISTMAS_TASTES = [
  "大众爆米花",
  "有口碑不烧脑",
  "文艺烧脑的",
] as const;
export type ChristmasTaste = (typeof CHRISTMAS_TASTES)[number];

export const CHRISTMAS_SUBTITLE_CHOICES = ["可以", "最好不要"] as const;
export type ChristmasSubtitleChoice =
  (typeof CHRISTMAS_SUBTITLE_CHOICES)[number];

export interface ChristmasMovie {
  rank: number;
  title: string;
  year: number;
  imdb_id: string;
  who: ChristmasWho[];
  mood: ChristmasMood[];
  mood_primary: ChristmasMood;
  christmas_level: ChristmasLevel;
  kid_safe: boolean;
  era: ChristmasEra;
  taste: ChristmasTaste;
  animation: boolean;
  non_english: boolean;
  imdb_rating: number;
  imdb_votes: number;
  /** Number of source lists that included the film; null counts as 1. */
  list_count: number | null;
}

export interface ChristmasMovieInfo {
  tmdbId: number;
  title: string;
  originalTitle: string;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  releaseDate: string | null;
  runtime: number | null;
  certification: string | null;
  genres: string[];
  voteAverage: number | null;
  voteCount: number | null;
}

export interface ChristmasAnswers {
  who: ChristmasWho;
  mood: ChristmasMood;
  christmas_level: ChristmasLevel;
  era: ChristmasEraAnswer;
  taste: ChristmasTaste;
  non_english: ChristmasSubtitleChoice;
}

export type ChristmasQuestionId = keyof ChristmasAnswers;

export const CHRISTMAS_MOVIES: readonly ChristmasMovie[] =
  christmasMoviesJson as unknown as ChristmasMovie[];

export const MAX_CHRISTMAS_SCORE = 7;
export const CHRISTMAS_BACKUP_COUNT = 2;

export function movieWeight(movie: ChristmasMovie): number {
  const count = movie.list_count;
  return typeof count === "number" && Number.isFinite(count) && count > 0
    ? count
    : 1;
}

export function passesChristmasHardFilters(
  movie: ChristmasMovie,
  answers: ChristmasAnswers,
): boolean {
  if (answers.who === "和家人（有小孩）" && !movie.kid_safe) return false;
  if (answers.non_english === "最好不要" && movie.non_english) return false;
  return true;
}

export function scoreChristmasMovie(
  movie: ChristmasMovie,
  answers: ChristmasAnswers,
): number {
  let score = 0;

  if (movie.who.includes(answers.who)) score += 2;
  if (movie.mood.includes(answers.mood)) score += 2;
  if (movie.christmas_level === answers.christmas_level) score += 1;
  if (answers.era === "无所谓" || movie.era === answers.era) score += 1;
  if (movie.taste === answers.taste) score += 1;

  return score;
}

export interface ScoredChristmasMovie {
  movie: ChristmasMovie;
  score: number;
}

export function scoreChristmasMovies(
  movies: readonly ChristmasMovie[],
  answers: ChristmasAnswers,
): ScoredChristmasMovie[] {
  return movies
    .filter((movie) => passesChristmasHardFilters(movie, answers))
    .map((movie) => ({ movie, score: scoreChristmasMovie(movie, answers) }));
}

export type ChristmasRng = () => number;

function weightedRandomPick<T>(
  items: readonly T[],
  weightOf: (item: T) => number,
  rng: ChristmasRng,
): T {
  const weights = items.map((item) => Math.max(1, weightOf(item)));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const roll = Math.min(Math.max(rng(), 0), 1 - Number.EPSILON) * total;

  let ticket = roll;
  for (let index = 0; index < items.length; index += 1) {
    ticket -= weights[index];
    if (ticket < 0) return items[index];
  }
  return items[items.length - 1];
}

/** Pick among the highest-scoring candidates; ties are weighted by list_count. */
function pickHighestScored(
  candidates: readonly ScoredChristmasMovie[],
  rng: ChristmasRng,
): ScoredChristmasMovie {
  const topScore = Math.max(...candidates.map((item) => item.score));
  const tied = candidates.filter((item) => item.score === topScore);
  return weightedRandomPick(tied, (item) => movieWeight(item.movie), rng);
}

export type ChristmasDraw =
  | {
      status: "ok";
      main: ScoredChristmasMovie;
      backups: ScoredChristmasMovie[];
      poolSize: number;
      recommendedCount: number;
      unseenRemaining: number;
      roundComplete: boolean;
      seenIds: string[];
    }
  | {
      status: "exhausted";
      poolSize: number;
      recommendedCount: number;
      seenIds: string[];
    };

/**
 * Draws one main pick and up to `backupCount` backups from films not yet shown
 * this round.
 *
 * Main pick: highest score first, then a weighted random draw by list_count.
 * Backups: score first within a preferred primary-mood group. Each backup first
 * tries to avoid every mood_primary already represented (main + earlier
 * backups); when no such candidate remains, the mood preference is relaxed and
 * the best-scoring remaining film is drawn instead. Ties use the same weighted
 * random draw.
 */
export function drawChristmasMovies(
  movies: readonly ChristmasMovie[],
  answers: ChristmasAnswers,
  seenIds: Iterable<string>,
  rng: ChristmasRng = Math.random,
  backupCount: number = CHRISTMAS_BACKUP_COUNT,
): ChristmasDraw {
  const seen = new Set(seenIds);
  const eligible = movies.filter((movie) =>
    passesChristmasHardFilters(movie, answers),
  );
  const poolSize = eligible.length;
  const previouslySeen = eligible
    .filter((movie) => seen.has(movie.imdb_id))
    .map((movie) => movie.imdb_id);
  const unseen: ScoredChristmasMovie[] = eligible
    .filter((movie) => !seen.has(movie.imdb_id))
    .map((movie) => ({ movie, score: scoreChristmasMovie(movie, answers) }));

  if (unseen.length === 0) {
    return {
      status: "exhausted",
      poolSize,
      recommendedCount: previouslySeen.length,
      seenIds: previouslySeen,
    };
  }

  const main = pickHighestScored(unseen, rng);
  const remaining = unseen.filter(
    (item) => item.movie.imdb_id !== main.movie.imdb_id,
  );
  const usedPrimaryMoods = new Set<ChristmasMood>([main.movie.mood_primary]);
  const backups: ScoredChristmasMovie[] = [];

  while (backups.length < backupCount && remaining.length > 0) {
    const diverse = remaining.filter(
      (item) => !usedPrimaryMoods.has(item.movie.mood_primary),
    );
    const candidates = diverse.length > 0 ? diverse : remaining;
    const picked = pickHighestScored(candidates, rng);

    backups.push(picked);
    usedPrimaryMoods.add(picked.movie.mood_primary);
    remaining.splice(remaining.indexOf(picked), 1);
  }

  const seenIdsAfter = [
    ...previouslySeen,
    main.movie.imdb_id,
    ...backups.map((item) => item.movie.imdb_id),
  ];
  const recommendedCount = seenIdsAfter.length;

  return {
    status: "ok",
    main,
    backups,
    poolSize,
    recommendedCount,
    unseenRemaining: poolSize - recommendedCount,
    roundComplete: recommendedCount >= poolSize,
    seenIds: seenIdsAfter,
  };
}