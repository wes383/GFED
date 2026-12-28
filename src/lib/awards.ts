import { unstable_cache } from "next/cache";
import {
  type MovieFilters,
  movieFiltersToApiParams,
} from "./movieFilters";

const BASE =
  process.env.AWARDS_API_BASE ??
  "https://fxorvldvwsivvlrovxqx.supabase.co/functions/v1/api";

/**
 * Bumped whenever cached upstream responses would be wrong: a changed response
 * shape or a newly added edition. Next caches fetches per URL for an hour, so
 * without this a page revisits a payload captured before the change (e.g. award
 * bodies served without `categories`).
 */
const SCHEMA = "5";

export interface Award {
  body: string;
  body_name: string;
  kind: "award" | "festival";
  year: number | null;
  ceremony: number | null;
  category: string | null;
  recipient: string | null;
}

export interface Ranking {
  list_slug: string;
  list_title: string;
  publisher: string | null;
  edition: string;
  rank: number;
  tied: boolean;
  section: string | null;
  prev_rank: number | null;
  status: string | null;
  points: number | null;
  /** Entries in the whole edition. */
  edition_size: number;
  /** Entries sharing this rank, 1 when the rank is not tied. */
  tie_size: number;
  section_size: number;
  section_start: number;
}

export interface MovieProfile {
  imdb_id: string;
  title: string;
  title_aliases: string[];
  year: number | null;
  director: string | null;
  runtime_min: number | null;
  countries: string[];
  awards: Award[];
  awards_count: number;
  award_bodies: string[];
  rankings: Ranking[];
  lists_count: number;
  best_rank: number | null;
}

export interface ListEntry {
  rank: number;
  tied: boolean;
  section: string | null;
  points: number | null;
  movie: {
    imdb_id: string;
    title: string;
    year: number | null;
    director: string | null;
    countries: string[];
    runtime_min: number | null;
  };
}

export interface ListDetail {
  slug: string;
  edition: string;
  title: string;
  publisher: string | null;
  entry_count: number;
  available_editions: string[];
  total: number;
  limit: number;
  offset: number;
  entries: ListEntry[];
}

export interface MovieSearchItem {
  imdb_id: string;
  title: string;
  year: number | null;
  director: string | null;
  runtime_min: number | null;
  countries: string[];
  country_codes: string[];
  languages: string[];
  genres: string[];
  awards_count: number;
  top_prizes_count: number;
  top_award_bodies: string[];
  lists_count: number;
  best_rank: number | null;
}

export interface MovieSearchResult {
  total: number;
  limit: number;
  offset: number;
  next_offset: number | null;
  items: MovieSearchItem[];
}

export interface AwardBody {
  slug: string;
  name: string;
  kind: "award" | "festival";
  country: string | null;
  wins_count: number;
  categories_count: number;
  years: number[];
  years_count: number;
  first_year: number | null;
  last_year: number | null;
}

export interface AwardWin {
  year: number | null;
  ceremony: number | null;
  category: string | null;
  recipient: string | null;
  movie: {
    imdb_id?: string;
    title: string;
  };
}

export interface AwardDetail {
  slug: string;
  name: string;
  kind: "award" | "festival";
  country: string | null;
  total: number;
  limit: number;
  offset: number;
  first_year: number | null;
  last_year: number | null;
  years: number[];
  categories: string[];
  wins: AwardWin[];
}

export class AwardsApiError extends Error {
  readonly status: number;

  constructor(status: number, path: string) {
    super(`Awards API request failed with ${status}: ${path}`);
    this.name = "AwardsApiError";
    this.status = status;
  }
}

type Query = string | number | string[] | undefined;

async function request<T>(
  path: string,
  params: Record<string, Query> = {},
): Promise<T | null> {
  const key = process.env.AWARDS_API_KEY;
  if (!key) throw new Error("Missing AWARDS_API_KEY");

  const url = new URL(BASE + path);
  url.searchParams.set("v", SCHEMA);
  for (const [name, value] of Object.entries(params)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const item of value) url.searchParams.append(name, item);
    } else {
      url.searchParams.set(name, String(value));
    }
  }

  const res = await fetch(url, {
    headers: { "x-api-key": key },
    next: { revalidate: 3600 },
  });
  // A missing movie or list is an expected outcome, not a failure.
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new AwardsApiError(res.status, path);
  }
  return res.json() as Promise<T>;
}

/**
 * Also caches the 404 answer as `null`: `fetch` only persists 200 responses, so
 * without this every render of a film missing from the awards database would
 * query Supabase again.
 */
export const getMovieProfile = unstable_cache(
  (imdbId: string) => request<MovieProfile>(`/movies/${imdbId}`),
  ["movie-profile"],
  { revalidate: 3600 },
);

/** Picks a random film; must bypass the shared cache so every visit differs. */
export async function getRandomMovie(): Promise<string | null> {
  const key = process.env.AWARDS_API_KEY;
  if (!key) return null;

  const url = new URL(`${BASE}/movies/random`);
  url.searchParams.set("v", SCHEMA);

  const res = await fetch(url, {
    headers: { "x-api-key": key },
    cache: "no-store",
  });
  if (!res.ok) return null;

  const data = (await res.json()) as { imdb_id?: string };
  return data.imdb_id ?? null;
}

export function getList(
  slug: string,
  options: { edition?: string; limit: number; offset: number },
) {
  return request<ListDetail>(`/lists/${slug}`, options);
}

export async function queryMovies(
  filters: MovieFilters,
  options: { limit: number; offset: number },
): Promise<MovieSearchResult> {
  const empty: MovieSearchResult = {
    total: 0,
    limit: options.limit,
    offset: options.offset,
    next_offset: null,
    items: [],
  };
  try {
    return (
      (await request<MovieSearchResult>(
        "/movies",
        movieFiltersToApiParams(filters, options.limit, options.offset),
      )) ?? empty
    );
  } catch (error) {
    if (error instanceof AwardsApiError && error.status === 400) return empty;
    throw error;
  }
}

export function getAwards() {
  return request<{ count: number; awards: AwardBody[] }>("/awards");
}

const AWARD_SLUG = /^[a-z0-9_]+$/;

export async function getAward(
  slug: string,
  options: {
    year?: string;
    category?: string[];
    limit: number;
    offset: number;
  },
) {
  // A malformed slug is rejected by the API with 400; treat it as a miss
  // instead of surfacing an error page.
  if (!AWARD_SLUG.test(slug)) return null;

  try {
    return await request<AwardDetail>(`/awards/${slug}`, options);
  } catch (error) {
    // A 400 here means the upstream rejected a slug it published itself, which
    // is a backend problem rather than a bad user request — degrade to "not
    // found" instead of failing the route. Real outages still throw.
    if (error instanceof AwardsApiError && error.status === 400) return null;
    throw error;
  }
}

const getAwardCategoriesCached = unstable_cache(
  async (slug: string): Promise<string[]> => {
    const detail = await getAward(slug, { limit: 1, offset: 0 });
    if (!detail) throw new Error(`Award categories unavailable: ${slug}`);
    return detail.categories;
  },
  ["award-categories"],
  { revalidate: 86400 },
);

/** Loads categories on demand for the requested bodies only; failures are omitted so callers can retry. */
export async function getAwardCategories(
  slugs: string[],
): Promise<Record<string, string[]>> {
  const unique = [...new Set(slugs)].slice(0, 40);
  const settled = await Promise.allSettled(
    unique.map(
      async (slug) => [slug, await getAwardCategoriesCached(slug)] as const,
    ),
  );
  const out: Record<string, string[]> = {};
  for (const item of settled) {
    if (item.status === "fulfilled") out[item.value[0]] = item.value[1];
  }
  return out;
}
