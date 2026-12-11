import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_FONT = "Plus Jakarta Sans";

const [regular, semibold, bold] = await Promise.all([
  readFile(join(process.cwd(), "assets/og/PlusJakartaSans-Regular.woff")),
  readFile(join(process.cwd(), "assets/og/PlusJakartaSans-SemiBold.woff")),
  readFile(join(process.cwd(), "assets/og/PlusJakartaSans-Bold.woff")),
]);

export const OG_FONTS = [
  {
    name: OG_FONT,
    data: regular,
    weight: 400 as const,
    style: "normal" as const,
  },
  {
    name: OG_FONT,
    data: semibold,
    weight: 600 as const,
    style: "normal" as const,
  },
  {
    name: OG_FONT,
    data: bold,
    weight: 700 as const,
    style: "normal" as const,
  },
];
