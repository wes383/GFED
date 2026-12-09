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
    cast: { id: number; name: string; character: string }[];
    crew: { id: number; name: string; job: string }[];
  };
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
    throw new Error(`TMDB request failed with ${res.status}: ${path}`);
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
        "credits,release_dates,keywords,recommendations,similar",
    },
    86400,
  );
}

export async function findByImdbId(imdbId: string, locale: Locale) {
  const data = await request<{ movie_results: TmdbMovie[] }>(
    `/find/${imdbId}`,
    { external_source: "imdb_id", language: LANGUAGE[locale] },
    86400,
  );
  return data.movie_results[0] ?? null;
}

export function posterUrl(path: string | null, size = "w500") {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}

export function backdropUrl(path: string | null, size = "w1280") {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}
