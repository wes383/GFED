import { describe, expect, it } from "vitest";
import {
  countActiveFilters,
  DEFAULT_FILTERS,
  LANGUAGES,
  COUNTRY_CODES,
  GENRES,
  movieFiltersKey,
  movieFiltersToApiParams,
  movieFiltersToQuery,
  parseMovieFilters,
  currentYearMax,
  maxRankToSliderIndex,
  sliderIndexToMaxRank,
} from "./movieFilters";

describe("movieFilters", () => {
  it("returns clean defaults for empty params", () => {
    const filters = parseMovieFilters({});
    expect(filters).toEqual(DEFAULT_FILTERS);
    expect(countActiveFilters(filters)).toBe(0);
  });

  it("parses repeated and comma-separated list values and dedupes", () => {
    const filters = parseMovieFilters({
      genre: ["Crime,Thriller", "Crime"],
      country: "jp,fr",
      list: "sight-and-sound-critics,tspdt-1000",
      award: ["oscar", "cannes_film_festival"],
      award_cat: ["oscar|Best Picture", "oscar|Directing", "oscar|Best Picture"],
    });
    expect(filters.genres).toEqual(["Crime", "Thriller"]);
    expect(filters.countries).toEqual(["JP", "FR"]);
    expect(filters.lists).toEqual([
      "sight-and-sound-critics",
      "tspdt-1000",
    ]);
    expect(filters.awards).toEqual(["oscar", "cannes_film_festival"]);
    expect(filters.categoryByAward).toEqual({
      oscar: ["Best Picture", "Directing"],
    });
  });

  it("binds categories per selected body without comma-splitting category names", () => {
    const commaCategory =
      "Best Feature Film with Mass Appeal, Wholesome Entertainment and Aesthetic Value";
    const filters = parseMovieFilters({
      award: "oscar,bafta,india_national_film_awards",
      award_cat: [
        "oscar|Best Picture",
        "bafta|Best Film",
        `india_national_film_awards|${commaCategory}`,
        "cannes_film_festival|Palme d'Or",
      ],
    });
    expect(filters.categoryByAward).toEqual({
      oscar: ["Best Picture"],
      bafta: ["Best Film"],
      india_national_film_awards: [commaCategory],
    });
    expect(parseMovieFilters(movieFiltersToQuery(filters))).toEqual(filters);
    expect(countActiveFilters(filters)).toBe(2);

    const api = movieFiltersToApiParams(filters, 36, 0);
    expect(api.award).toBeUndefined();
    expect(api).not.toHaveProperty("category");
    expect(api.award_category).toEqual([
      "oscar|Best Picture",
      "bafta|Best Film",
      `india_national_film_awards|${commaCategory}`,
    ]);
  });

  it("uses plain award params when no body has category selections", () => {
    const filters = parseMovieFilters({
      award: "oscar,bafta",
      award_mode: "all",
    });
    const api = movieFiltersToApiParams(filters, 36, 0);
    expect(api.award).toEqual(["oscar", "bafta"]);
    expect(api.award_mode).toBe("all");
    expect(api.award_category).toBeUndefined();
    expect(api.category_mode).toBeUndefined();
  });

  it("scopes category_mode=all to bodies with at least two categories", () => {
    const spreadOut = parseMovieFilters({
      award: "oscar,bafta",
      award_cat: ["oscar|Best Picture", "bafta|Best Film"],
      category_mode: "all",
    });
    expect(spreadOut.categoryMode).toBe("any");
    expect(movieFiltersToQuery(spreadOut).category_mode).toBeUndefined();
    expect(movieFiltersToApiParams(spreadOut, 36, 0).category_mode).toBeUndefined();

    const sameBody = parseMovieFilters({
      award: "oscar,bafta",
      award_cat: ["oscar|Best Picture", "oscar|Directing"],
      category_mode: "all",
      award_mode: "all",
    });
    expect(sameBody.categoryMode).toBe("all");
    const api = movieFiltersToApiParams(sameBody, 36, 0);
    expect(api.category_mode).toBe("all");
    expect(api.award_mode).toBe("all");
    expect(api.award_category).toEqual([
      "oscar|Best Picture",
      "oscar|Directing",
      "bafta",
    ]);
  });

  it("drops invalid numeric values and slugs so the API never returns 400", () => {
    const filters = parseMovieFilters({
      year_from: "1800",
      year_to: "2200",
      runtime_min: "-1",
      max_rank: "0",
      min_awards: "abc",
      sort: "invalid",
      genre_mode: "sometimes",
      prize_tier: "top",
      award: "BadSlug$",
      list: "also_bad!",
    });
    expect(filters.yearFrom).toBeUndefined();
    expect(filters.yearTo).toBeUndefined();
    expect(filters.runtimeMin).toBeUndefined();
    expect(filters.maxRank).toBeUndefined();
    expect(filters.minAwards).toBeUndefined();
    expect(filters.sort).toBe(DEFAULT_FILTERS.sort);
    expect(filters.genreMode).toBe("any");
    expect(filters.prizeTop).toBe(true);
    expect(filters.awards).toEqual([]);
    expect(filters.lists).toEqual([]);
  });

  it("accepts the boundary values documented by the API", () => {
    const filters = parseMovieFilters({
      year_from: "1850",
      year_to: "2100",
      runtime_min: "0",
      runtime_max: "2000",
      max_rank: "1",
      include_unknown: "true",
      genre_mode: "all",
      genre: "Crime,Thriller",
    });
    expect(filters.yearFrom).toBe(1850);
    expect(filters.yearTo).toBe(2100);
    expect(filters.runtimeMax).toBe(2000);
    expect(filters.maxRank).toBe(1);
    expect(filters.includeUnknown).toBe(true);
    expect(filters.genreMode).toBe("all");
  });

  it("normalises case-insensitive language names to canonical API spelling", () => {
    expect(parseMovieFilters({ language: "korean" }).languages).toEqual([
      "Korean",
    ]);
    expect(
      parseMovieFilters({ language: ["french,ITALIAN", "French"] }).languages,
    ).toEqual(["French", "Italian"]);
  });

  it("supports AND/OR aliases and case-insensitive values for every mode param", () => {
    const filters = parseMovieFilters({
      genre: "Drama,Romance",
      genre_mode: "AND",
      country: "FR,IT",
      country_mode: "and",
      language: "French,Italian",
      language_mode: "OR",
      list: "sight-and-sound-critics,afi-100",
      list_mode: "All",
      award: "cannes_film_festival,oscar",
      award_mode: "or",
      award_cat: ["oscar|Best Picture", "oscar|Directing"],
      category_mode: "AND",
    });
    expect(filters.genreMode).toBe("all");
    expect(filters.countryMode).toBe("all");
    expect(filters.languageMode).toBe("any");
    expect(filters.listMode).toBe("all");
    expect(filters.awardMode).toBe("any");
    expect(filters.categoryMode).toBe("all");

    const api = movieFiltersToApiParams(filters, 36, 0);
    expect(api.genre_mode).toBe("all");
    expect(api.country_mode).toBe("all");
    expect(api.language_mode).toBeUndefined();
    expect(api.list_mode).toBe("all");
    expect(api.award_mode).toBeUndefined();
    expect(api.category_mode).toBe("all");
    expect(api.award_category).toEqual([
      "cannes_film_festival",
      "oscar|Best Picture",
      "oscar|Directing",
    ]);
    expect(api.language).toEqual(["French", "Italian"]);

    const query = movieFiltersToQuery(filters);
    expect(query.list_mode).toBe("all");
    expect(query.award_mode).toBeUndefined();
  });

  it("drops mode=all when fewer than two values are selected", () => {
    const filters = parseMovieFilters({
      list: "sight-and-sound-critics",
      list_mode: "all",
    });
    expect(filters.listMode).toBe("any");
    expect(movieFiltersToQuery(filters)).not.toHaveProperty("list_mode");
  });

  it("round-trips query params and omits defaults", () => {
    const original = parseMovieFilters({
      genre: ["Crime", "Thriller"],
      genre_mode: "all",
      prize_tier: "top",
      sort: "-year",
      page: "3",
    });
    expect(parseMovieFilters(movieFiltersToQuery(original))).toEqual(original);
    expect(movieFiltersToQuery(DEFAULT_FILTERS)).toEqual({});
  });

  it("computes year slider max from the current year with a 2026 floor", () => {
    const realNow = Date.prototype.getFullYear;
    try {
      Date.prototype.getFullYear = () => 2027;
      expect(currentYearMax()).toBe(2027);
      Date.prototype.getFullYear = () => 2025;
      expect(currentYearMax()).toBe(2026);
    } finally {
      Date.prototype.getFullYear = realNow;
    }
  });

  it("supports a single year when year_from equals year_to", () => {
    const filters = parseMovieFilters({ year_from: "1994", year_to: "1994" });
    expect(filters.yearFrom).toBe(1994);
    expect(filters.yearTo).toBe(1994);
    expect(countActiveFilters(filters)).toBe(1);
    expect(movieFiltersToQuery(filters)).toEqual({
      year_from: "1994",
      year_to: "1994",
    });
    const api = movieFiltersToApiParams(filters, 36, 0);
    expect(api.year_from).toBe(1994);
    expect(api.year_to).toBe(1994);
  });

  it("parses and serializes list_latest only when enabled", () => {
    const defaults = parseMovieFilters({});
    expect(defaults.listLatest).toBe(false);
    expect(movieFiltersToQuery(defaults)).not.toHaveProperty("list_latest");
    expect(movieFiltersToApiParams(defaults, 36, 0).list_latest).toBeUndefined();

    const on = parseMovieFilters({ list_latest: "true" });
    expect(on.listLatest).toBe(true);
    expect(countActiveFilters(on)).toBe(1);
    expect(movieFiltersToQuery(on).list_latest).toBe("true");
    expect(movieFiltersToApiParams(on, 36, 0).list_latest).toBe("true");
    expect(parseMovieFilters(movieFiltersToQuery(on))).toEqual(on);

    expect(parseMovieFilters({ list_latest: "false" }).listLatest).toBe(false);
  });

  it("ignores genre_mode=all when fewer than two genres are chosen", () => {
    const filters = parseMovieFilters({
      genre: "Crime",
      genre_mode: "all",
    });
    expect(filters.genreMode).toBe("any");
    expect(movieFiltersToQuery(filters).genre_mode).toBeUndefined();
  });

  it("serializes repeated arrays for API requests", () => {
    const filters = parseMovieFilters({
      genre: ["Crime", "Thriller"],
      list: ["sight-and-sound-critics"],
    });
    const api = movieFiltersToApiParams(filters, 36, 0);
    expect(api.genre).toEqual(["Crime", "Thriller"]);
    expect(api.limit).toBe(36);
    expect(api.offset).toBe(0);
  });

  it("keys ignore page and array order", () => {
    const a = parseMovieFilters({ genre: ["Crime", "Drama"], page: "2" });
    const b = parseMovieFilters({ genre: ["Drama", "Crime"] });
    expect(movieFiltersKey(a)).toBe(movieFiltersKey(b));
  });

  it("ignores unsupported legacy query params", () => {
    const filters = parseMovieFilters({
      q: "jaws",
      director: "Spielberg",
      award_year: "1995",
      category: "Best Picture",
      year_from: "1990",
    });
    expect(filters.yearFrom).toBe(1990);
    expect(filters.categoryByAward).toEqual({});
    expect(countActiveFilters(filters)).toBe(1);
    const api = movieFiltersToApiParams(filters, 36, 0);
    expect(api).not.toHaveProperty("q");
    expect(api).not.toHaveProperty("director");
    expect(api).not.toHaveProperty("award_year");
    expect(api).not.toHaveProperty("category");
  });

  it("treats zero minimum list/award thresholds as unset", () => {
    const filters = parseMovieFilters({ min_lists: "0", min_awards: "0" });
    expect(filters.minLists).toBeUndefined();
    expect(filters.minAwards).toBeUndefined();
    expect(countActiveFilters(filters)).toBe(0);
    expect(parseMovieFilters({ min_lists: "3", min_awards: "2" }).minLists).toBe(3);
  });

  it("maps max-rank slider indices to non-linear stops and back", () => {
    expect(sliderIndexToMaxRank(0)).toBeUndefined();
    expect(sliderIndexToMaxRank(2)).toBe(10);
    expect(sliderIndexToMaxRank(99)).toBe(1000);
    expect(maxRankToSliderIndex(undefined)).toBe(0);
    expect(maxRankToSliderIndex(10)).toBe(2);
    expect(maxRankToSliderIndex(12)).toBe(2);
    expect(maxRankToSliderIndex(300)).toBe(6);
    expect(maxRankToSliderIndex(1000)).toBe(8);
  });

  it("keeps facet option sets unique and non-empty", () => {
    expect(new Set(GENRES).size).toBe(GENRES.length);
    expect(new Set(LANGUAGES).size).toBe(LANGUAGES.length);
    expect(new Set(COUNTRY_CODES).size).toBe(COUNTRY_CODES.length);
  });
});
