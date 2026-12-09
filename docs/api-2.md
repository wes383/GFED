# API 用法

四个只读接口，全部返回 `application/json; charset=utf-8`。

```
Base URL   https://fxorvldvwsivvlrovxqx.supabase.co/functions/v1/api
```

## 鉴权

每个请求都必须带 key，三种传法任选其一：

```bash
-H "x-api-key: <你的 key>"          # 推荐，语义清晰
-H "apikey: <你的 key>"              # 与 Supabase SDK 习惯一致
-H "Authorization: Bearer <你的 key>"
```

有效的 key 有两种：调用方自己的 `API_KEY`（由项目管理员在 `supabase secrets` 里设定），或项目的 anon key。两者权限相同，都是只读。

缺 key 或 key 错误：

```json
HTTP/1.1 401 Unauthorized
{"error": "missing or invalid API key", "status": 401}
```

## 1. 影片档案

```
GET /movies/{imdb_id}
```

一部影片的全部身份信息、获奖记录，以及它在每一个榜单每一个版本上的排名。

| 参数      | 位置 | 说明                                  |
| --------- | ---- | ------------------------------------- |
| `imdb_id` | path | IMDb id，形如 `tt0033467`，7–9 位数字 |

```bash
curl -H "x-api-key: $KEY" "$BASE/movies/tt0033467"
```

### 响应

```json
{
  "imdb_id": "tt0033467",
  "title": "Citizen Kane",
  "title_aliases": [],
  "year": 1941,
  "director": "Orson Welles",
  "runtime_min": 119,
  "countries": ["USA"],
  "awards": [
    {
      "body": "oscar",
      "body_name": "Academy Awards",
      "kind": "award",
      "year": 1942,
      "ceremony": 14,
      "category": "Writing (Original Screenplay)",
      "recipient": "Herman J. Mankiewicz, Orson Welles"
    }
  ],
  "awards_count": 2,
  "award_bodies": ["nyfcc_awards", "oscar"],
  "rankings": [
    {
      "list_slug": "sight-and-sound-critics",
      "list_title": "Sight & Sound Critics' Poll",
      "publisher": "BFI",
      "edition": "2022",
      "rank": 3,
      "tied": false,
      "section": null,
      "prev_rank": null,
      "status": null,
      "points": null
    }
  ],
  "lists_count": 35,
  "best_rank": 1
}
```

| 字段                              | 说明                                                                                                                                  |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `title`                           | 规范化后的片名。同一部片在不同榜单有多种写法时取出现最多的那个                                                                        |
| `title_aliases`                   | 其余写法，用于搜索命中（如 `Singin' in the Rain` 的弯引号变体）                                                                       |
| `year`                            | 上映年，**只来自榜单文件**。约 8,700 部影片仅在奖项数据中出现（源文件只有颁奖年），这些影片为 `null`，别拿 `awards[].year` 当上映年用 |
| `countries`                       | 归一后的国家名数组，港澳台为 `"Hong Kong, China"` / `"Taiwan, China"` / `"Macao, China"`                                              |
| `awards`                          | 按年份倒序。**只含获奖，不含提名**（源数据本身如此）                                                                                  |
| `awards[].kind`                   | `award`（评奖）或 `festival`（电影节）                                                                                                |
| `awards[].recipient`              | 领奖人/公司。类别是最佳影片时这里是制片人，不等于影片名                                                                               |
| `award_bodies`                    | 去重后的奖项机构 slug，适合做「拿过哪几个奖」的徽章展示                                                                               |
| `rankings`                        | 按榜单 slug、版本倒序。同一部片在 TSPDT 的 21 个年度版本里会有 21 条                                                                  |
| `rankings[].tied`                 | `true` 表示并列名次                                                                                                                   |
| `rankings[].section`              | 分段信息，如 Sight & Sound 1952 的 `top` / `runner-up`                                                                                |
| `rankings[].points`               | 加权票分，目前只有 `nscf-top3` 有值                                                                                                   |
| `rankings[].prev_rank` / `status` | 上一版名次与进出榜标记，目前只有 `tspdt-1001-2500` 有值                                                                               |
| `best_rank`                       | 所有榜单里的最好名次，没有排名时为 `null`                                                                                             |

## 2. 榜单详情

```
GET /lists/{slug}?edition=2026&limit=100&offset=0
```

一个榜单的某个版本，带分页。

| 参数      | 位置  | 默认     | 说明                                 |
| --------- | ----- | -------- | ------------------------------------ |
| `slug`    | path  | —        | 榜单标识，见下表                     |
| `edition` | query | 最新版本 | 版本号，如 `2026`、`2006-03`、`2022` |
| `limit`   | query | 100      | 每页条数，1–500，超出自动截断        |
| `offset`  | query | 0        | 偏移量                               |

```bash
curl -H "x-api-key: $KEY" "$BASE/lists/sight-and-sound-critics?edition=2022&limit=3"
```

```json
{
  "slug": "sight-and-sound-critics",
  "edition": "2022",
  "title": "Sight & Sound Critics' Poll",
  "publisher": "BFI",
  "entry_count": 264,
  "available_editions": [
    "2022",
    "2012",
    "2002",
    "1992",
    "1982",
    "1972",
    "1962",
    "1952"
  ],
  "total": 264,
  "limit": 3,
  "offset": 0,
  "entries": [
    {
      "rank": 1,
      "tied": false,
      "section": null,
      "points": null,
      "movie": {
        "imdb_id": "tt0073198",
        "title": "Jeanne Dielman, 23 quai du Commerce, 1080 Bruxelles",
        "year": 1975,
        "director": "Chantal Akerman",
        "countries": ["Belgium", "France"],
        "runtime_min": 201
      }
    }
  ]
}
```

`available_editions` 可以直接喂给前端做年份切换器。`total` 是该版本总条数，不是本页条数。

### 可用的 slug

| slug                        | 榜单                                | 版本数 | 年份范围       |
| --------------------------- | ----------------------------------- | ------ | -------------- |
| `tspdt-1000`                | TSPDT 1000 Greatest Films           | 21     | 2006-03 … 2026 |
| `tspdt-1001-2500`           | TSPDT Greatest Films 1001–2500      | 1      | 2026           |
| `tspdt-21st-century`        | TSPDT 21st Century's Most Acclaimed | 19     | 2008 … 2026    |
| `sight-and-sound-critics`   | Sight & Sound 影评人票选            | 8      | 1952 … 2022    |
| `sight-and-sound-directors` | Sight & Sound 导演票选              | 4      | 1992 … 2022    |
| `sight-and-sound-annual`    | Sight & Sound 年度十佳              | 22     | 2005 … 2026    |
| `cahiers-top10`             | 电影手册年度十佳                    | 64     | 1951 … 2026    |
| `nscf-top3`                 | 美国影评人协会前三                  | 60     | 1966 … 2025    |
| `afi-100`                   | AFI 百年百大                        | 2      | 1998、2007     |

奖项机构的 slug 与榜单不同（如 `oscar`、`cannes_film_festival`、`golden_horse`），共 30 个，用 `/awards` 获取完整清单。

## 3. 奖项目录

```
GET /awards
```

全部 30 个奖项/电影节的元数据与规模，按获奖数倒序。用来构建奖项筛选器、或者先拿到合法的 `slug`。

```bash
curl -H "x-api-key: $KEY" "$BASE/awards"
```

```json
{
  "count": 30,
  "awards": [
    {
      "slug": "india_national_film_awards",
      "name": "National Film Awards (India)",
      "kind": "award",
      "country": "India",
      "wins_count": 2167,
      "categories_count": 145,
      "first_year": 1954,
      "last_year": 2026
    },
    {
      "slug": "oscar",
      "name": "Academy Awards",
      "kind": "award",
      "country": "USA",
      "wins_count": 1903,
      "categories_count": 34,
      "first_year": 1929,
      "last_year": 2026
    }
  ]
}
```

| 字段 | 说明 |
|---|---|
| `kind` | `award`（评奖）或 `festival`（电影节） |
| `country` | 奖项所属国家/地区 |
| `wins_count` | 该奖项的获奖记录条数（**不是影片数**，同一部片可获多个奖） |
| `categories_count` | 出现过的类目数，如奥斯卡 34 个 |
| `first_year` / `last_year` | 颁奖年份范围 |

## 4. 获奖名单

```
GET /awards/{slug}?year=1995&category=actor,directing&limit=100&offset=0
```

某个奖项的获奖记录，可按年份、类目过滤并分页。

| 参数 | 位置 | 默认 | 说明 |
|---|---|---|---|
| `slug` | path | — | 奖项 slug，取自 `/awards` 的返回。**带下划线**，如 `shanghai_international_film_festival` |
| `year` | query | 全部年份 | 四位颁奖年，非四位数字会被忽略 |
| `category` | query | 不过滤 | 类目关键词，**不区分大小写的子串匹配**。`director` 能匹配 `Directing`，`actor` 能匹配 `Actor in a Leading Role` 和 `Actor in a Supporting Role`。**可传多个**，见下 |
| `limit` | query | 100 | 每页条数，1–500 |
| `offset` | query | 0 | 偏移量 |

### 多类目

多个类目之间是 **OR** 关系（命中任一即返回），两种写法等价：

```bash
curl -H "x-api-key: $KEY" "$BASE/awards/oscar?category=actor,directing"
curl -H "x-api-key: $KEY" "$BASE/awards/oscar?category=actor&category=directing"
```

实测：`actor` 190 条 + `directing` 99 条，合并去重后 **289 条**。关键词首尾空格会被去掉，空值与空白值等同于「不过滤」。

`category` 是子串匹配而非精确匹配，所以「最佳影片」要写 `best picture`（源数据用词），不是「最佳影片」。`%` `_` 不具通配符含义，按普通字符处理。极少数类目名自身含逗号（如印度国家电影奖的 `Best Feature Film with Mass Appeal, Wholesome Entertainment and Aesthetic Value`），用片段 `mass appeal` 即可命中，不必写全名。

```bash
curl -H "x-api-key: $KEY" "$BASE/awards/oscar?year=1995&category=actor&limit=2"
```

```json
{
  "slug": "oscar",
  "name": "Academy Awards",
  "kind": "award",
  "country": "USA",
  "total": 2,
  "limit": 2,
  "offset": 0,
  "first_year": 1929,
  "last_year": 2026,
  "years": [2026, 2025, 2024, "..."],
  "categories": ["Actress in a Leading Role", "Actor in a Leading Role", "Best Picture", "..."],
  "wins": [
    {
      "year": 1995,
      "ceremony": 67,
      "category": "Actor in a Leading Role",
      "recipient": "Tom Hanks",
      "movie": { "imdb_id": "tt0109830", "title": "Forrest Gump" }
    },
    {
      "year": 1995,
      "ceremony": 67,
      "category": "Actor in a Supporting Role",
      "recipient": "Martin Landau",
      "movie": { "imdb_id": "tt0109707", "title": "Ed Wood" }
    }
  ]
}
```

`total` 是当前过滤条件下的总条数，`years` 和 `categories` 则是**该奖项的全量集合**（不受本次过滤影响），可以直接拿去做年份、类目的切换器，不必再请求一次。`categories` 按获奖数倒序，热门类目在前。

实测数字：奥斯卡全量 1,903 条 / 33 个类目，`category=actor` 190 条，`category=actor&year=1995` 2 条，`category=actor,directing` 289 条。

**只有获奖，没有提名**——源数据本身如此。`recipient` 是领奖人；类别为最佳影片时这里是制片人。极少数影片缺 IMDb id，此时 `movie` 只有 `title` 没有 `imdb_id`。

## 错误响应

统一格式 `{"error": "...", "status": N}`。

| 状态码 | 触发条件                   | 响应                                  |
| ------ | -------------------------- | ------------------------------------- |
| 400    | `imdb_id` 不是 `tt\d{7,9}` | `imdb_id must look like tt0033467`    |
| 400    | slug 含非法字符            | `invalid list slug` / `invalid award slug` |
| 401    | 缺 key 或 key 不匹配       | `missing or invalid API key`          |
| 404    | 影片不存在                 | `movie not found`                     |
| 404    | 榜单不存在                 | `list not found`                      |
| 404    | 榜单存在但没有该版本       | `list tspdt-1000 has no edition 2020` |
| 404    | 奖项不存在                 | `award not found`                     |
| 405    | 非 GET / OPTIONS           | `method not allowed`                  |
| 500    | 数据库查询异常             | `internal error`                      |

注意 404 与 400 的区别：格式合法但查不到是 404，格式本身不合法是 400。slug 允许小写字母、数字、`-` 和 `_`，所以带下划线的奖项 slug 能正常访问，但大写字母会被拒。

## 缓存与限制

- 响应头 `Cache-Control: public, max-age=300`，浏览器和 CDN 会缓存 5 分钟。数据是静态的，调大也没问题。
- 没有请求频率限制，key 泄露就 `supabase secrets set API_KEY=新值` 换掉。
- `Access-Control-Allow-Origin: *`，浏览器可直接跨域调用，预检放行 `content-type, apikey, x-api-key, authorization`。

## 绕过 Edge Function

两个接口本质是数据库函数，PostgREST 也直接暴露，用 anon key 即可（不需要部署函数）：

```bash
curl -X POST "https://fxorvldvwsivvlrovxqx.supabase.co/rest/v1/rpc/movie_profile" \
  -H "apikey: <anon key>" -H "content-type: application/json" \
  -d '{"p_imdb_id":"tt0033467"}'
```

路径绕一点，返回的 JSON 与上面完全一致。适合临时调试或不想部署 functions 的场景。
