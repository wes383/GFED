import { describe, expect, it } from "vitest";
import { pageHref, paginationItems } from "./pagination";

describe("paginationItems", () => {
  it("returns nothing when there is only one page", () => {
    expect(paginationItems(1, 1)).toEqual([]);
    expect(paginationItems(1, 0)).toEqual([]);
  });

  it("lists every page when the total fits", () => {
    expect(paginationItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(paginationItems(7, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("keeps the opening pages in reach near the start", () => {
    expect(paginationItems(1, 412)).toEqual([1, 2, 3, 4, 5, "ellipsis", 412]);
    expect(paginationItems(4, 412)).toEqual([1, 2, 3, 4, 5, "ellipsis", 412]);
  });

  it("keeps the closing pages in reach near the end", () => {
    expect(paginationItems(409, 412)).toEqual([
      1,
      "ellipsis",
      408,
      409,
      410,
      411,
      412,
    ]);
    expect(paginationItems(412, 412)).toEqual([
      1,
      "ellipsis",
      408,
      409,
      410,
      411,
      412,
    ]);
  });

  it("centres the window on the current page in the middle", () => {
    expect(paginationItems(5, 412)).toEqual([
      1,
      "ellipsis",
      4,
      5,
      6,
      "ellipsis",
      412,
    ]);
    expect(paginationItems(200, 412)).toEqual([
      1,
      "ellipsis",
      199,
      200,
      201,
      "ellipsis",
      412,
    ]);
    expect(paginationItems(408, 412)).toEqual([
      1,
      "ellipsis",
      407,
      408,
      409,
      "ellipsis",
      412,
    ]);
  });
});

describe("pageHref", () => {
  it("keeps filter params, including repeated values, and sets the page", () => {
    expect(
      pageHref(
        "/movies",
        {
          genre: ["Crime", "Thriller"],
          page: "3",
          q: "dune",
          empty: undefined,
        },
        4,
      ),
    ).toBe("/movies?genre=Crime&genre=Thriller&page=4&q=dune");
  });

  it("drops empty values and encodes reserved characters", () => {
    expect(pageHref("/search", { q: "a&b", page: "" }, 2)).toBe(
      "/search?q=a%26b&page=2",
    );
  });
});
