import { describe, expect, it } from "vitest";
import { LISTS, resolveListEditionMeta } from "./lists";

describe("resolveListEditionMeta", () => {
  it("formats ranges from live editions, stripping month suffixes", () => {
    const meta = LISTS[0];
    expect(
      resolveListEditionMeta(meta, {
        first_edition: "2006-03",
        last_edition: "2027",
        editions_count: 22,
      }),
    ).toEqual({ editions: 22, yearRange: "2006 – 2027" });
  });

  it("collapses identical first and last years to a single year", () => {
    const single = LISTS.find((item) => item.slug === "bbc-21st-century-100")!;
    expect(
      resolveListEditionMeta(single, {
        first_edition: "2016",
        last_edition: "2016",
        editions_count: 1,
      }),
    ).toEqual({ editions: 1, yearRange: "2016" });
  });

  it("falls back to static values when catalog data is missing or malformed", () => {
    const meta = LISTS[0];
    expect(resolveListEditionMeta(meta, null)).toEqual({
      editions: meta.editions,
      yearRange: meta.yearRange,
    });
    expect(
      resolveListEditionMeta(meta, {
        first_edition: null,
        last_edition: "2027",
        editions_count: 0,
      }),
    ).toEqual({ editions: meta.editions, yearRange: meta.yearRange });
  });

  it("matches current static metadata against live-shaped values", () => {
    for (const list of LISTS) {
      const resolved = resolveListEditionMeta(list, {
        first_edition: list.yearRange.match(/\d{4}/)?.[0] ?? null,
        last_edition:
          list.yearRange.match(/(\d{4})$/g)?.[0] ?? null,
        editions_count: list.editions,
      });
      expect(resolved).toEqual({
        editions: list.editions,
        yearRange: list.yearRange,
      });
    }
  });
});
