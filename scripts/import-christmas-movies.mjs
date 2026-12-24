import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const csvPath = path.join(root, "src/data/christmas-movies.csv");
const jsonPath = path.join(root, "src/data/christmas-movies.json");

const EXPECTED_HEADERS = [
  "rank",
  "title",
  "year",
  "imdb_id",
  "who",
  "mood",
  "mood_primary",
  "christmas_level",
  "kid_safe",
  "era",
  "taste",
  "animation",
  "non_english",
  "imdb_rating",
  "imdb_votes",
  "list_count",
];

const WHO = new Set(["一个人", "和对象", "和家人（有小孩）", "和朋友"]);
const MOODS = new Set(["暖心治愈", "笑到停不下", "心跳刺激", "有点心酸"]);
const LEVELS = new Set(["越浓越好", "有节日氛围就行", "圣诞只是背景"]);
const ERAS = new Set(["1970前", "1970-1999", "2000后"]);
const TASTES = new Set(["大众爆米花", "有口碑不烧脑", "文艺烧脑的"]);

function parseCsv(input) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];

    if (quoted) {
      if (char === '"' && input[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const csv = fs.readFileSync(csvPath, "utf8").replace(/^\uFEFF/, "");
const [headers, ...records] = parseCsv(csv);
assert(
  headers.join(",") === EXPECTED_HEADERS.join(","),
  `Unexpected CSV headers: ${headers.join(",")}`,
);

const movies = records
  .filter((record) => record.some((value) => value.trim() !== ""))
  .map((record, index) => {
    assert(
      record.length === EXPECTED_HEADERS.length,
      `Row ${index + 2} has ${record.length} columns, expected ${EXPECTED_HEADERS.length}`,
    );

    const raw = Object.fromEntries(
      EXPECTED_HEADERS.map((header, column) => [header, record[column].trim()]),
    );
    const who = raw.who.split("; ").filter(Boolean);
    const mood = raw.mood.split("; ").filter(Boolean);
    const listCount =
      raw.list_count === "" ? null : Number.parseInt(raw.list_count, 10);

    assert(who.length > 0 && who.every((value) => WHO.has(value)), `${raw.title}: invalid who`);
    assert(
      mood.length >= 1 && mood.length <= 2 && mood.every((value) => MOODS.has(value)),
      `${raw.title}: invalid mood`,
    );
    assert(mood[0] === raw.mood_primary, `${raw.title}: mood_primary must be the first mood`);
    assert(LEVELS.has(raw.christmas_level), `${raw.title}: invalid christmas_level`);
    assert(raw.kid_safe === "是" || raw.kid_safe === "否", `${raw.title}: invalid kid_safe`);
    assert(ERAS.has(raw.era), `${raw.title}: invalid era`);
    assert(TASTES.has(raw.taste), `${raw.title}: invalid taste`);
    assert(raw.animation === "是" || raw.animation === "否", `${raw.title}: invalid animation`);
    assert(raw.non_english === "是" || raw.non_english === "否", `${raw.title}: invalid non_english`);
    assert(
      listCount === null || (Number.isInteger(listCount) && listCount > 0),
      `${raw.title}: invalid list_count`,
    );

    return {
      rank: Number.parseInt(raw.rank, 10),
      title: raw.title,
      year: Number.parseInt(raw.year, 10),
      imdb_id: raw.imdb_id,
      who,
      mood,
      mood_primary: raw.mood_primary,
      christmas_level: raw.christmas_level,
      kid_safe: raw.kid_safe === "是",
      era: raw.era,
      taste: raw.taste,
      animation: raw.animation === "是",
      non_english: raw.non_english === "是",
      imdb_rating: Number.parseFloat(raw.imdb_rating),
      imdb_votes: Number.parseInt(raw.imdb_votes, 10),
      list_count: listCount,
    };
  });

assert(movies.length === 100, `Expected 100 movies, found ${movies.length}`);
assert(
  movies.every((movie, index) => movie.rank === index + 1),
  "Ranks must be contiguous from 1 to 100",
);
assert(
  new Set(movies.map((movie) => movie.imdb_id)).size === movies.length,
  "IMDb IDs must be unique",
);

fs.writeFileSync(jsonPath, `${JSON.stringify(movies, null, 2)}\n`, "utf8");
console.log(`Wrote ${movies.length} movies to ${path.relative(root, jsonPath)}`);