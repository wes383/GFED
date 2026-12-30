import type { Locale } from "./prefs";

export interface AwardBodyMeta {
  slug: string;
  name: Record<Locale, string>;
  description: Record<Locale, string>;
}

/**
 * Curated by editorial importance rather than win count, so the index reads as
 * a prestige ladder instead of a database dump. Slugs missing here fall back to
 * the API name and sort after the curated set.
 */
export const AWARD_BODIES: AwardBodyMeta[] = [
  {
    slug: "oscar",
    name: { zh: "奥斯卡金像奖", en: "Academy Awards" },
    description: {
      zh: "美国电影艺术与科学学院年度评选，全球影响力最大的电影奖。",
      en: "The Academy's annual awards, the most widely watched film prize there is.",
    },
  },
  {
    slug: "cannes_film_festival",
    name: { zh: "戛纳电影节", en: "Cannes Film Festival" },
    description: {
      zh: "法国蔚蓝海岸的年度影展，最高奖为金棕榈奖。",
      en: "The Riviera festival whose top prize is the Palme d'Or.",
    },
  },
  {
    slug: "venice_film_festival",
    name: { zh: "威尼斯电影节", en: "Venice Film Festival" },
    description: {
      zh: "世界上历史最悠久的电影节，最高奖为金狮奖。",
      en: "The world's oldest film festival, awarding the Golden Lion.",
    },
  },
  {
    slug: "berlin_film_festival",
    name: { zh: "柏林电影节", en: "Berlin International Film Festival" },
    description: {
      zh: "欧洲三大电影节之一，最高奖为金熊奖。",
      en: "One of Europe's big three, awarding the Golden Bear.",
    },
  },
  {
    slug: "golden_globes",
    name: { zh: "金球奖", en: "Golden Globe Awards" },
    description: {
      zh: "美国重要的电影与电视奖项，由国际娱乐记者组成的独立投票团体评选。",
      en: "A major American film and television award, voted by an independent body of international entertainment journalists.",
    },
  },
  {
    slug: "bafta",
    name: { zh: "英国电影学院奖", en: "BAFTA Awards" },
    description: {
      zh: "英国电影学院年度评选，相当于英国的奥斯卡。",
      en: "The British Academy's annual prizes, the UK's answer to the Oscars.",
    },
  },
  {
    slug: "european_film_awards",
    name: { zh: "欧洲电影奖", en: "European Film Awards" },
    description: {
      zh: "欧洲电影学院评选，被称为欧洲的奥斯卡。",
      en: "The European Film Academy's awards, billed as Europe's Oscars.",
    },
  },
  {
    slug: "cesar_awards_feature",
    name: { zh: "法国凯撒奖", en: "César Awards" },
    description: {
      zh: "法国电影最高荣誉，由本国电影专业人士投票产生。",
      en: "France's top film honour, voted by industry professionals.",
    },
  },
  {
    slug: "david_di_donatello",
    name: { zh: "意大利大卫奖", en: "David di Donatello" },
    description: {
      zh: "意大利电影最高荣誉，1956 年设立。",
      en: "Italy's highest film honour, established in 1956.",
    },
  },
  {
    slug: "goya_awards",
    name: { zh: "西班牙戈雅奖", en: "Goya Awards" },
    description: {
      zh: "西班牙电影学院年度评选，以画家戈雅命名。",
      en: "Spain's national film awards, named after the painter Goya.",
    },
  },
  {
    slug: "nyfcc_awards",
    name: { zh: "纽约影评人协会奖", en: "New York Film Critics Circle" },
    description: {
      zh: "美国历史最悠久的影评人奖项，1935 年起评选。",
      en: "The oldest US critics' group, awarding since 1935.",
    },
  },
  {
    slug: "lafca_awards",
    name: { zh: "洛杉矶影评人协会奖", en: "Los Angeles Film Critics Association" },
    description: {
      zh: "西海岸影评人评选，常在颁奖季率先发声。",
      en: "Los Angeles critics, often the first word of awards season.",
    },
  },
  {
    slug: "nsfc_awards",
    name: { zh: "美国国家影评人协会奖", en: "National Society of Film Critics" },
    description: {
      zh: "以严苛著称的影评人奖项，偏爱作者电影。",
      en: "Notoriously exacting critics, partial to auteur cinema.",
    },
  },
  {
    slug: "fipresci_grand_prix",
    name: { zh: "国际影评人协会大奖", en: "FIPRESCI Grand Prix" },
    description: {
      zh: "由国际影评人协会（FIPRESCI）的全球影评人投票选出的年度最佳影片。",
      en: "Voted by film critics worldwide through FIPRESCI, the international critics' federation, for the film of the year.",
    },
  },
  {
    slug: "golden_horse",
    name: { zh: "金马奖", en: "Golden Horse Awards" },
    description: {
      zh: "华语电影最具影响力的奖项之一，由台北主办。",
      en: "One of the most influential Chinese-language film awards, based in Taipei.",
    },
  },
  {
    slug: "golden_rooster_awards",
    name: { zh: "金鸡奖", en: "Golden Rooster Awards" },
    description: {
      zh: "中国电影家协会主办的专业评审奖，与百花奖并称。",
      en: "China's juried national film awards, run by the filmmakers' association.",
    },
  },
  {
    slug: "hong_kong_film_awards",
    name: { zh: "香港电影金像奖", en: "Hong Kong Film Awards" },
    description: {
      zh: "香港电影年度评选，代表港产片的最高荣誉。",
      en: "Hong Kong's annual film awards, the city's top honour.",
    },
  },
  {
    slug: "asian_film_awards",
    name: { zh: "亚洲电影大奖", en: "Asian Film Awards" },
    description: {
      zh: "亚洲电影学院主办的年度奖项，覆盖全亚洲的影片与影人。",
      en: "Pan-Asian awards presented by the Asian Film Academy.",
    },
  },
  {
    slug: "blue_dragon_film_awards",
    name: { zh: "韩国青龙电影奖", en: "Blue Dragon Film Awards" },
    description: {
      zh: "韩国三大电影奖之一，由《体育朝鲜》主办。",
      en: "One of Korea's big three film awards, run by Sports Chosun.",
    },
  },
  {
    slug: "japan_academy_prize",
    name: { zh: "日本电影学院奖", en: "Japan Academy Prize" },
    description: {
      zh: "日本电影学院年度评选，被称为日本的奥斯卡。",
      en: "The Japan Academy's prizes, known as the Japanese Oscars.",
    },
  },
  {
    slug: "india_national_film_awards",
    name: { zh: "印度国家电影奖", en: "National Film Awards (India)" },
    description: {
      zh: "印度政府主办的全国电影奖，最高奖为金莲花奖。",
      en: "India's state-run national film awards, headed by the Golden Lotus.",
    },
  },
  {
    slug: "ariel_awards",
    name: { zh: "墨西哥阿里尔奖", en: "Ariel Awards" },
    description: {
      zh: "墨西哥电影学院年度评选，1947 年设立。",
      en: "Mexico's national film awards, established in 1947.",
    },
  },
  {
    slug: "german_film_awards",
    name: { zh: "德国电影奖", en: "German Film Awards" },
    description: {
      zh: "德国电影学院评选，最高奖为金萝拉奖。",
      en: "Germany's national film awards, headed by the Golden Lola.",
    },
  },
  {
    slug: "independent_spirit_awards",
    name: { zh: "美国独立精神奖", en: "Film Independent Spirit Awards" },
    description: {
      zh: "表彰美国独立电影的年度奖项，颁奖礼通常在奥斯卡前一天举行。",
      en: "US awards for independent film, handed out the day before the Oscars.",
    },
  },
  {
    slug: "sundance_film_festival",
    name: { zh: "圣丹斯电影节", en: "Sundance Film Festival" },
    description: {
      zh: "美国独立电影最重要的展映与交易平台。",
      en: "The premier showcase for American independent film.",
    },
  },
  {
    slug: "tiff_film_award",
    name: { zh: "多伦多国际电影节", en: "Toronto International Film Festival" },
    description: {
      zh: "以观众票选奖闻名，常被视为奥斯卡前哨。",
      en: "Famous for its People's Choice Award, an Oscar forecaster.",
    },
  },
  {
    slug: "locarno_film_festival",
    name: { zh: "洛迦诺电影节", en: "Locarno Film Festival" },
    description: {
      zh: "瑞士湖畔的影展，最高奖为金豹奖。",
      en: "A lakeside Swiss festival awarding the Golden Leopard.",
    },
  },
  {
    slug: "san_sebastian_film_festival",
    name: { zh: "圣塞巴斯蒂安电影节", en: "San Sebastián Film Festival" },
    description: {
      zh: "西班牙语世界最重要的影展，最高奖为金贝壳奖。",
      en: "The Spanish-speaking world's leading festival, awarding the Golden Shell.",
    },
  },
  {
    slug: "karlovy_vary_film_festival",
    name: { zh: "卡罗维发利国际电影节", en: "Karlovy Vary International Film Festival" },
    description: {
      zh: "捷克历史最悠久的国际 A 类电影节，最高奖为水晶地球仪奖。",
      en: "The Czech Republic's A-list festival, awarding the Crystal Globe.",
    },
  },
  {
    slug: "iffr_rotterdam_award",
    name: { zh: "鹿特丹国际电影节", en: "International Film Festival Rotterdam" },
    description: {
      zh: "以实验影像与新人导演著称的荷兰影展。",
      en: "A Dutch festival known for experimental work and first features.",
    },
  },
  {
    slug: "shanghai_international_film_festival",
    name: { zh: "上海国际电影节", en: "Shanghai International Film Festival" },
    description: {
      zh: "中国唯一的国际 A 类电影节，最高奖为金爵奖。",
      en: "China's only top-tier competitive festival, awarding the Golden Goblet.",
    },
  },
  {
    slug: "busan_international_film_festival",
    name: { zh: "釜山国际电影节", en: "Busan International Film Festival" },
    description: {
      zh: "亚洲规模最大的影展，聚焦亚洲新电影。",
      en: "Asia's largest festival, focused on new Asian cinema.",
    },
  },
  {
    slug: "dga_awards",
    name: { zh: "美国导演工会奖", en: "Directors Guild of America Awards" },
    description: {
      zh: "导演工会评选，最佳导演奖与奥斯卡高度重合。",
      en: "The directors' guild awards, a close Oscar predictor.",
    },
  },
  {
    slug: "wga_awards",
    name: { zh: "美国编剧工会奖", en: "Writers Guild of America Awards" },
    description: {
      zh: "编剧工会评选，原创与改编剧本的重要风向标。",
      en: "The writers' guild awards for original and adapted screenplays.",
    },
  },
  // Append new bodies at the end so they appear after existing ones on /awards.
  {
    slug: "critics_choice_awards",
    name: { zh: "评论家选择奖", en: "Critics' Choice Awards" },
    description: {
      zh: "美国广播影评人协会年度评选，兼顾影评口碑与颁奖季热度。",
      en: "Voted by broadcast film critics, blending critical standing with awards-season momentum.",
    },
  },
  {
    slug: "pga_awards",
    name: { zh: "美国制片工会奖", en: "Producers Guild of America Awards" },
    description: {
      zh: "制片工会评选，最佳院线影片奖是奥斯卡最佳影片的重要风向标。",
      en: "The producers' guild awards; its top film prize is a leading Oscar Best Picture indicator.",
    },
  },
  {
    slug: "sag_awards",
    name: { zh: "美国演员工会奖", en: "Screen Actors Guild Awards" },
    description: {
      zh: "演员工会评选的表演类奖项，最佳群像表演为电影类最高荣誉。",
      en: "The actors' guild performance awards, crowned by its ensemble cast prize.",
    },
  },
  {
    slug: "annie_awards",
    name: { zh: "安妮奖", en: "Annie Awards" },
    description: {
      zh: "国际动画电影协会主办的动画专业最高奖，表彰年度杰出动画长片与创作者。",
      en: "The animation industry's premier honours, presented by ASIFA for feature films and craft.",
    },
  },
];

const ORDER = new Map(AWARD_BODIES.map((body, index) => [body.slug, index]));

const BY_SLUG = new Map(AWARD_BODIES.map((body) => [body.slug, body]));

export function getAwardBodyMeta(slug: string) {
  return BY_SLUG.get(slug) ?? null;
}

export function awardRank(slug: string) {
  return ORDER.get(slug) ?? AWARD_BODIES.length;
}
