import type { Locale } from "./prefs";

const BASE = "https://api.themoviedb.org/3";

const LANGUAGE: Record<Locale, string> = {
  zh: "zh-CN",
  en: "en-US",
};

export interface TmdbMovie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
}

export interface TmdbVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface TmdbWatchProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
  display_priority?: number;
}

export interface TmdbWatchRegion {
  link?: string;
  flatrate?: TmdbWatchProvider[];
  free?: TmdbWatchProvider[];
  ads?: TmdbWatchProvider[];
  rent?: TmdbWatchProvider[];
  buy?: TmdbWatchProvider[];
}

export interface TmdbMovieDetail extends TmdbMovie {
  imdb_id: string | null;
  tagline: string;
  status: string;
  homepage: string | null;
  runtime: number | null;
  budget: number;
  revenue: number;
  original_language: string;
  origin_country: string[];
  genres: { id: number; name: string }[];
  production_countries: { iso_3166_1: string; name: string }[];
  production_companies: { id: number; name: string }[];
  spoken_languages: { iso_639_1: string; english_name: string; name: string }[];
  belongs_to_collection: { id: number; name: string } | null;
  credits: {
    cast: {
      id: number;
      name: string;
      character: string;
      profile_path: string | null;
    }[];
    crew: {
      id: number;
      name: string;
      job: string;
      department?: string;
      profile_path: string | null;
    }[];
  };
  videos: { results: TmdbVideo[] };
  "watch/providers": { results: Record<string, TmdbWatchRegion> };
  release_dates: {
    results: {
      iso_3166_1: string;
      release_dates: { certification: string; type: number; release_date: string }[];
    }[];
  };
  keywords: { keywords: { id: number; name: string }[] };
  recommendations: { results: TmdbMovie[] };
  similar: { results: TmdbMovie[] };
}

export interface TmdbSearchResult {
  page: number;
  results: TmdbMovie[];
  total_pages: number;
  total_results: number;
}

export interface TmdbTv {
  id: number;
  name: string;
  first_air_date?: string;
}

export interface TmdbTvEpisode {
  id: number;
  name: string;
  show_id: number;
}

export interface TmdbTvSeason {
  id: number;
  name: string;
  show_id: number;
}

export interface TmdbPersonCredit {
  id: number;
  media_type?: "movie" | "tv";
  title?: string;
  original_title?: string;
  poster_path: string | null;
  release_date?: string;
  vote_count?: number;
  character?: string;
  job?: string;
  department?: string;
}

export interface TmdbPersonListResult {
  page: number;
  results: { id: number }[];
  total_pages: number;
  total_results: number;
}

export interface TmdbPersonDetail {
  id: number;
  name: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  place_of_birth: string | null;
  known_for_department: string;
  profile_path: string | null;
  also_known_as: string[];
  external_ids?: {
    imdb_id?: string | null;
    facebook_id?: string | null;
    instagram_id?: string | null;
    twitter_id?: string | null;
    tiktok_id?: string | null;
    youtube_id?: string | null;
  };
  combined_credits: {
    cast: TmdbPersonCredit[];
    crew: TmdbPersonCredit[];
  };
}

interface TmdbFindResult {
  movie_results: TmdbMovie[];
  tv_results: TmdbTv[];
  tv_episode_results: TmdbTvEpisode[];
  tv_season_results: TmdbTvSeason[];
}

export type TmdbTitleKind = "movie" | "tv" | "episode" | "season";

export interface TmdbTitleMatch {
  kind: TmdbTitleKind;
  title: string;
}

/** Carries the upstream status so callers can tell "missing" from "outage". */
export class TmdbRequestError extends Error {
  readonly status: number;

  constructor(status: number, path: string) {
    super(`TMDB request failed with ${status}: ${path}`);
    this.name = "TmdbRequestError";
    this.status = status;
  }
}

async function request<T>(
  path: string,
  params: Record<string, string | number | undefined>,
  revalidate: number,
): Promise<T> {
  const token = process.env.TMDB_ACCESS_TOKEN;
  const apiKey = process.env.TMDB_API_KEY ?? "";
  if (!token && !apiKey) {
    throw new Error("Missing TMDB_ACCESS_TOKEN or TMDB_API_KEY");
  }

  const url = new URL(BASE + path);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }
  if (!token) url.searchParams.set("api_key", apiKey);

  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    next: { revalidate },
  });
  if (!res.ok) {
    throw new TmdbRequestError(res.status, path);
  }
  return res.json() as Promise<T>;
}

export function searchMovies(query: string, page: number, locale: Locale) {
  return request<TmdbSearchResult>(
    "/search/movie",
    { query, page, language: LANGUAGE[locale], include_adult: "false" },
    3600,
  );
}

export function getTrendingMovies(locale: Locale, page = 1) {
  return request<TmdbSearchResult>(
    "/trending/movie/week",
    { page, language: LANGUAGE[locale] },
    3600,
  );
}

export function getMovie(id: number, locale: Locale) {
  return request<TmdbMovieDetail>(
    `/movie/${id}`,
    {
      language: LANGUAGE[locale],
      append_to_response:
        "credits,release_dates,keywords,recommendations,similar,videos,watch/providers",
    },
    86400,
  );
}

/** Lightweight IMDb lookup for list responses, which omit external IDs. */
export function getMovieExternalIds(id: number) {
  return request<{ id: number; imdb_id: string | null }>(
    `/movie/${id}/external_ids`,
    {},
    86400,
  );
}

export function getPerson(id: number, locale: Locale) {
  return request<TmdbPersonDetail>(
    `/person/${id}`,
    {
      language: LANGUAGE[locale],
      append_to_response: "combined_credits,external_ids",
    },
    86400,
  );
}

export function getPopularPeople(page = 1) {
  return request<TmdbPersonListResult>("/person/popular", { page }, 86400);
}

async function findImdb(imdbId: string, locale: Locale) {
  return request<TmdbFindResult>(
    `/find/${imdbId}`,
    { external_source: "imdb_id", language: LANGUAGE[locale] },
    86400,
  );
}

export async function findByImdbId(imdbId: string, locale: Locale) {
  const data = await findImdb(imdbId, locale);
  return data.movie_results[0] ?? null;
}

export async function findTitleKind(
  imdbId: string,
  locale: Locale,
): Promise<TmdbTitleMatch | null> {
  const data = await findImdb(imdbId, locale);

  if (data.movie_results.length > 0) {
    return { kind: "movie", title: data.movie_results[0].title };
  }
  if (data.tv_results.length > 0) {
    return { kind: "tv", title: data.tv_results[0].name };
  }
  if (data.tv_episode_results.length > 0) {
    return { kind: "episode", title: data.tv_episode_results[0].name };
  }
  if (data.tv_season_results.length > 0) {
    return { kind: "season", title: data.tv_season_results[0].name };
  }
  return null;
}

export function posterUrl(path: string | null, size = "w500") {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}

export function backdropUrl(path: string | null, size = "w1280") {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}

export function profileUrl(path: string | null, size = "w300") {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}
