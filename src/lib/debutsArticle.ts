import type { DebutListId } from "./debuts";
import type { Locale } from "./prefs";

export const DIRECTOR_DEBUTS_PUBLISHED_AT = "2026-12-17";

export type DebutArticleBlock =
  | { type: "lede"; text: string }
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string; subtitle?: string }
  | { type: "rankingTabs"; ids: DebutListId[] };

export interface DebutArticle {
  blocks: DebutArticleBlock[];
  /** Footnotes in order; reference them in text as [^1], [^2], ... */
  footnotes: string[];
}

const zh: DebutArticle = {
  blocks: [
    { type: "h2", text: "数据收集" },
    {
      type: "p",
      text: "我们筛选了 IMDb 非商业数据集里条目类型是电影、不是成人片、片长至少 60 分钟[^1]的电影，把它们看作长片。只要一位导演生涯里有一部长片，就将其纳入导演池；按后文规则剔除后，最终有 161679 位导演进入主榜。",
    },
    {
      type: "p",
      text: "我们收集所有有长片作品的导演生涯里的长片。未定档或尚未上映的空条目、几十位导演合拍的戛纳广告合集系列，以及多导演分段合拍的集锦片，不计入作品表；处女作如果是纪录片、动画片或舞台录像，该导演不进入主榜，另计入文末的动画、纪录片处女作子榜（共 3966 部动画、55879 部纪录片处女作，涉及 70517 位导演）。其余长片一起构成电影池[^2]。",
    },
    {
      type: "p",
      text: "IMDb 数据集只包含电影上映年份，不包含日期；对于同一年有多部影片的情况，我们使用 TMDB API 的最早上映日期排序，日期也一样的极端情况，再比较票数，最后比较 IMDb 编号。",
    },
    {
      type: "p",
      text: "161679 位导演中，5794 位（约 3.6%）的处女作至少在我们的榜单或奖项库中出现一次，95334 人目前只有一部长片，26724 人拍了两部，39621 人拍了三部及以上；其中处女作已满十年或已故的导演有 49852 人。有评分作品比例达到九成的有 78189 人（约 48.4%）；比例不到七成的有 77712 人。",
    },
    {
      type: "p",
      text: "本专题的数据收集于 2026年12月17日；数据为静态快照，不会更新。",
    },
    { type: "h2", text: "评分算法" },
    { type: "h3", text: "观众分" },
    {
      type: "p",
      text: "观众分直接来自 IMDb 评分，并做贝叶斯平滑：",
    },
    {
      type: "p",
      text: "观众分 =（票数 × 评分 × 10 + 25000 × 63）/（票数 + 25000）",
    },
    {
      type: "p",
      text: "63 是全站先验均值，25000 票是先验权重。真实票数越多，先验均值的影响越小；结果保留两位小数，满分 100。没有评分的处女作不计观众分，也不进入观众榜。在有评分的 93771 位导演处女作中，观众分中位数是 63.00，均值 62.96。",
    },
    { type: "h3", text: "荣誉分" },
    {
      type: "p",
      text: "荣誉分采用本站[评分方法](/methodology/2026-12-16)所说明的 GFED 评分算法中的荣誉分。荣誉分不依赖 IMDb 观众评分，因此没有评分但有榜单或奖项记录的处女作仍可进入荣誉榜。",
    },
    { type: "h2", text: "评选" },
    {
      type: "p",
      text: "最终评选的榜单有：最佳导演处女作 Top100、长青导演 Top20（至少 5 部有评分长片的导演，按生涯观众均分与荣誉均分排序；没有荣誉记录的作品按 0 分计）、一部封神 Top10（处女作已满十年或导演已故、目前仍只有一部面世长片的导演；合导影片按各导演自己的作品表计算，只有一部作品的合导者同样入选并标注为联合导演处女作）、第二部封神 Top10，以及谢幕之作 Top10（只收已故且至少有 3 部面世长片的导演，取生涯最后一部有评分长片）；所有榜单都分别区分观众榜和荣誉榜。被主榜排除的动画、纪录片处女作另设动画导演处女作 Top20 与纪录片导演处女作 Top20 两个子榜，口径与处女作主榜相同。",
    },
    {
      type: "p",
      text: "IMDb 的导演栏经常混入补拍导演、接替导演、工作伙伴，甚至把没有实际执导的人列上。生成榜单后，我们逐条人工核查：有正式署名的联合导演保留，只移除没有实际主要导演身份的署名[^3]；同时剔除疑似刷分的影片[^4]，再重新生成榜单；重复这一过程，直到榜单稳定。",
    },
    { type: "h2", text: "榜单" },
    { type: "h3", text: "最佳导演处女作 Top100", subtitle: "谁的第一部电影最惊艳" },
    { type: "rankingTabs", ids: ["debutAudience", "debutHonours"] },
    { type: "h3", text: "长青导演 Top20", subtitle: "谁的电影平均水平最高" },
    { type: "rankingTabs", ids: ["longAudience", "longHonours"] },
    { type: "h3", text: "一部封神 Top10", subtitle: "谁只拍一部就封神" },
    { type: "rankingTabs", ids: ["singleAudience", "singleHonours"] },
    { type: "h3", text: "第二部封神 Top10", subtitle: "谁的生涯最高分在第二部" },
    { type: "rankingTabs", ids: ["secondAudience", "secondHonours"] },
    { type: "h3", text: "谢幕之作 Top10", subtitle: "谁的最后一部作品最出色" },
    { type: "rankingTabs", ids: ["lastAudience", "lastHonours"] },
    { type: "h3", text: "动画导演处女作 Top20", subtitle: "被主榜排除的动画处女作中，谁最受认可" },
    { type: "rankingTabs", ids: ["animationAudience", "animationHonours"] },
    { type: "h3", text: "动画导演长青 Top10", subtitle: "全部导演中，谁的动画长片平均水平最高" },
    { type: "rankingTabs", ids: ["animationLongAudience", "animationLongHonours"] },
    { type: "h3", text: "纪录片导演处女作 Top20", subtitle: "被主榜排除的纪录片处女作中，谁最受认可" },
    { type: "rankingTabs", ids: ["documentaryAudience", "documentaryHonours"] },
    { type: "h3", text: "纪录片导演长青 Top10", subtitle: "全部导演中，谁的纪录长片平均水平最高" },
    { type: "rankingTabs", ids: ["documentaryLongAudience", "documentaryLongHonours"] },
  ],
  footnotes: [
    "片长未知的影片同样保留。",
    "人工修正：Orson Welles 去掉 1938 年未完成的实验项目《Too Much Johnson》；Quentin Tarantino 去掉未完成的短片习作《我最好朋友的生日》；Alain Resnais 去掉 1946 年失传、未公映的 16 毫米习作《Ouvert pour cause d'inventaire》和 1951 年的纪录短片《Pictura》；Víctor Erice 去掉三人分段执导的合集《挑战》；Sergei Eisenstein 去掉未完成的墨西哥项目及后人重剪版本（《¡Que viva Mexico!》《Thunder Over Mexico》《Eisenstein's Mexican Project》《Que Viva Mexico》），并去掉《The Storming of La Sarraz》《Gore i radost zhenshchiny》两部短片和《Land and Freedom》《Mexican Symphony》《Zapotec Village》《Mexico Marches》《Spaniard and Indian》《Idol of Hope》《Seeds of Freedom》七部墨西哥素材重剪版；Christopher Nolan 去掉被放弃的未公映学生长片《Larry Mahoney》；Denis Villeneuve 去掉六人分段执导的《Cosmos》；Steve James 去掉 1986 年受资助拍摄的教育片/视频《Stop Substance Abuse》；Moustapha Akkad 去掉《The Message》在 IMDb 重复收录的阿拉伯语版条目；奉俊昊去掉三人分段执导的《Digital Short Films by Three Filmmakers 2004》。多导演分段合拍的集锦片（如《十分钟年华老去》《卢米埃尔与四十大导》《每个人都有他自己的电影》《巴黎，我爱你》等）不计入作品表，并补充去掉 13 位导演分段合拍的《City Life》以及《Movie 43》《Black Is King》《Life in a Day》等 32 部分段合拍/集锦片，另去掉 7 条同一影片重复收录的 IMDb 条目；O.J.: Made in America 与 Food, Inc. 的导演此前已有电视纪录片导演作品，不计为处女作；《新世纪福音战士剧场版：Air／真心为你》的两位导演此前已有电视与 OVA 导演作品，同样不计为处女作。长青导演作品表另去掉 10 条：Quentin Tarantino 的《Kill Bill: The Whole Bloody Affair》《Grindhouse》，Sergio Leone 的《Sodom and Gomorrah》，David Lynch 的《David Lynch 6 Short Films》《Twin Peaks: The Missing Pieces》，Luchino Visconti 的《Giorni di gloria》《Camicie rosse》《Siamo donne》，James Cameron 的《Aliens of the Deep》（标准片长 47 分钟），以及 Paul Thomas Anderson 的《Cameron Winter at Carnegie Hall》（评分不稳定）。宫崎骏去掉《Conan, the Boy in Future》（1979 年电视动画《未来少年柯南》的影院重剪版）。David Hand 去掉《The Sword in the Stone》《Robin Hood》《The Fox and the Hound》；Pete Docter 去掉 16 部动画短片合集《The 19th Annual Animation Show of Shows》；Lee Unkrich 去掉未上映的《Coco 2》。动画导演长青榜排除早期迪士尼分段导演及 supervising director：Ben Sharpsteen、Bill Roberts、David Hand、Wilfred Jackson、Hamilton Luske。复查另去掉：多导演分段/集体作品《Positive: Life with HIV》《Germany in Autumn》《How Are the Kids?》《Historias Breves 1》《Especially on Sunday》《In Our Time》《Beginning of an Unknown Era》《State of the World》《Argentina, mayo de 1969: Los caminos de la liberación》《Reel Rock 7》《Paris Seen By... 20 Years After》《Seven Women, Seven Sins》《Ciné-tracts》《The Year of the Everlasting Storm》《La vie est à nous》（仅 Jacques Becker）；TV 动画总集篇或重剪《Ôkami shōnen Ken: Obake-girai: Jungle saidai no sakusen》《Fantasia》《The Story of Heidi》《From the Apennines to the Andes: The Movie》《Anne of Green Gables: Road to Green Gables》；短片合集或未完成短片《Wallace & Gromit: The Aardman Collection》《Wallace & Gromit: The Aardman Collection 2》《Travel Notes of a Geechee Girl》；未上映或非长片条目《The Heart in Winter》《Suriya 48》《From the Edge》；汇编片、身后重剪、未完成或错误署名作品《Land of Liberty》《The Beales of Grey Gardens》《The Gates》《Rush - Voyage à Moscou》《The Holy Mountain》《Der Führer baut seine Hauptstadt》《Campaign in Poland》《Der Marsch zum Führer》；重复条目《Alone》（tt30325704）。",
    "署名异常列表：人工逐条核对的 14 部影片——People on Sunday（1930，移除 Rochus Gliese / Curt Siodmak / Fred Zinnemann）、They Were Expendable（1945，移除 Robert Montgomery）、The Man on the Eiffel Tower（1949，移除 Charles Laughton）、The Honeymoon Killers（1970，移除 Donald Volkman）、Piranha II: The Spawning（1982，移除 Miller Drake）、Khosla Ka Ghosla!（2006，移除 Pravin E. Birje）、Dostana（2008，移除 Punit Malhotra）、Agneepath（2012，移除 Sushma Sunam）、Operation Java（2021，移除 Sudhi Maddison）、Maharaja（2024，移除 R. Nandhakumar / T. Suresh）、Tourist Family（2025，移除 Gowtham Sivaraman）、The Adventures of Prince Achmed（1926，移除 Carl Koch）、F for Fake（1973，移除 Oja Kodar）、Attack on Titan: The Last Attack（2024，移除 Ryota Aikei / Tokio Igarashi，导演为林祐一郎）。另有 3 部影片的导演栏误挂了无实际执导的联合署名：Badhaai Ho（2018）、Love Today（2022）、Hindi Medium（2017）。",
    "数据异常列表：因投票异常退出榜单的影片共 14 部——Dil Bechara（2020，Mukesh Chhabra）、Rocketry: The Nambi Effect（2022，Madhavan）、Hi Nanna（2023，Shouryuv）、Aynabaji（2016，Amitabh Reza Chowdhury）、Tosun Paşa（1976，Kartal Tibet）、The Breath（2009，Levent Semerci）、Uri: The Surgical Strike（2019，Aditya Dhar）、96（2018，C. Prem Kumar）、Vizontele（2001，Yılmaz Erdoğan / Ömer Faruk Sorak）、Everything's Gonna Be Great（1998，Ömer Vargı）、Agent Sai Srinivasa Athreya（2019，Swaroop RSJ）、Tourist Family（2025，Abishan Jeevinth）、Ee Paata Korinavaaru Nemalipaalem Nundi（2026，Chandra Siddarth Chittabathini）、Mahavatar Narsimha（2024，Ashwin Kumar）。",
  ],
};

const en: DebutArticle = {
  blocks: [
    { type: "h2", text: "Data collection" },
    {
      type: "p",
      text: "We used entries from IMDb's non-commercial datasets that are marked as movies, are not adult titles, and run at least 60 minutes[^1]; we treat these as features. Every director with at least one feature was added to the director pool, and after the exclusions described below, 161,679 directors remained in the main rankings.",
    },
    {
      type: "p",
      text: "For each director in the pool, we collected every feature in their career. Undated or unreleased placeholder entries, the Cannes Lions commercials compilations co-credited to dozens of directors, and multi-director anthology films were excluded from their filmographies. If a director's debut is a documentary, an animated feature, or a filmed stage production, that director does not enter the main rankings and instead appears in the animation or documentary debut sub-tables at the end (3,966 animated and 55,879 documentary debuts, covering 70,517 directors). The remaining features make up the film pool[^2].",
    },
    {
      type: "p",
      text: "IMDb's dataset provides only a release year, not a full date. When a director has multiple films from the same year, we sort them by TMDB's earliest release date; if those dates also match, we break the tie by vote count and then by IMDb ID.",
    },
    {
      type: "p",
      text: "Of the 161,679 directors, 5,794 (about 3.6%) have a debut that appears at least once in our lists or awards database; 95,334 have only one feature, 26,724 have two, and 39,621 have three or more. Among those with only one feature, 49,852 are deceased or made their debut at least ten years ago. 78,189 directors (about 48.4%) have ratings for at least nine-tenths of their features, while 77,712 have ratings for fewer than seven-tenths.",
    },
    {
      type: "p",
      text: "The data for this topic was collected on December 17, 2026. It is a static snapshot and will not be updated.",
    },
    { type: "h2", text: "Scoring" },
    { type: "h3", text: "Audience score" },
    {
      type: "p",
      text: "The audience score is based directly on IMDb ratings, with Bayesian smoothing:",
    },
    {
      type: "p",
      text: "Audience = (votes × rating × 10 + 25000 × 63) / (votes + 25000)",
    },
    {
      type: "p",
      text: "63 is the site-wide prior mean and 25,000 votes is the prior weight. The more votes a film has, the less influence the prior has; scores are rounded to two decimals on a 0–100 scale. Unrated debuts receive no audience score and do not enter the audience tables. Across the 93,771 rated debuts, the median audience score is 63.00 and the mean is 62.96.",
    },
    { type: "h3", text: "Honours score" },
    {
      type: "p",
      text: "The honours score uses the same honours component as the GFED score described on the [Scoring methodology](/methodology/2026-12-16) page. It does not depend on IMDb audience ratings, so an unrated debut with list or award records can still enter the honours tables.",
    },
    { type: "h2", text: "Selection process" },
    {
      type: "p",
      text: "There are two versions of every table: an Audience ranking and an Honours ranking. The tables are: Best Directorial Debut Top 100; Long Careers Top 20 (directors with at least five rated features, ranked by their career average audience and honours scores, with unhonoured films counted as zero in the honours average); One Film Only Top 10 (directors whose debut is at least ten years old or who have died and who still have only one released feature; co-directed films are counted per director's own filmography, so a co-director with just one film also qualifies and is marked as a co-directed debut); Second-Film Peak Top 10; and Final Films Top 10 (deceased directors with at least three released features, each ranked by their last rated feature). Animated and documentary debuts excluded from the main tables are ranked separately under the same rules in the Animation Debuts Top 20 and Documentary Debuts Top 20 sub-tables.",
    },
    {
      type: "p",
      text: "IMDb's director field often includes pick-up directors, replacement directors, and working partners, and sometimes lists people who did not actually direct. After generating the tables, we audited the director credits by hand: credited co-directors were kept, and only names without an actual lead-directing role were removed[^3]. We also removed films with suspicious voting patterns[^4] and regenerated the tables. We repeated this process until the rankings stabilized.",
    },
    { type: "h2", text: "Rankings" },
    { type: "h3", text: "Best Directorial Debut Top 100", subtitle: "Who made the most impressive debut" },
    { type: "rankingTabs", ids: ["debutAudience", "debutHonours"] },
    { type: "h3", text: "Long Careers Top 20", subtitle: "Who has the strongest career average" },
    { type: "rankingTabs", ids: ["longAudience", "longHonours"] },
    { type: "h3", text: "One Film Only Top 10", subtitle: "Who peaked with their only film" },
    { type: "rankingTabs", ids: ["singleAudience", "singleHonours"] },
    { type: "h3", text: "Second-Film Peak Top 10", subtitle: "Whose best film was their second" },
    { type: "rankingTabs", ids: ["secondAudience", "secondHonours"] },
    { type: "h3", text: "Final Films Top 10", subtitle: "Who saved their best for last" },
    { type: "rankingTabs", ids: ["lastAudience", "lastHonours"] },
    { type: "h3", text: "Animation Debuts Top 20", subtitle: "The strongest animated debuts left out of the main tables" },
    { type: "rankingTabs", ids: ["animationAudience", "animationHonours"] },
    { type: "h3", text: "Animation Long Careers Top 10", subtitle: "Who has the highest animated-feature average of any director" },
    { type: "rankingTabs", ids: ["animationLongAudience", "animationLongHonours"] },
    { type: "h3", text: "Documentary Debuts Top 20", subtitle: "The strongest documentary debuts left out of the main tables" },
    { type: "rankingTabs", ids: ["documentaryAudience", "documentaryHonours"] },
    { type: "h3", text: "Documentary Long Careers Top 10", subtitle: "Who has the highest documentary-feature average of any director" },
    { type: "rankingTabs", ids: ["documentaryLongAudience", "documentaryLongHonours"] },
  ],
  footnotes: [
    "Films with unknown runtimes are kept.",
    "Manual corrections: Orson Welles omits the unfinished 1938 experimental project Too Much Johnson; Quentin Tarantino omits the unfinished short My Best Friend's Birthday; Alain Resnais omits the lost, unreleased 1946 16mm student film Ouvert pour cause d'inventaire and the 1951 documentary short Pictura; Víctor Erice omits the three-director omnibus film Los desafíos; Sergei Eisenstein omits his unfinished Mexican project and the recuts assembled from its footage (¡Que viva Mexico!, Thunder Over Mexico, Eisenstein's Mexican Project, Que Viva Mexico), along with the shorts The Storming of La Sarraz and Gore i radost zhenshchiny and seven Mexican-footage recuts: Land and Freedom, Mexican Symphony, Zapotec Village, Mexico Marches, Spaniard and Indian, Idol of Hope and Seeds of Freedom; Christopher Nolan omits the abandoned, unreleased student feature Larry Mahoney; Denis Villeneuve omits the six-director omnibus film Cosmos; Steve James omits the 1986 sponsored educational film/video Stop Substance Abuse; Moustapha Akkad omits the duplicate Arabic-language IMDb entry for The Message; and Bong Joon Ho omits the three-director anthology Digital Short Films by Three Filmmakers 2004. Multi-director anthology films (such as Ten Minutes Older, Lumière and Company, To Each His Own Cinema and Paris, je t'aime) are excluded from filmographies. We also removed the 13-director anthology film City Life and 32 other anthology or segment films, including Movie 43, Black Is King and Life in a Day, along with seven duplicate IMDb entries for the same film. The directors of O.J.: Made in America and Food, Inc. had already directed TV documentaries, so those films do not count as debuts; the two directors of The End of Evangelion had already directed TV and OVA works, so it does not count as their debut either. Ten further entries were removed from the Long Careers filmographies: Quentin Tarantino's Kill Bill: The Whole Bloody Affair and Grindhouse; Sergio Leone's Sodom and Gomorrah; David Lynch's David Lynch 6 Short Films and Twin Peaks: The Missing Pieces; Luchino Visconti's Giorni di gloria, Camicie rosse and Siamo donne; James Cameron's Aliens of the Deep (47-minute standard runtime); and Paul Thomas Anderson's Cameron Winter at Carnegie Hall (unstable rating). Hayao Miyazaki omits Conan, the Boy in Future (a 1979 theatrical recut of the TV series Future Boy Conan). David Hand omits The Sword in the Stone, Robin Hood and The Fox and the Hound; Pete Docter omits the 16-short-film compilation The 19th Annual Animation Show of Shows; and Lee Unkrich omits the unreleased Coco 2. The Animation Long Careers tables exclude early Disney sequence and supervising directors Ben Sharpsteen, Bill Roberts, David Hand, Wilfred Jackson and Hamilton Luske. The re-audit also removed: multi-director or collective works Positive: Life with HIV, Germany in Autumn, How Are the Kids?, Historias Breves 1, Especially on Sunday, In Our Time, Beginning of an Unknown Era, State of the World, Argentina, mayo de 1969: Los caminos de la liberación, Reel Rock 7, Paris Seen By... 20 Years After, Seven Women, Seven Sins, Ciné-tracts, The Year of the Everlasting Storm and La vie est à nous (Jacques Becker only); TV-anime compilation films and recuts Ôkami shōnen Ken: Obake-girai: Jungle saidai no sakusen, Fantasia, The Story of Heidi, From the Apennines to the Andes: The Movie and Anne of Green Gables: Road to Green Gables; short-film compilations and unfinished shorts Wallace & Gromit: The Aardman Collection, Wallace & Gromit: The Aardman Collection 2 and Travel Notes of a Geechee Girl; unreleased or non-feature entries The Heart in Winter, Suriya 48 and From the Edge; compilation films, posthumous recuts, unfinished or misattributed works Land of Liberty, The Beales of Grey Gardens, The Gates, Rush - Voyage à Moscou, The Holy Mountain, Der Führer baut seine Hauptstadt, Campaign in Poland and Der Marsch zum Führer; and the duplicate entry Alone (tt30325704).",
    "Credit anomalies: fourteen films whose credits were checked by hand — People on Sunday (1930; removed Rochus Gliese / Curt Siodmak / Fred Zinnemann), They Were Expendable (1945; removed Robert Montgomery), The Man on the Eiffel Tower (1949; removed Charles Laughton), The Honeymoon Killers (1970; removed Donald Volkman), Piranha II: The Spawning (1982; removed Miller Drake), Khosla Ka Ghosla! (2006; removed Pravin E. Birje), Dostana (2008; removed Punit Malhotra), Agneepath (2012; removed Sushma Sunam), Operation Java (2021; removed Sudhi Maddison), Maharaja (2024; removed R. Nandhakumar / T. Suresh), Tourist Family (2025; removed Gowtham Sivaraman), The Adventures of Prince Achmed (1926; removed Carl Koch), F for Fake (1973; removed Oja Kodar), and Attack on Titan: The Last Attack (2024; removed Ryota Aikei / Tokio Igarashi; directed by Yūichirō Hayashi). Three more films carried a co-director credit for someone without actual directing duties: Badhaai Ho (2018), Love Today (2022), and Hindi Medium (2017).",
    "Data anomalies: fourteen films were removed from the tables because of abnormal voting patterns — Dil Bechara (2020, Mukesh Chhabra), Rocketry: The Nambi Effect (2022, Madhavan), Hi Nanna (2023, Shouryuv), Aynabaji (2016, Amitabh Reza Chowdhury), Tosun Paşa (1976, Kartal Tibet), The Breath (2009, Levent Semerci), Uri: The Surgical Strike (2019, Aditya Dhar), 96 (2018, C. Prem Kumar), Vizontele (2001, Yılmaz Erdoğan / Ömer Faruk Sorak), Everything's Gonna Be Great (1998, Ömer Vargı), Agent Sai Srinivasa Athreya (2019, Swaroop RSJ), Tourist Family (2025, Abishan Jeevinth), Ee Paata Korinavaaru Nemalipaalem Nundi (2026, Chandra Siddarth Chittabathini), and Mahavatar Narsimha (2024, Ashwin Kumar).",
  ],
};

export function getDebutArticle(locale: Locale): DebutArticle {
  return locale === "zh" ? zh : en;
}
