import { describe, expect, it } from "vitest";
import {
  CHRISTMAS_ERA_ANSWERS,
  CHRISTMAS_LEVELS,
  CHRISTMAS_MOODS,
  CHRISTMAS_MOVIES,
  CHRISTMAS_SUBTITLE_CHOICES,
  CHRISTMAS_TASTES,
  CHRISTMAS_WHO,
  MAX_CHRISTMAS_SCORE,
  drawChristmasMovies,
  movieWeight,
  passesChristmasHardFilters,
  scoreChristmasMovie,
  scoreChristmasMovies,
  type ChristmasAnswers,
  type ChristmasMovie,
} from "./christmasMovies";
import { getChristmasQuestions } from "./christmasQuiz";

const BASE_ANSWERS: ChristmasAnswers = {
  who: "一个人",
  mood: "暖心治愈",
  christmas_level: "越浓越好",
  era: "2000后",
  taste: "大众爆米花",
  non_english: "可以",
};

let nextId = 0;

function movie(overrides: Partial<ChristmasMovie> = {}): ChristmasMovie {
  nextId += 1;
  return {
    rank: nextId,
    title: `Movie ${nextId}`,
    year: 2000,
    imdb_id: `tt${String(nextId).padStart(7, "0")}`,
    who: ["一个人"],
    mood: ["暖心治愈"],
    mood_primary: "暖心治愈",
    christmas_level: "越浓越好",
    kid_safe: true,
    era: "2000后",
    taste: "大众爆米花",
    animation: false,
    non_english: false,
    imdb_rating: 7,
    imdb_votes: 1000,
    list_count: 1,
    ...overrides,
  };
}

function lcg(seed = 123456789) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe("Christmas movie data", () => {
  it("loads all 100 films in rank order with valid tag values", () => {
    expect(CHRISTMAS_MOVIES).toHaveLength(100);
    expect(new Set(CHRISTMAS_MOVIES.map((item) => item.imdb_id)).size).toBe(100);

    CHRISTMAS_MOVIES.forEach((item, index) => {
      expect(item.rank).toBe(index + 1);
      expect(item.who.length).toBeGreaterThan(0);
      expect(item.who.every((value) => CHRISTMAS_WHO.includes(value))).toBe(true);
      expect(item.mood.length).toBeGreaterThanOrEqual(1);
      expect(item.mood.length).toBeLessThanOrEqual(2);
      expect(item.mood.every((value) => CHRISTMAS_MOODS.includes(value))).toBe(true);
      expect(item.mood_primary).toBe(item.mood[0]);
      expect(CHRISTMAS_LEVELS).toContain(item.christmas_level);
      expect(CHRISTMAS_ERA_ANSWERS.slice(0, 3)).toContain(item.era);
      expect(CHRISTMAS_TASTES).toContain(item.taste);
      expect(typeof item.kid_safe).toBe("boolean");
      expect(typeof item.animation).toBe("boolean");
      expect(typeof item.non_english).toBe("boolean");
    });
  });

  it("treats a missing list_count as 1", () => {
    const nightBefore = CHRISTMAS_MOVIES.find(
      (item) => item.title === "The Night Before" && item.year === 2015,
    );
    const wonderfulLife = CHRISTMAS_MOVIES.find(
      (item) => item.title === "It's a Wonderful Life",
    );

    expect(nightBefore?.list_count).toBeNull();
    expect(nightBefore && movieWeight(nightBefore)).toBe(1);
    expect(wonderfulLife && movieWeight(wonderfulLife)).toBe(12);
    expect(CHRISTMAS_MOVIES.filter((item) => item.list_count === null)).toHaveLength(20);
  });
});

describe("Christmas quiz questions", () => {
  it("uses the exact Chinese prompts and option labels for its five questions", () => {
    const questions = getChristmasQuestions("zh");

    expect(questions.map((question) => question.id)).toEqual([
      "who",
      "mood",
      "christmas_level",
      "era",
      "taste",
    ]);
    expect(questions.map((question) => question.prompt)).toEqual([
      "今晚和谁一起看？",
      "想要什么感觉？",
      "圣诞味要多浓？",
      "新片还是老片？",
      "你的口味偏哪边？",
    ]);
    expect(questions.map((question) => question.options.map((option) => option.label))).toEqual([
      ["一个人", "和对象", "和家人（有小孩）", "和朋友"],
      ["暖心治愈", "笑到停不下", "心跳刺激", "有点心酸"],
      ["越浓越好", "有节日氛围就行", "圣诞只是背景"],
      [
        "黑白老片也想看（1970前）",
        "八九十年代的童年味（1970-1999）",
        "最好是 2000 年后（2000后）",
        "无所谓",
      ],
      ["大众爆米花", "有口碑不烧脑", "文艺烧脑的"],
    ]);
    expect(questions.map((question) => question.options.map((option) => option.value))).toEqual([
      ["一个人", "和对象", "和家人（有小孩）", "和朋友"],
      ["暖心治愈", "笑到停不下", "心跳刺激", "有点心酸"],
      ["越浓越好", "有节日氛围就行", "圣诞只是背景"],
      ["1970前", "1970-1999", "2000后", "无所谓"],
      ["大众爆米花", "有口碑不烧脑", "文艺烧脑的"],
    ]);
  });

  it("asks about subtitles only in English while keeping canonical values", () => {
    const zh = getChristmasQuestions("zh");
    const en = getChristmasQuestions("en");

    expect(zh.map((question) => question.id)).not.toContain("non_english");
    expect(en.map((question) => question.id)).toEqual([
      ...zh.map((question) => question.id),
      "non_english",
    ]);
    expect(en.slice(0, zh.length).map((question) =>
      question.options.map((option) => option.value),
    )).toEqual(
      zh.map((question) => question.options.map((option) => option.value)),
    );
    expect(en[5].prompt).toBe("Are subtitles okay?");
    expect(en[5].options.map((option) => option.value)).toEqual(["可以", "最好不要"]);
    expect(en[5].options.map((option) => option.label)).toEqual([
      "That's fine",
      "Better not",
    ]);
    expect(en[0].options[0].label).toBe("Alone");
    expect(en[3].options[2].label).toBe("Prefer 2000 or later (2000+)");
  });
});

describe("Christmas movie scoring", () => {
  const elf = CHRISTMAS_MOVIES.find((item) => item.title === "Elf")!;
  const dieHard = CHRISTMAS_MOVIES.find((item) => item.title === "Die Hard")!;

  it("awards every dimension for a full match", () => {
    expect(
      scoreChristmasMovie(elf, {
        who: "和家人（有小孩）",
        mood: "笑到停不下",
        christmas_level: "越浓越好",
        era: "2000后",
        taste: "大众爆米花",
        non_english: "最好不要",
      }),
    ).toBe(7);
  });

  it("scores dimensions independently", () => {
    expect(
      scoreChristmasMovie(dieHard, {
        who: "和朋友",
        mood: "暖心治愈",
        christmas_level: "越浓越好",
        era: "1970-1999",
        taste: "有口碑不烧脑",
        non_english: "可以",
      }),
    ).toBe(3);
  });

  it("gives every film the era point when the answer is 无所谓", () => {
    const withNeutralEra = scoreChristmasMovie(elf, {
      ...BASE_ANSWERS,
      who: "和家人（有小孩）",
      mood: "笑到停不下",
      era: "无所谓",
    });
    const withMismatchedEra = scoreChristmasMovie(elf, {
      ...BASE_ANSWERS,
      who: "和家人（有小孩）",
      mood: "笑到停不下",
      era: "1970前",
    });

    expect(withNeutralEra).toBe(7);
    expect(withMismatchedEra).toBe(6);
  });

  it("hard-filters family-with-kids to kid-safe films and no-subtitle to English films", () => {
    const answers: ChristmasAnswers = {
      ...BASE_ANSWERS,
      who: "和家人（有小孩）",
      non_english: "最好不要",
    };
    const scored = scoreChristmasMovies(CHRISTMAS_MOVIES, answers);

    expect(scored).toHaveLength(46);
    expect(scored.every(({ movie }) => movie.kid_safe && !movie.non_english)).toBe(true);
    expect(
      scored.every(({ movie }) =>
        passesChristmasHardFilters(movie, answers),
      ),
    ).toBe(true);
  });

  it("never produces an empty pool or a score above 7 across all 1152 answer combinations", () => {
    for (const who of CHRISTMAS_WHO) {
      for (const mood of CHRISTMAS_MOODS) {
        for (const christmas_level of CHRISTMAS_LEVELS) {
          for (const era of CHRISTMAS_ERA_ANSWERS) {
            for (const taste of CHRISTMAS_TASTES) {
              for (const non_english of CHRISTMAS_SUBTITLE_CHOICES) {
                const answers: ChristmasAnswers = {
                  who,
                  mood,
                  christmas_level,
                  era,
                  taste,
                  non_english,
                };
                const scored = scoreChristmasMovies(CHRISTMAS_MOVIES, answers);
                expect(scored.length).toBeGreaterThan(0);
                expect(scored.every(({ score }) => score >= 0 && score <= MAX_CHRISTMAS_SCORE)).toBe(
                  true,
                );

                const draw = drawChristmasMovies(CHRISTMAS_MOVIES, answers, [], () => 0.42);
                expect(draw.status).toBe("ok");
                if (draw.status !== "ok") continue;
                const max = Math.max(...scored.map(({ score }) => score));
                expect(draw.main.score).toBe(max);
                expect(draw.backups).toHaveLength(2);
                const ids = [draw.main, ...draw.backups].map(({ movie }) => movie.imdb_id);
                expect(new Set(ids).size).toBe(3);
              }
            }
          }
        }
      }
    }
  });
});

describe("weighted drawing and backups", () => {
  it("draws the main pick proportionally to list_count instead of taking rank 1", () => {
    const first = movie({ rank: 1, list_count: 1 });
    const second = movie({ rank: 2, list_count: 3 });
    const third = movie({ rank: 3, list_count: 8 });

    const atZero = drawChristmasMovies([first, second, third], BASE_ANSWERS, [], () => 0);
    const atQuarter = drawChristmasMovies([first, second, third], BASE_ANSWERS, [], () => 0.3);
    const atHalf = drawChristmasMovies([first, second, third], BASE_ANSWERS, [], () => 0.5);

    expect(atZero.status === "ok" && atZero.main.movie.imdb_id).toBe(first.imdb_id);
    expect(atQuarter.status === "ok" && atQuarter.main.movie.imdb_id).toBe(second.imdb_id);
    expect(atHalf.status === "ok" && atHalf.main.movie.imdb_id).toBe(third.imdb_id);
  });

  it("uses weight 1 for a null list_count", () => {
    const emptyCount = movie({ list_count: null });
    const singleCount = movie({ list_count: 1 });

    const low = drawChristmasMovies([emptyCount, singleCount], BASE_ANSWERS, [], () => 0.49);
    const high = drawChristmasMovies([emptyCount, singleCount], BASE_ANSWERS, [], () => 0.5);

    expect(low.status === "ok" && low.main.movie.imdb_id).toBe(emptyCount.imdb_id);
    expect(high.status === "ok" && high.main.movie.imdb_id).toBe(singleCount.imdb_id);
  });

  it("prefers backups with a different primary mood, even if a same-mood film scores higher", () => {
    const main = movie({
      mood: ["暖心治愈"],
      mood_primary: "暖心治愈",
      rank: 1,
      list_count: 1,
    });
    const sameMoodTop = movie({
      mood: ["暖心治愈"],
      mood_primary: "暖心治愈",
      rank: 2,
      list_count: 1,
    });
    const laughs = movie({
      mood: ["笑到停不下", "暖心治愈"],
      mood_primary: "笑到停不下",
      christmas_level: "有节日氛围就行",
      rank: 3,
      list_count: 1,
    });
    const thrill = movie({
      mood: ["心跳刺激"],
      mood_primary: "心跳刺激",
      christmas_level: "有节日氛围就行",
      taste: "有口碑不烧脑",
      rank: 4,
      list_count: 1,
    });
    const bittersweet = movie({
      mood: ["有点心酸", "暖心治愈"],
      mood_primary: "有点心酸",
      christmas_level: "有节日氛围就行",
      rank: 5,
      list_count: 1,
    });

    // sameMoodTop: 7, main: 7, laughs: 6, thrill: 2, bittersweet: 6
    const draw = drawChristmasMovies(
      [main, sameMoodTop, laughs, thrill, bittersweet],
      BASE_ANSWERS,
      [],
      () => 0,
    );

    expect(draw.status).toBe("ok");
    if (draw.status !== "ok") return;
    expect(draw.main.score).toBe(7);
    expect(draw.backups.map(({ movie }) => movie.mood_primary)).toEqual([
      "笑到停不下",
      "有点心酸",
    ]);
    expect(draw.backups.map(({ movie }) => movie.imdb_id)).toEqual([
      laughs.imdb_id,
      bittersweet.imdb_id,
    ]);
  });

  it("relaxes the mood preference only when distinct primary moods run out", () => {
    const main = movie({ mood_primary: "暖心治愈" });
    const sameMood = movie({ mood_primary: "暖心治愈" });
    const different = movie({
      mood: ["笑到停不下"],
      mood_primary: "笑到停不下",
      christmas_level: "有节日氛围就行",
      taste: "有口碑不烧脑",
    });
    const sameMoodAgain = movie({
      mood_primary: "暖心治愈",
      christmas_level: "有节日氛围就行",
    });

    const draw = drawChristmasMovies(
      [main, sameMood, different, sameMoodAgain],
      BASE_ANSWERS,
      [],
      () => 0,
    );

    expect(draw.status).toBe("ok");
    if (draw.status !== "ok") return;
    expect(draw.main.movie.imdb_id).toBe(main.imdb_id);
    expect(draw.backups[0].movie.imdb_id).toBe(different.imdb_id);
    expect(draw.backups[1].movie.imdb_id).toBe(sameMood.imdb_id);
  });

  it("uses weighted random draws among tied backup candidates", () => {
    const main = movie({ mood_primary: "暖心治愈" });
    const light = movie({
      mood: ["笑到停不下"],
      mood_primary: "笑到停不下",
      christmas_level: "有节日氛围就行",
      list_count: 1,
    });
    const heavy = movie({
      mood: ["笑到停不下"],
      mood_primary: "笑到停不下",
      christmas_level: "有节日氛围就行",
      list_count: 3,
    });
    const otherMood = movie({
      mood: ["心跳刺激"],
      mood_primary: "心跳刺激",
      christmas_level: "有节日氛围就行",
      list_count: 1,
    });

    // rng 0.3: after the main draw (top tier alone), 0.3 * 4 = 1.2 picks heavy
    // over light in the 笑到停不下 tie. Then 0.3 picks the remaining mood.
    const draw = drawChristmasMovies(
      [main, light, heavy, otherMood],
      BASE_ANSWERS,
      [],
      () => 0.3,
    );

    expect(draw.status).toBe("ok");
    if (draw.status !== "ok") return;
    expect(draw.backups.map(({ movie }) => movie.imdb_id)).toEqual([
      heavy.imdb_id,
      otherMood.imdb_id,
    ]);
  });
});

describe("rerolls and round exhaustion", () => {
  const answers: ChristmasAnswers = {
    who: "和家人（有小孩）",
    mood: "笑到停不下",
    christmas_level: "越浓越好",
    era: "2000后",
    taste: "大众爆米花",
    non_english: "最好不要",
  };

  it("never repeats a film in a round and reports exhaustion once every eligible film has appeared", () => {
    const rng = lcg(20261224);
    const seen: string[] = [];
    const shown = new Set<string>();
    let draws = 0;
    let finalPoolSize = 0;

    for (;;) {
      const result = drawChristmasMovies(CHRISTMAS_MOVIES, answers, seen, rng);
      if (result.status === "exhausted") {
        expect(result.poolSize).toBe(finalPoolSize);
        expect(result.recommendedCount).toBe(finalPoolSize);
        expect(result.seenIds).toHaveLength(finalPoolSize);
        break;
      }

      draws += 1;
      finalPoolSize = result.poolSize;
      const picked = [result.main, ...result.backups];
      expect(picked.length).toBeGreaterThanOrEqual(1);
      expect(picked.length).toBeLessThanOrEqual(3);

      for (const { movie: item } of picked) {
        expect(shown.has(item.imdb_id)).toBe(false);
        expect(item.kid_safe).toBe(true);
        expect(item.non_english).toBe(false);
        shown.add(item.imdb_id);
      }

      expect(result.seenIds).toHaveLength(shown.size);
      expect(result.recommendedCount).toBe(shown.size);
      expect(result.roundComplete).toBe(shown.size === result.poolSize);
      if (result.roundComplete) {
        expect(draws).toBeGreaterThan(1);
      }
      seen.push(...picked.map(({ movie: item }) => item.imdb_id));
      expect(seen).toHaveLength(shown.size);
    }

    expect(finalPoolSize).toBe(46);
    expect(shown.size).toBe(46);
    expect(draws).toBeGreaterThan(15);
    expect(draws).toBeLessThanOrEqual(46);
  });

  it("returns exhausted when every eligible film was already shown", () => {
    const eligible = CHRISTMAS_MOVIES.filter((item) =>
      passesChristmasHardFilters(item, answers),
    );
    const first = drawChristmasMovies(CHRISTMAS_MOVIES, answers, [], () => 0.2);
    expect(first.status).toBe("ok");
    if (first.status !== "ok") return;

    const exhausted = drawChristmasMovies(
      CHRISTMAS_MOVIES,
      answers,
      eligible.map((item) => item.imdb_id),
      () => 0.2,
    );
    expect(exhausted).toEqual({
      status: "exhausted",
      poolSize: eligible.length,
      recommendedCount: eligible.length,
      seenIds: eligible.map((item) => item.imdb_id),
    });
  });

  it("returns a single backup when only two unseen films remain", () => {
    const eligible = CHRISTMAS_MOVIES.filter((item) =>
      passesChristmasHardFilters(item, answers),
    );
    const seen = eligible.slice(2).map((item) => item.imdb_id);
    const draw = drawChristmasMovies(CHRISTMAS_MOVIES, answers, seen, () => 0.5);

    expect(draw.status).toBe("ok");
    if (draw.status !== "ok") return;
    expect(draw.backups).toHaveLength(1);
    expect(draw.roundComplete).toBe(true);
    expect(draw.unseenRemaining).toBe(0);
    expect(draw.seenIds).toHaveLength(eligible.length);
  });
});