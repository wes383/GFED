import { describe, expect, it } from "vitest";
import type { Award, MovieProfile, Ranking } from "./awards";
import type { MdblistMedia, MdblistRating } from "./mdblist";
import { scoreMovie } from "./score";

const HUGE_VOTES = 1_000_000_000;

function rating(
  source: string,
  score: number | null,
  votes: number | null = HUGE_VOTES,
): MdblistRating {
  return { source, value: score, score, votes, url: null };
}

function media(ratings: MdblistRating[]): MdblistMedia {
  return {
    title: "Test Film",
    year: 2000,
    score: null,
    score_average: null,
    ratings,
  };
}

function profile(overrides: Partial<MovieProfile> = {}): MovieProfile {
  return {
    imdb_id: "tt0000001",
    title: "Test Film",
    title_aliases: [],
    year: 2000,
    director: null,
    runtime_min: null,
    countries: [],
    awards: [],
    awards_count: 0,
    award_bodies: [],
    rankings: [],
    lists_count: 0,
    best_rank: null,
    ...overrides,
  };
}

function ranking(overrides: Partial<Ranking> = {}): Ranking {
  return {
    list_slug: "sight-and-sound-critics",
    list_title: "Sight & Sound Critics' Poll",
    publisher: "BFI",
    edition: "2022",
    rank: 1,
    tied: false,
    section: null,
    prev_rank: null,
    status: null,
    points: null,
    edition_size: 100,
    tie_size: 1,
    section_size: 100,
    section_start: 1,
    ...overrides,
  };
}

function award(overrides: Partial<Award> = {}): Award {
  return {
    body: "oscar",
    body_name: "Academy Awards",
    kind: "award",
    year: 2000,
    ceremony: 72,
    category: "Best Picture",
    recipient: "Test Film",
    ...overrides,
  };
}

describe("scoreMovie", () => {
  it("returns an empty score when there are no ratings and no honours", () => {
    expect(scoreMovie(null, null)).toEqual({
      total: null,
      grade: null,
      audience: null,
      critic: null,
      acclaim: null,
      base: null,
      bonus: 0,
      confidence: "low",
    });
  });
});

describe("ratings aggregation", () => {
  it("pulls a rating toward its prior until it has enough votes", () => {
    // imdb: prior 68, minVotes 10000. 100 votes at 100 -> (100*100 + 10000*68) / 10100
    const score = scoreMovie(null, media([rating("imdb", 100, 100)]));
    expect(score.audience).toBeCloseTo(68.3168, 3);
    expect(score.total).toBe(68);
    expect(score.grade).toBe("C");
  });

  it("drops sources with no votes or no score", () => {
    const score = scoreMovie(
      null,
      media([
        rating("imdb", 90, 0),
        rating("letterboxd", 90, null),
        rating("tmdb", null, 5000),
      ]),
    );
    expect(score.audience).toBeNull();
    expect(score.total).toBeNull();
    expect(score.confidence).toBe("low");
  });

  it("blends audience sources by their effective weight", () => {
    // imdb 0.28 / letterboxd 0.24 with huge vote counts
    const score = scoreMovie(
      null,
      media([rating("imdb", 80), rating("letterboxd", 90)]),
    );
    expect(score.audience).toBeCloseTo(84.615, 2);
    expect(score.total).toBe(85);
    expect(score.grade).toBe("A");
  });

  it("normalises weights when only one dimension exists", () => {
    const criticOnly = scoreMovie(null, media([rating("metacritic", 80)]));
    expect(criticOnly.audience).toBeNull();
    expect(criticOnly.critic).toBeCloseTo(80, 4);
    expect(criticOnly.total).toBe(80);

    const audienceOnly = scoreMovie(null, media([rating("imdb", 90)]));
    expect(audienceOnly.critic).toBeNull();
    expect(audienceOnly.audience).toBeCloseTo(90, 2);
    expect(audienceOnly.total).toBe(90);
  });

  it("combines audience and critic scores with a 0.4 / 0.3 weighting", () => {
    const score = scoreMovie(
      null,
      media([rating("imdb", 80), rating("metacritic", 60)]),
    );
    expect(score.audience).toBeCloseTo(80, 2);
    expect(score.critic).toBeCloseTo(60, 2);
    // (0.4 * 80 + 0.3 * 60) / 0.7 = 71.4286
    expect(score.total).toBe(71);
    expect(score.grade).toBe("B");
  });

  it.each([
    [90, "S"],
    [89, "A"],
    [80, "A"],
    [70, "B"],
    [60, "C"],
    [59, "D"],
  ] as const)("maps a total of %i to grade %s", (value, grade) => {
    const score = scoreMovie(null, media([rating("metacritic", value)]));
    expect(score.total).toBe(value);
    expect(score.grade).toBe(grade);
  });

  it("clamps the total at 100", () => {
    const score = scoreMovie(
      profile({ awards: [award()] }),
      media([rating("metacritic", 100)]),
    );
    expect(score.total).toBe(100);
    expect(score.grade).toBe("S");
  });
});

describe("honours", () => {
  it("leaves acclaim empty when there are no honours", () => {
    const score = scoreMovie(null, media([rating("imdb", 80)]));
    expect(score.acclaim).toBeNull();
    expect(score.total).toBe(80);
  });

  it("leaves the total empty when only honours exist", () => {
    const score = scoreMovie(
      profile({ rankings: [ranking()], awards: [award()] }),
      null,
    );
    expect(score.total).toBeNull();
    expect(score.grade).toBeNull();
    expect(score.audience).toBeNull();
    expect(score.critic).toBeNull();
    expect(score.acclaim).toBeGreaterThan(0);
  });

  it("adds a capped award bonus on top of the ratings-only score", () => {
    // oscar Best Picture: body 1.0, top category 0.6 -> raw 0.6
    // saturates globally: 0.6 / 1.6 = 0.375
    // acclaim = 100 * 0.375 / (0.375 + 0.5) = 42.8571
    const score = scoreMovie(
      profile({ awards: [award()] }),
      media([rating("metacritic", 50)]),
    );
    expect(score.acclaim).toBeCloseTo(42.8571, 3);
    // 50 + 0.08 * 42.8571 = 53.4286
    expect(score.base).toBeCloseTo(50, 4);
    expect(score.bonus).toBeCloseTo(3.4286, 3);
    expect(score.total).toBe(53);
  });

  describe("awards", () => {
    it("uses noisy-OR within one body so extra categories cannot exceed its weight", () => {
      // oscar Best Picture (0.6) + Best Director (0.4): raw 1 - 0.4 * 0.6 = 0.76
      // saturated: 0.76 / 1.76 = 0.431818 -> acclaim 46.3415
      const score = scoreMovie(
        profile({
          awards: [award(), award({ category: "Best Director" })],
        }),
        null,
      );
      expect(score.acclaim).toBeCloseTo(46.3415, 3);
    });

    it("saturates evidence across different bodies", () => {
      // oscar Best Picture 0.6 + cannes Palme d'Or 0.6 * 0.95 = raw 1.17
      // saturated: 1.17 / 2.17 = 0.539171 -> acclaim 51.8847
      const score = scoreMovie(
        profile({
          awards: [
            award(),
            award({
              body: "cannes_film_festival",
              body_name: "Cannes Film Festival",
              kind: "festival",
              category: "Palme d'Or",
            }),
          ],
        }),
        null,
      );
      expect(score.acclaim).toBeCloseTo(51.8847, 3);
    });

    it("falls back to the lowest body and category weights", () => {
      // unknown body 0.2, null category -> other 0.1 -> raw 0.02
      // saturated: 0.02 / 1.02 = 0.019608 -> acclaim 3.7736
      const score = scoreMovie(
        profile({
          awards: [
            award({
              body: "unknown_festival",
              body_name: "Unknown Festival",
              category: null,
            }),
          ],
        }),
        null,
      );
      expect(score.acclaim).toBeCloseTo(3.7736, 3);
    });
  });

  describe("lists", () => {
    it("halves the weight of era-limited lists", () => {
      // sight-and-sound-annual: weight 0.25 * 0.5 = 0.125; top rank -> 1
      // evidence = 0.125 * 1.5 = 0.1875 -> acclaim = 100 * 0.1875 / 0.6875
      const score = scoreMovie(
        profile({
          rankings: [
            ranking({
              list_slug: "sight-and-sound-annual",
              list_title: "Sight & Sound Annual",
              edition: "2022",
            }),
          ],
        }),
        null,
      );
      expect(score.acclaim).toBeCloseTo(27.2727, 3);
    });

    it("scores the top of a list at its full weight", () => {
      // sight-and-sound-critics weight 1.2, evidence scaled by 1.5 -> 1.8
      // acclaim = 100 * 1.8 / (1.8 + 0.5) = 78.2609
      const score = scoreMovie(profile({ rankings: [ranking()] }), null);
      expect(score.acclaim).toBeCloseTo(78.2609, 3);
    });

    it("keeps being listed above zero but discounts deeper ranks", () => {
      // rank 100 of 100: percentile 0.01 -> value 0.15 + 0.85 * 0.01^1.5 = 0.15085
      const score = scoreMovie(
        profile({ rankings: [ranking({ rank: 100 })] }),
        null,
      );
      expect(score.acclaim).toBeCloseTo(35.193, 1);
      expect(score.acclaim).toBeGreaterThan(0);
    });

    it("scores a tie at its middle rank", () => {
      // rank 10 with tie_size 3 sits at 11 -> percentile 0.9
      const score = scoreMovie(
        profile({ rankings: [ranking({ rank: 10, tied: true, tie_size: 3 })] }),
        null,
      );
      expect(score.acclaim).toBeCloseTo(75.919, 1);
    });

    it("weights the latest edition over the mean of all editions", () => {
      const older = ranking({ edition: "2012", rank: 2 });
      const latest = ranking({ edition: "2022", rank: 1 });

      const inOrder = scoreMovie(profile({ rankings: [older, latest] }), null);
      const reversed = scoreMovie(profile({ rankings: [latest, older] }), null);

      // latest value 1, older value 0.9872819 -> 0.7 * 1 + 0.3 * mean = 0.9980923
      expect(inOrder.acclaim).toBeCloseTo(78.2286, 3);
      expect(reversed.acclaim).toBeCloseTo(inOrder.acclaim!, 6);
    });

    it("uses the family scale for the split TSPDT ranking", () => {
      // tspdt-1001-2500: weight 1.1, scale 2500. rank 1001 -> percentile 0.6
      const score = scoreMovie(
        profile({
          rankings: [
            ranking({
              list_slug: "tspdt-1001-2500",
              list_title: "TSPDT Greatest Films 1001–2500",
              rank: 1001,
              edition_size: 1500,
            }),
          ],
        }),
        null,
      );
      expect(score.acclaim).toBeCloseTo(64.268, 1);
    });

    it("combines rankings from the same family instead of summing them", () => {
      const score = scoreMovie(
        profile({
          rankings: [
            ranking({
              list_slug: "tspdt-1000",
              edition: "2025",
              rank: 1,
            }),
            ranking({
              list_slug: "tspdt-1001-2500",
              edition: "2026",
              rank: 1001,
              edition_size: 1500,
            }),
          ],
        }),
        null,
      );
      // family tspdt weight 1.1; latest 0.545044, mean 0.772522
      // -> 0.7 * 0.545044 + 0.3 * 0.772522 = 0.613288
      expect(score.acclaim).toBeCloseTo(66.9296, 3);
    });

    it("includes the newly added annual lists with the era discount", () => {
      // weight 0.25 * era 0.5 = 0.125; top rank -> value 1; evidence = 0.1875
      const acclaim = (list_slug: string, list_title: string) =>
        scoreMovie(
          profile({
            rankings: [
              ranking({ list_slug, list_title, edition: "2026", rank: 1, edition_size: 25 }),
            ],
          }),
          null,
        ).acclaim!;

      expect(acclaim("indiewire-critics-poll", "IndieWire")).toBeCloseTo(27.2727, 3);
      expect(acclaim("cineuropa-best-films", "Cineuropa")).toBeCloseTo(27.2727, 3);
      // Metacritic tally: weight 0.3 * era 0.5 = 0.15 -> evidence 0.225
      expect(
        acclaim("metacritic-critics-top10-tally", "Metacritic"),
      ).toBeCloseTo((100 * 0.225) / 0.725, 3);
    });

    it("scores Guardian US and UK placements within their own section", () => {
      const lastIn = (section: string) =>
        scoreMovie(
          profile({
            rankings: [
              ranking({
                list_slug: "guardian-best-films",
                list_title: "The Guardian",
                edition: "2026",
                section,
                rank: 50,
                section_start: 1,
                section_size: 50,
                edition_size: 100,
              }),
            ],
          }),
          null,
        ).acclaim!;

      // Last of 50 -> percentile 0.02, not 0.51 of the combined 100-entry edition.
      const value = 0.15 + 0.85 * Math.pow(0.02, 1.5);
      const evidence = 0.25 * 0.5 * value * 1.5;
      const expected = (100 * evidence) / (evidence + 0.5);
      expect(lastIn("UK")).toBeCloseTo(expected, 3);
      expect(lastIn("US")).toBeCloseTo(expected, 3);
    });

    it("scores restarted sub-lists of Film Comment and Kinema by section size", () => {
      const acclaimFor = (slug: string, section: string, rank: number, size: number, editionSize: number) =>
        scoreMovie(
          profile({
            rankings: [
              ranking({
                list_slug: slug,
                edition: "2026",
                section,
                rank,
                section_start: 1,
                section_size: size,
                edition_size: editionSize,
              }),
            ],
          }),
          null,
        ).acclaim!;

      // Undistributed #10 of 10 is last in its section (percentile 0.1), not #10 of 80.
      const value = 0.15 + 0.85 * Math.pow(0.1, 1.5);
      const evidence = 0.25 * 0.5 * value * 1.5;
      expect(
        acclaimFor("film-comment-year-end", "Undistributed", 10, 10, 80),
      ).toBeCloseTo((100 * evidence) / (evidence + 0.5), 3);

      // A five-film historical Kinema section is scaled by 5 rather than 10.
      const kinemaValue = 0.15 + 0.85 * Math.pow(0.2, 1.5);
      const kinemaEvidence = 0.3 * 0.5 * kinemaValue * 1.5;
      expect(
        acclaimFor("kinema-junpo-best-ten", "Foreign films", 5, 5, 10),
      ).toBeCloseTo((100 * kinemaEvidence) / (kinemaEvidence + 0.5), 3);
    });

    it("ignores rankings from unknown lists", () => {
      const score = scoreMovie(
        profile({
          rankings: [ranking({ list_slug: "made-up-list" })],
          awards: [],
        }),
        null,
      );
      expect(score.acclaim).toBe(0);
    });
  });
});

describe("confidence", () => {
  const honours = profile({ rankings: [ranking()] });

  it("is low with only one dimension", () => {
    const score = scoreMovie(null, media([rating("imdb", 80)]));
    expect(score.confidence).toBe("low");
  });

  it("is medium with two dimensions", () => {
    const score = scoreMovie(
      null,
      media([rating("imdb", 80), rating("metacritic", 80)]),
    );
    expect(score.confidence).toBe("medium");
  });

  it("is high only with all three dimensions and four audience sources", () => {
    const score = scoreMovie(
      honours,
      media([
        rating("imdb", 80),
        rating("letterboxd", 80),
        rating("tmdb", 80),
        rating("popcorn", 80),
        rating("tomatoes", 80),
      ]),
    );
    expect(score.confidence).toBe("high");
  });

  it("stays medium when the audience count is below four", () => {
    const score = scoreMovie(
      honours,
      media([
        rating("imdb", 80),
        rating("letterboxd", 80),
        rating("tmdb", 80),
        rating("tomatoes", 80),
      ]),
    );
    expect(score.confidence).toBe("medium");
  });

  it("does not count sources dropped for having no votes", () => {
    const score = scoreMovie(
      honours,
      media([rating("imdb", 80, 0), rating("metacritic", 80)]),
    );
    expect(score.audience).toBeNull();
    expect(score.confidence).toBe("medium");
  });
});
