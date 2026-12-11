import type { Locale } from "./prefs";

export const JOB_LABELS: Record<string, Record<Locale, string>> = {
  Director: { zh: "导演", en: "Director" },
  Writer: { zh: "编剧", en: "Writer" },
  Screenplay: { zh: "编剧", en: "Screenplay" },
  Story: { zh: "故事", en: "Story" },
  Producer: { zh: "制片人", en: "Producer" },
  "Executive Producer": { zh: "执行制片人", en: "Executive Producer" },
  Editor: { zh: "剪辑", en: "Editor" },
  "Director of Photography": { zh: "摄影", en: "Director of Photography" },
  "Original Music Composer": { zh: "配乐", en: "Original Music Composer" },
  "Production Design": { zh: "艺术指导", en: "Production Design" },
  "Costume Design": { zh: "服装设计", en: "Costume Design" },
  "Visual Effects Supervisor": {
    zh: "视觉特效",
    en: "Visual Effects Supervisor",
  },
};

export const JOB_RANK: Record<string, number> = {
  Director: 0,
  Writer: 1,
  Screenplay: 1,
  Story: 2,
  Producer: 3,
  "Executive Producer": 4,
  "Director of Photography": 5,
  Editor: 6,
  "Original Music Composer": 7,
  "Production Design": 8,
  "Costume Design": 9,
  "Visual Effects Supervisor": 10,
};

export const CREW_JOB_ORDER = [
  "Director",
  "Screenplay",
  "Writer",
  "Story",
  "Producer",
  "Executive Producer",
  "Director of Photography",
  "Editor",
  "Original Music Composer",
  "Production Design",
  "Costume Design",
];

export function jobLabel(job: string, locale: Locale) {
  return JOB_LABELS[job]?.[locale] ?? job;
}
