import type { Locale } from "./prefs";

/**
 * Frozen copies of the GFED scoring methodology.
 *
 * Every string, weight and table below is literal data captured on
 * 2026-12-16. Nothing here imports score.ts, awardWeights.ts, lists.ts or
 * the live i18n dictionary, so the snapshot page stays exactly as published
 * after the live algorithm changes. To publish a newer edition, add another
 * snapshot module and route rather than editing this one.
 */

export interface ScoringSnapshotCopy {
  title: string;
  edition: string;
  intro: string;
  aboutLink: string;
  scoreTitle: string;
  scoreLead: string;
  audienceTitle: string;
  audienceAside: string;
  audienceBody: string;
  criticTitle: string;
  criticAside: string;
  criticBody: string;
  sourceHeader: string;
  meanHeader: string;
  weightHeader: string;
  votesHeader: string;
  shrinkTitle: string;
  shrinkBody: string;
  shrinkFormula: string;
  acclaimTitle: string;
  bonusAside: string;
  acclaimBody: string;
  acclaimFormula: string;
  acclaimRule: string;
  conversionTitle: string;
  listsTitle: string;
  listsBody: string;
  listFormula: string;
  listsWeights: string;
  awardsTitle: string;
  awardsBody: string;
  awardFormula: string;
  awardTotalFormula: string;
  classesWeights: string;
  bodiesWeights: string;
  gradeTitle: string;
  gradeBody: string;
  gradeHeader: string;
  rangeHeader: string;
  noteCoverage: string;
  noteSources: string;
  noteUpdates: string;
}

type SourceRow = [label: string, mean: string, weight: string, votes: string];
type WeightRow = [label: string, weight: string];
type GradeRow = [grade: string, range: string];

export interface ScoringSnapshot {
  /** Date of the methodology this snapshot freezes. */
  version: string;
  copy: Record<Locale, ScoringSnapshotCopy>;
  audienceRows: Record<Locale, SourceRow[]>;
  criticRows: Record<Locale, SourceRow[]>;
  listRows: Record<Locale, WeightRow[]>;
  classRows: Record<Locale, WeightRow[]>;
  bodyRows: Record<Locale, WeightRow[]>;
  gradeRows: GradeRow[];
}

export const SCORING_SNAPSHOT_2026_12_16: ScoringSnapshot = {
  version: "2026-12-16",
  copy: {
    zh: {
      title: "GFED 评分算法快照",
      edition: "2026-12-16 版",
      intro: "本页固定记录 GFED 评分算法在 2026-12-16 时的说明与参数，供最佳处女作专题（数据收集于 2026-12-17）引用。本页内容不随后续调整变化。",
      aboutLink: "查看关于页的当前算法 →",
      scoreTitle: "评分算法",
      scoreLead: "GFED 综合评分为 0–100 分。观众与影评人的原始权重为 40% / 30%（4:3），归一化后约为观众 57%、影评人 43%，构成基础分；某个维度没有数据时，按其余维度归一。荣誉分作为加分项，最高加 8 分，总分封顶 100。",
      audienceTitle: "观众口碑",
      audienceAside: "原始权重 40%",
      audienceBody: "来自 IMDb、Letterboxd、TMDB、烂番茄观众、Trakt 与 Metacritic 用户评分。各来源先统一换算到 0–100，再按评价人数向该平台的常见均值收缩，最后按有效样本量加权平均：票数多的来源主导，票数少的自动让位。",
      criticTitle: "影评人口碑",
      criticAside: "原始权重 30%",
      criticBody: "来自 Metacritic 与烂番茄影评人，规则与观众口碑相同。两个来源的评论数量常常相差悬殊，因此按有效样本量 v / (v + m) 加权：评论多的来源主导，评论少的自动让位。",
      sourceHeader: "评分来源",
      meanHeader: "常见均值",
      weightHeader: "权重",
      votesHeader: "可信票数",
      shrinkTitle: "为什么要收缩",
      shrinkBody: "各平台的评价人数相差几个数量级：Metacritic 可能只有十几条影评，Letterboxd 可以有六百万人打分。收缩公式把每个来源向它自己的常见均值 μ 拉回，评价人数 v 越少、拉得越多；只有越过可信票数 m 之后，来源自身的分数才占主导。同时，来源的权重也按 v / (v + m) 缩小——票数不足的来源会淡出，而不是用一个「常见均值」把平均分往下拽。",
      shrinkFormula: "收缩后分数 = (v·s + m·μ) / (v + m)",
      acclaimTitle: "荣誉地位",
      bonusAside: "最高 +8 分",
      acclaimBody: "把影片在权威榜单上的名次与所获奖项折算成证据量 E，累加后经饱和曲线映射到 0–100。曲线是递减收益的：上榜与获奖越多，每一项新增的分数越少；证据量达到 0.5 时，荣誉分为 50 分。",
      acclaimFormula: "荣誉分 = 100 × E / (E + 0.5)",
      acclaimRule: "荣誉是加分项：总分 = 基础分 + 8% × 荣誉分，封顶 100。没有任何榜单与奖项记录的影片不加分，只要有一点记录就只会更高，不会低于完全没有记录的影片。若一部影片既没有观众口碑、也没有影评人口碑，即使有榜单与奖项记录，GFED 评分也留空——荣誉不单独构成评分。",
      conversionTitle: "榜单与奖项如何折算",
      listsTitle: "榜单",
      listsBody: "每个版本按版本内百分位计分：第 1 名满分，末位保留 15% 的底分，并列名次取该组的中位。同一榜单的多个年度版本合并计算，最新版占 70%，历版均值占其余部分。TSPDT 影史千佳与其 1001–2500 延伸榜按同一条 2500 名标尺计算。年度榜与 21 世纪限定榜单只覆盖特定时期，权重再乘以 50%，避免当代影片靠年代限定榜单抬高证据。汇总时榜单证据按 1.5 倍计入：榜单是影评人跨年代反复筛选的结果，而一次奖项横扫只反映某一年。",
      listFormula: "百分位 = 1 − (名次 + (并列人数 − 1) / 2 − 1) / 榜单规模",
      listsWeights: "各榜单权重",
      awardsTitle: "奖项",
      awardsBody: "按机构声望与类目轻重加权：最高奖权重最高，导演、剧本、表演次之，技术类与主题类较低。同一机构内多项获奖按「至少拿到其中一项」合并，贡献上限就是机构权重本身，因此类目多的机构不会无限抬高分数。各机构贡献相加得到原始和 R，再经 R / (R + 1) 整体饱和，避免多个机构的奖项线性叠加、压过榜单积累。未收录的机构按 0.20 计。",
      awardFormula: "机构贡献 = 机构权重 × (1 − ∏(1 − 类目权重))",
      awardTotalFormula: "奖项证据 = R / (R + 1)",
      classesWeights: "各类目权重",
      bodiesWeights: "各机构权重",
      gradeTitle: "评级与数据完整度",
      gradeBody: "综合分四舍五入为整数后，按下列区间折算成评级：",
      gradeHeader: "评级",
      rangeHeader: "综合分",
      noteCoverage: "评分板块右侧会标注数据完整度：三个维度齐备且评分来源充足为「数据完整」，只有两个维度为「数据较全」，其余为「数据有限」。",
      noteSources: "平台评分来自 MDBList 对各平台公开评分的聚合，榜单与奖项数据由 GFED 整理维护，可能存在疏漏或错误。",
      noteUpdates: "奖项与榜单数据通常每周更新。",
    },
    en: {
      title: "GFED scoring snapshot",
      edition: "2026-12-16 edition",
      intro: "This page records the GFED scoring algorithm, its description and weights, as it stood on 2026-12-16. It is the version referenced by the Best Directorial Debut topic (data collected on 2026-12-17). Nothing here changes with later updates.",
      aboutLink: "See the current algorithm on the About page →",
      scoreTitle: "How the score works",
      scoreLead: "The GFED score runs from 0 to 100. Audience and critics carry raw weights of 40% / 30% (a 4:3 ratio); after normalisation they form the base score at roughly 57% audience and 43% critics. If one side is missing, the base is re-weighted to the remaining side. Honours add a bonus of up to 8 points, and the total is capped at 100.",
      audienceTitle: "Audience",
      audienceAside: "Raw weight 40%",
      audienceBody: "From IMDb, Letterboxd, TMDB, Rotten Tomatoes audience, Trakt and Metacritic user ratings. Every source is rescaled to 0–100, pulled toward that platform's typical value according to how many people rated the film, and then averaged by effective sample size: the better-sampled source dominates and thin ones step back.",
      criticTitle: "Critics",
      criticAside: "Raw weight 30%",
      criticBody: "From Metacritic and the Rotten Tomatoes Tomatometer, under the same rule as the audience dimension. Their review counts often differ wildly, so they are weighted by effective sample size v / (v + m): the better-sampled source dominates and thin ones step back.",
      sourceHeader: "Rating source",
      meanHeader: "Typical mean",
      weightHeader: "Weight",
      votesHeader: "Votes to trust",
      shrinkTitle: "Why the sources are shrunk",
      shrinkBody: "Vote counts differ by orders of magnitude: Metacritic may have a dozen reviews where Letterboxd has six million ratings. The formula pulls each source toward its own typical value μ, and the fewer votes v there are, the harder it pulls. Only past the trust threshold m does a source's own score dominate. A source's weight is scaled by v / (v + m) as well, so a thin source fades out instead of dragging the average down with its typical value.",
      shrinkFormula: "shrunk score = (v·s + m·μ) / (v + m)",
      acclaimTitle: "Honours",
      bonusAside: "up to +8",
      acclaimBody: "List placements and awards are converted into evidence E, summed and mapped onto 0–100 through a saturating curve. The curve has diminishing returns: the more honours a film has, the less each additional one adds. At evidence 0.5 the honours score is 50.",
      acclaimFormula: "honours = 100 × E / (E + 0.5)",
      acclaimRule: "Honours are a bonus: total = base + 8% × honours, capped at 100. A film with no list placement and no award record gains nothing, and any record at all can only help — a film with a little recognition never ranks below one with none. When a film has neither audience nor critic ratings, the GFED score stays empty even if it has list placements or awards: honours never stand in as a score of their own.",
      conversionTitle: "How lists and awards are converted",
      listsTitle: "Lists",
      listsBody: "Every edition is scored by percentile within that edition: first place earns full marks, the last entry keeps a floor of 15%, and tied ranks take the middle of the group. Several editions of one list are combined, the newest counting for 70% and the average of all editions for the rest. TSPDT's 1,000 and its 1001–2500 extension share a single 2,500-place scale. Annual and 21st-century-only lists cover a narrow period, so their weights are multiplied by 50% to keep contemporary films from inflating their evidence against all-time lists. List evidence then counts 1.5 times in the total: lists are curated by critics across decades, while an award sweep reflects a single year.",
      listFormula: "percentile = 1 − (rank + (tie size − 1) / 2 − 1) / list size",
      listsWeights: "List weights",
      awardsTitle: "Awards",
      awardsBody: "Weighted by the standing of the body and the weight of the category: top prizes count most, then directing, writing and acting, with craft and thematic awards lower. Several wins from one body combine as the chance of taking at least one of them, capped at the body's own weight, so a body with many categories cannot inflate a score. Body contributions are summed into a raw total R, then saturated globally as R / (R + 1), so awards across many bodies cannot add linearly and outweigh accumulated list recognition. Bodies not listed here count as 0.20.",
      awardFormula: "body contribution = body weight × (1 − ∏(1 − category weight))",
      awardTotalFormula: "award evidence = R / (R + 1)",
      classesWeights: "Category weights",
      bodiesWeights: "Body weights",
      gradeTitle: "Grades and data coverage",
      gradeBody: "The total is rounded to a whole number, then converted to a grade by these ranges:",
      gradeHeader: "Grade",
      rangeHeader: "Score",
      noteCoverage: "The score panel labels its coverage: full data when all three dimensions are present and enough rating sources agree, partial data when only two dimensions exist, limited data otherwise.",
      noteSources: "Platform ratings come from MDBList's aggregation of public scores; list and award data is maintained by GFED and may contain errors or omissions.",
      noteUpdates: "Award and list data is refreshed weekly.",
    },
  },
  audienceRows: {
    zh: [
      ["IMDb", "68", "0.28", "10,000"],
      ["Letterboxd", "72", "0.24", "5,000"],
      ["TMDB", "66", "0.14", "2,000"],
      ["烂番茄观众", "70", "0.16", "5,000"],
      ["Trakt", "72", "0.10", "1,000"],
      ["Metacritic 用户", "72", "0.08", "200"],
    ],
    en: [
      ["IMDb", "68", "0.28", "10,000"],
      ["Letterboxd", "72", "0.24", "5,000"],
      ["TMDB", "66", "0.14", "2,000"],
      ["RT Audience", "70", "0.16", "5,000"],
      ["Trakt", "72", "0.10", "1,000"],
      ["Metacritic users", "72", "0.08", "200"],
    ],
  },
  criticRows: {
    zh: [
      ["Metacritic", "68", "0.50", "10"],
      ["烂番茄影评人", "72", "0.50", "20"],
    ],
    en: [
      ["Metacritic", "68", "0.50", "10"],
      ["Rotten Tomatoes", "72", "0.50", "20"],
    ],
  },
  listRows: {
    zh: [
      ["Sight & Sound 影评人票选", "1.20"],
      ["TSPDT 影史千佳", "1.10"],
      ["Sight & Sound 导演票选", "0.80"],
      ["AFI 百年百大", "0.50"],
      ["TSPDT 二十一世纪最受赞誉影片", "0.25"],
      ["BBC 二十一世纪百大佳片", "0.25"],
      ["BBC 百大外语片", "0.50"],
      ["电影旬报年度十佳", "0.15"],
      ["Sight & Sound 年度佳片", "0.13"],
      ["《电影手册》年度十佳", "0.13"],
      ["Film Comment 年度影评人榜单", "0.13"],
      ["美国影评人协会年度前三", "0.13"],
    ],
    en: [
      ["Sight & Sound Critics' Poll", "1.20"],
      ["TSPDT 1,000 Greatest Films", "1.10"],
      ["Sight & Sound Directors' Poll", "0.80"],
      ["AFI's 100 Years…100 Movies", "0.50"],
      ["TSPDT 21st Century's Most Acclaimed", "0.25"],
      ["The 21st Century's 100 Greatest Films", "0.25"],
      ["The 100 Greatest Foreign-Language Films", "0.50"],
      ["Kinema Junpo Best Ten", "0.15"],
      ["Sight & Sound Best Films of the Year", "0.13"],
      ["Cahiers du Cinéma Top Ten", "0.13"],
      ["Film Comment Year-End Critics' Poll", "0.13"],
      ["NSFC Best Picture Top 3", "0.13"],
    ],
  },
  classRows: {
    zh: [
      ["最高奖", "0.60"],
      ["次高奖", "0.42"],
      ["导演", "0.40"],
      ["剧本", "0.35"],
      ["表演", "0.30"],
      ["外语片", "0.25"],
      ["处女作 / 纪录片 / 动画 / 新人", "0.22"],
      ["观众选择奖", "0.22"],
      ["评审团奖 / 特别奖", "0.20"],
      ["影评人奖", "0.20"],
      ["技术类", "0.15"],
      ["其他", "0.10"],
    ],
    en: [
      ["Top prize", "0.60"],
      ["Runner-up prize", "0.42"],
      ["Directing", "0.40"],
      ["Writing", "0.35"],
      ["Acting", "0.30"],
      ["International film", "0.25"],
      ["Debut / documentary / animation / newcomer", "0.22"],
      ["Audience award", "0.22"],
      ["Jury or special prize", "0.20"],
      ["Critics' prize", "0.20"],
      ["Craft", "0.15"],
      ["Other", "0.10"],
    ],
  },
  bodyRows: {
    zh: [
      ["奥斯卡金像奖", "1.00"],
      ["戛纳电影节", "0.95"],
      ["威尼斯电影节", "0.85"],
      ["柏林电影节", "0.80"],
      ["英国电影学院奖", "0.55"],
      ["欧洲电影奖", "0.55"],
      ["金球奖", "0.55"],
      ["金马奖", "0.50"],
      ["美国国家影评人协会奖", "0.45"],
      ["纽约影评人协会奖", "0.45"],
      ["香港电影金像奖", "0.42"],
      ["日本电影学院奖", "0.42"],
      ["法国凯撒奖", "0.40"],
      ["意大利大卫奖", "0.40"],
      ["洛杉矶影评人协会奖", "0.40"],
      ["韩国青龙电影奖", "0.38"],
      ["德国电影奖", "0.38"],
      ["西班牙戈雅奖", "0.38"],
      ["卡罗维发利国际电影节", "0.38"],
      ["洛迦诺电影节", "0.38"],
      ["圣塞巴斯蒂安电影节", "0.38"],
      ["圣丹斯电影节", "0.38"],
      ["金鸡奖", "0.35"],
      ["墨西哥阿里尔奖", "0.32"],
      ["美国导演工会奖", "0.32"],
      ["美国独立精神奖", "0.32"],
      ["印度国家电影奖", "0.32"],
      ["上海国际电影节", "0.32"],
      ["多伦多国际电影节", "0.32"],
      ["亚洲电影大奖", "0.30"],
      ["国际影评人协会大奖", "0.30"],
      ["釜山国际电影节", "0.28"],
      ["鹿特丹国际电影节", "0.28"],
      ["美国编剧工会奖", "0.28"],
    ],
    en: [
      ["Academy Awards", "1.00"],
      ["Cannes Film Festival", "0.95"],
      ["Venice Film Festival", "0.85"],
      ["Berlin International Film Festival", "0.80"],
      ["BAFTA Awards", "0.55"],
      ["European Film Awards", "0.55"],
      ["Golden Globe Awards", "0.55"],
      ["Golden Horse Awards", "0.50"],
      ["National Society of Film Critics", "0.45"],
      ["New York Film Critics Circle", "0.45"],
      ["Hong Kong Film Awards", "0.42"],
      ["Japan Academy Prize", "0.42"],
      ["César Awards", "0.40"],
      ["David di Donatello", "0.40"],
      ["Los Angeles Film Critics Association", "0.40"],
      ["Blue Dragon Film Awards", "0.38"],
      ["German Film Awards", "0.38"],
      ["Goya Awards", "0.38"],
      ["Karlovy Vary International Film Festival", "0.38"],
      ["Locarno Film Festival", "0.38"],
      ["San Sebastián Film Festival", "0.38"],
      ["Sundance Film Festival", "0.38"],
      ["Golden Rooster Awards", "0.35"],
      ["Ariel Awards", "0.32"],
      ["Directors Guild of America Awards", "0.32"],
      ["Film Independent Spirit Awards", "0.32"],
      ["National Film Awards (India)", "0.32"],
      ["Shanghai International Film Festival", "0.32"],
      ["Toronto International Film Festival", "0.32"],
      ["Asian Film Awards", "0.30"],
      ["FIPRESCI Grand Prix", "0.30"],
      ["Busan International Film Festival", "0.28"],
      ["International Film Festival Rotterdam", "0.28"],
      ["Writers Guild of America Awards", "0.28"],
    ],
  },
  gradeRows: [
      ["S", "90 – 100"],
      ["A", "80 – 89"],
      ["B", "70 – 79"],
      ["C", "60 – 69"],
      ["D", "< 60"],
  ],
};
