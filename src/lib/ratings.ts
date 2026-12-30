import type { MdblistRating } from "./mdblist";
import type { Locale } from "./prefs";

interface RatingSource {
  key: string;
  label: Record<Locale, string>;
  /**
   * Native scale of the displayed value. MDBList normalises every source to a
   * 0-100 `score`, so the value is that score divided by `100 / scale`.
   */
  scale: 100 | 10 | 5;
  suffix: string;
  icon: string;
  /** Whether `votes` counts votes, user ratings or critic reviews. */
  count: "votes" | "reviews" | "ratings";
}

export const RATING_SOURCES: RatingSource[] = [
  {
    key: "imdb",
    label: { zh: "IMDb", en: "IMDb" },
    scale: 10,
    suffix: "/10",
    icon: "/ratings/imdb.svg",
    count: "votes",
  },
  {
    key: "tmdb",
    label: { zh: "TMDB", en: "TMDB" },
    scale: 10,
    suffix: "/10",
    icon: "/ratings/tmdb.svg",
    count: "votes",
  },
  {
    key: "letterboxd",
    label: { zh: "Letterboxd", en: "Letterboxd" },
    scale: 5,
    suffix: "/5",
    icon: "/ratings/letterboxd.svg",
    count: "ratings",
  },
  {
    key: "tomatoes",
    label: { zh: "烂番茄影评人", en: "Rotten Tomatoes" },
    scale: 100,
    suffix: "%",
    icon: "/ratings/rottentomatoes-tomatometer.svg",
    count: "reviews",
  },
  {
    key: "popcorn",
    label: { zh: "烂番茄观众", en: "RT Audience" },
    scale: 100,
    suffix: "%",
    icon: "/ratings/rottentomatoes-popcornmeter.svg",
    count: "ratings",
  },
  {
    key: "metacritic",
    label: { zh: "Metacritic", en: "Metacritic" },
    scale: 100,
    suffix: "/100",
    icon: "/ratings/metacritic.svg",
    count: "reviews",
  },
  {
    key: "trakt",
    label: { zh: "Trakt", en: "Trakt" },
    scale: 100,
    suffix: "%",
    icon: "/ratings/trakt.svg",
    count: "votes",
  },
];

export interface RatingRow {
  key: string;
  label: string;
  value: string;
  suffix: string;
  icon: string;
  votes: number | null;
  count: "votes" | "reviews" | "ratings";
}

function formatValue(source: RatingSource, rating: MdblistRating) {
  if (rating.score === null) return null;
  if (source.scale === 100) return String(Math.round(rating.score));
  return (rating.score / (100 / source.scale)).toFixed(1);
}

export function buildRatingRows(
  ratings: MdblistRating[],
  locale: Locale,
): RatingRow[] {
  const bySource = new Map(ratings.map((rating) => [rating.source, rating]));
  const rows: RatingRow[] = [];

  for (const source of RATING_SOURCES) {
    const rating = bySource.get(source.key);
    if (!rating) continue;

    const value = formatValue(source, rating);
    if (value === null) continue;

    rows.push({
      key: source.key,
      label: source.label[locale],
      value,
      suffix: source.suffix,
      icon: source.icon,
      votes: rating.votes,
      count: source.count,
    });
  }

  return rows;
}
