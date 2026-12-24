import type { Locale } from "./prefs";
import {
  CHRISTMAS_LEVELS,
  CHRISTMAS_MOODS,
  CHRISTMAS_SUBTITLE_CHOICES,
  CHRISTMAS_TASTES,
  CHRISTMAS_WHO,
  type ChristmasAnswers,
  type ChristmasEra,
  type ChristmasEraAnswer,
  type ChristmasLevel,
  type ChristmasMood,
  type ChristmasQuestionId,
  type ChristmasSubtitleChoice,
  type ChristmasTaste,
  type ChristmasWho,
} from "./christmasMovies";

export const CHRISTMAS_TOPIC_PUBLISHED_AT = "2026-12-24";

export type ChristmasAnswerValue = ChristmasAnswers[ChristmasQuestionId];

export interface ChristmasQuizOption {
  value: ChristmasAnswerValue;
  label: string;
}

export interface ChristmasQuizQuestion {
  id: ChristmasQuestionId;
  prompt: string;
  options: ChristmasQuizOption[];
}

export interface ChristmasCopy {
  topic: {
    title: string;
    excerpt: string;
    description: string;
  };
  quiz: {
    progressLabel: string;
    questionOf: string;
    previous: string;
    change: string;
    retry: string;
    reset: string;
    viewFilm: string;
    match: string;
    roundCompleteTitle: string;
    roundCompleteBody: string;
    emptyTitle: string;
    emptyBody: string;
  };
  result: {
    facts: {
      who: string;
      mood: string;
      level: string;
      era: string;
      taste: string;
      other: string;
    };
    kidSafe: string;
    animation: string;
    english: string;
    nonEnglish: string;
  };
}

const COPY_ZH: ChristmasCopy = {
  topic: {
    title: "今晚看哪部圣诞电影？",
    excerpt: "5 个问题，从 100 部圣诞电影里挑一部。",
    description:
      "回答 5 个关于同行对象、情绪、圣诞浓度、年代与口味的问题，从 100 部圣诞电影中为今晚挑出一部；支持返回修改，也可以按片单热度加权「换一部」。",
  },
  quiz: {
    progressLabel: "进度",
    questionOf: "第 {current} 题，共 {total} 题",
    previous: "上一题",
    change: "换一部",
    retry: "重新测试",
    reset: "重新开始",
    viewFilm: "查看影片资料",
    match: "匹配 {score} / {max}",
    roundCompleteTitle: "这一轮的 {total} 部电影已经全部抽完啦",
    roundCompleteBody: "重新开始，换组答案再选一次。",
    emptyTitle: "这组答案暂时没有合适的电影",
    emptyBody: "放宽一两个条件再试试。",
  },
  result: {
    facts: {
      who: "适合",
      mood: "情绪",
      level: "圣诞浓度",
      era: "年代",
      taste: "口味",
      other: "其他",
    },
    kidSafe: "适合儿童",
    animation: "动画",
    english: "英语",
    nonEnglish: "非英语 · 需字幕",
  },
};

const COPY_EN: ChristmasCopy = {
  topic: {
    title: "Which Christmas film should we watch tonight?",
    excerpt:
      "Six questions. One hundred Christmas films. One pick made for tonight.",
    description:
      "Answer six questions about company, mood, festive spirit, era and taste to get one Christmas film recommendation from 100 films, with rerolls weighted by list appearances.",
  },
  quiz: {
    progressLabel: "Progress",
    questionOf: "Question {current} of {total}",
    previous: "Previous",
    change: "Show me another",
    retry: "Retake quiz",
    reset: "Start over",
    viewFilm: "View film details",
    match: "{score} / {max} match",
    roundCompleteTitle: "That's every one of the {total} films for this round",
    roundCompleteBody: "Start over and try a different set of answers.",
    emptyTitle: "No films fit these answers",
    emptyBody: "Try loosening a condition or two.",
  },
  result: {
    facts: {
      who: "Best for",
      mood: "Mood",
      level: "Christmas level",
      era: "Era",
      taste: "Taste",
      other: "Also",
    },
    kidSafe: "Kid-safe",
    animation: "Animated",
    english: "English-language",
    nonEnglish: "Non-English · subtitles",
  },
};

const QUESTION_PROMPTS_ZH = [
  "今晚和谁一起看？",
  "想要什么感觉？",
  "圣诞味要多浓？",
  "新片还是老片？",
  "你的口味偏哪边？",
] as const;

const QUESTION_PROMPTS_EN = [
  "Who's watching tonight?",
  "What are you in the mood for?",
  "How Christmassy should it feel?",
  "New or classic?",
  "Where do your tastes lean?",
  "Are subtitles okay?",
] as const;

const WHO_LABELS_EN: Record<ChristmasWho, string> = {
  一个人: "Alone",
  和对象: "Date night",
  "和家人（有小孩）": "Family with kids",
  和朋友: "With friends",
};

const MOOD_LABELS_EN: Record<ChristmasMood, string> = {
  暖心治愈: "Heartwarming & cosy",
  笑到停不下: "Non-stop laughs",
  心跳刺激: "Heart-pounding thrills",
  有点心酸: "A little bittersweet",
};

const LEVEL_LABELS_EN: Record<ChristmasLevel, string> = {
  越浓越好: "As festive as it gets",
  有节日氛围就行: "Some holiday spirit",
  圣诞只是背景: "Christmas is just the backdrop",
};

const ERA_LABELS_ZH: Record<ChristmasEraAnswer, string> = {
  "1970前": "黑白老片也想看（1970前）",
  "1970-1999": "八九十年代的童年味（1970-1999）",
  "2000后": "最好是 2000 年后（2000后）",
  无所谓: "无所谓",
};

const ERA_LABELS_EN: Record<ChristmasEraAnswer, string> = {
  "1970前": "Black-and-white classics (pre-1970)",
  "1970-1999": "70s–90s nostalgia (1970–1999)",
  "2000后": "Prefer 2000 or later (2000+)",
  无所谓: "Doesn't matter",
};

const TASTE_LABELS_EN: Record<ChristmasTaste, string> = {
  大众爆米花: "Crowd-pleasing popcorn",
  有口碑不烧脑: "Well-reviewed, easy watch",
  文艺烧脑的: "Arthouse and demanding",
};

const SUBTITLE_LABELS_EN: Record<ChristmasSubtitleChoice, string> = {
  可以: "That's fine",
  最好不要: "Better not",
};

const SHORT_ERA_LABELS: Record<Locale, Record<ChristmasEra, string>> = {
  zh: {
    "1970前": "1970前",
    "1970-1999": "1970-1999",
    "2000后": "2000后",
  },
  en: {
    "1970前": "Pre-1970",
    "1970-1999": "1970–1999",
    "2000后": "2000+",
  },
};

export function getChristmasCopy(locale: Locale): ChristmasCopy {
  return locale === "zh" ? COPY_ZH : COPY_EN;
}

export function getChristmasQuestions(locale: Locale): ChristmasQuizQuestion[] {
  if (locale === "zh") {
    return [
      {
        id: "who",
        prompt: QUESTION_PROMPTS_ZH[0],
        options: CHRISTMAS_WHO.map((value) => ({ value, label: value })),
      },
      {
        id: "mood",
        prompt: QUESTION_PROMPTS_ZH[1],
        options: CHRISTMAS_MOODS.map((value) => ({ value, label: value })),
      },
      {
        id: "christmas_level",
        prompt: QUESTION_PROMPTS_ZH[2],
        options: CHRISTMAS_LEVELS.map((value) => ({ value, label: value })),
      },
      {
        id: "era",
        prompt: QUESTION_PROMPTS_ZH[3],
        options: (
          ["1970前", "1970-1999", "2000后", "无所谓"] as const
        ).map((value) => ({ value, label: ERA_LABELS_ZH[value] })),
      },
      {
        id: "taste",
        prompt: QUESTION_PROMPTS_ZH[4],
        options: CHRISTMAS_TASTES.map((value) => ({ value, label: value })),
      },
    ];
  }

  return [
    {
      id: "who",
      prompt: QUESTION_PROMPTS_EN[0],
      options: CHRISTMAS_WHO.map((value) => ({
        value,
        label: WHO_LABELS_EN[value],
      })),
    },
    {
      id: "mood",
      prompt: QUESTION_PROMPTS_EN[1],
      options: CHRISTMAS_MOODS.map((value) => ({
        value,
        label: MOOD_LABELS_EN[value],
      })),
    },
    {
      id: "christmas_level",
      prompt: QUESTION_PROMPTS_EN[2],
      options: CHRISTMAS_LEVELS.map((value) => ({
        value,
        label: LEVEL_LABELS_EN[value],
      })),
    },
    {
      id: "era",
      prompt: QUESTION_PROMPTS_EN[3],
      options: (
        ["1970前", "1970-1999", "2000后", "无所谓"] as const
      ).map((value) => ({ value, label: ERA_LABELS_EN[value] })),
    },
    {
      id: "taste",
      prompt: QUESTION_PROMPTS_EN[4],
      options: CHRISTMAS_TASTES.map((value) => ({
        value,
        label: TASTE_LABELS_EN[value],
      })),
    },
    {
      id: "non_english",
      prompt: QUESTION_PROMPTS_EN[5],
      options: CHRISTMAS_SUBTITLE_CHOICES.map((value) => ({
        value,
        label: SUBTITLE_LABELS_EN[value],
      })),
    },
  ];
}

export function getChristmasOptionLabel(
  locale: Locale,
  questionId: ChristmasQuestionId,
  value: string,
): string {
  const question = getChristmasQuestions(locale).find(
    (item) => item.id === questionId,
  );
  return question?.options.find((option) => option.value === value)?.label ?? value;
}

export function getChristmasEraShortLabel(
  locale: Locale,
  era: ChristmasEra,
): string {
  return SHORT_ERA_LABELS[locale][era];
}