import type { Metadata } from "next";
import ChristmasMovieQuiz from "@/components/ChristmasMovieQuiz";
import { CHRISTMAS_MOVIES } from "@/lib/christmasMovies";
import { getChristmasCopy } from "@/lib/christmasQuiz";
import { getLocale } from "@/lib/i18n";

const GOLD = "var(--xmas-gold)";
const BERRY = "var(--xmas-berry)";
const PINE = "var(--xmas-pine)";

const GARLAND_LIGHTS = [
  { x: 62, y: 12, color: GOLD },
  { x: 120, y: 17, color: BERRY },
  { x: 178, y: 12, color: GOLD },
  { x: 302, y: 12, color: PINE },
  { x: 360, y: 17, color: GOLD },
  { x: 418, y: 12, color: BERRY },
  { x: 542, y: 12, color: GOLD },
  { x: 600, y: 17, color: PINE },
  { x: 658, y: 12, color: GOLD },
  { x: 782, y: 12, color: BERRY },
  { x: 840, y: 17, color: GOLD },
  { x: 898, y: 12, color: PINE },
  { x: 1022, y: 12, color: GOLD },
  { x: 1080, y: 17, color: BERRY },
  { x: 1138, y: 12, color: GOLD },
];

const CHRISTMAS_LIGHTS = [
  { x: 190, y: 67, color: GOLD },
  { x: 227, y: 81, color: BERRY },
  { x: 267, y: 88, color: GOLD },
  { x: 320, y: 90, color: PINE },
  { x: 367, y: 82, color: GOLD },
  { x: 411, y: 75, color: BERRY },
  { x: 461, y: 69, color: GOLD },
  { x: 511, y: 68, color: PINE },
  { x: 541, y: 70, color: GOLD },
];

const SNOWFLAKES = [
  { x: 462, y: 128, scale: 1.05, color: GOLD, opacity: 0.34 },
  { x: 532, y: 198, scale: 0.72, color: PINE, opacity: 0.28 },
  { x: 356, y: 176, scale: 0.6, color: GOLD, opacity: 0.26 },
  { x: 252, y: 120, scale: 0.5, color: PINE, opacity: 0.24 },
  { x: 522, y: 112, scale: 0.44, color: GOLD, opacity: 0.28 },
  { x: 176, y: 188, scale: 0.42, color: PINE, opacity: 0.2 },
];

const SPARKLES = [
  { x: 332, y: 112, scale: 0.55, color: GOLD, opacity: 0.4 },
  { x: 412, y: 102, scale: 0.7, color: GOLD, opacity: 0.32 },
  { x: 545, y: 146, scale: 0.5, color: GOLD, opacity: 0.36 },
  { x: 226, y: 156, scale: 0.46, color: GOLD, opacity: 0.26 },
  { x: 488, y: 238, scale: 0.4, color: BERRY, opacity: 0.3 },
];

const PINE_TREES = [
  { x: 40, scale: 0.6, opacity: 0.15 },
  { x: 123, scale: 0.47, opacity: 0.14 },
  { x: 196, scale: 0.7, opacity: 0.15 },
  { x: 900, scale: 0.55, opacity: 0.15 },
  { x: 1008, scale: 0.7, opacity: 0.16 },
  { x: 1102, scale: 0.5, opacity: 0.14 },
  { x: 1168, scale: 0.64, opacity: 0.15 },
  { x: 0, scale: 0.86, opacity: 0.23 },
  { x: 84, scale: 0.74, opacity: 0.23 },
  { x: 812, scale: 0.68, opacity: 0.21 },
  { x: 932, scale: 0.92, opacity: 0.24 },
  { x: 1038, scale: 0.8, opacity: 0.22 },
  { x: 1146, scale: 0.9, opacity: 0.23 },
  { x: 162, scale: 1.02, opacity: 0.25 },
  { x: 770, scale: 0.72, opacity: 0.22 },
  { x: 1082, scale: 1.1, opacity: 0.25 },
];

const BOTTOM_FLAKES = [
  { x: 118, y: 74, scale: 0.72, color: GOLD, opacity: 0.28 },
  { x: 322, y: 112, scale: 0.58, color: PINE, opacity: 0.24 },
  { x: 548, y: 68, scale: 0.42, color: GOLD, opacity: 0.24 },
  { x: 708, y: 96, scale: 0.5, color: PINE, opacity: 0.22 },
  { x: 892, y: 78, scale: 0.62, color: GOLD, opacity: 0.26 },
  { x: 1092, y: 122, scale: 0.84, color: GOLD, opacity: 0.3 },
  { x: 1012, y: 172, scale: 0.5, color: PINE, opacity: 0.22 },
];

const BOTTOM_SPARKLES = [
  { x: 236, y: 58, scale: 0.52, color: GOLD, opacity: 0.36 },
  { x: 430, y: 92, scale: 0.4, color: GOLD, opacity: 0.3 },
  { x: 636, y: 42, scale: 0.46, color: GOLD, opacity: 0.34 },
  { x: 808, y: 64, scale: 0.58, color: BERRY, opacity: 0.28 },
  { x: 982, y: 104, scale: 0.44, color: GOLD, opacity: 0.3 },
  { x: 1152, y: 58, scale: 0.38, color: GOLD, opacity: 0.28 },
];

function Snowflake({
  x,
  y,
  scale,
  color,
  opacity,
}: {
  x: number;
  y: number;
  scale: number;
  color: string;
  opacity: number;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      opacity={opacity}
      stroke={color}
      strokeWidth="1.25"
      strokeLinecap="round"
      fill="none"
    >
      {[0, 60, 120].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path d="M0 0V-20M0 -9L-4.5 -13.5M0 -9L4.5 -13.5M0 -15L-3 -18M0 -15L3 -18" />
        </g>
      ))}
      <circle r="1.5" fill={color} stroke="none" />
    </g>
  );
}

function Sparkle({
  x,
  y,
  scale,
  color,
  opacity,
}: {
  x: number;
  y: number;
  scale: number;
  color: string;
  opacity: number;
}) {
  return (
    <path
      d="M0 -8C1.2 -2 2 -1.2 8 0C2 1.2 1.2 2 0 8C-1.2 2 -2 1.2 -8 0C-2 -1.2 -1.2 -2 0 -8Z"
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill={color}
      opacity={opacity}
    />
  );
}

function ChristmasBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="christmas-snowfield absolute inset-0" />

      <svg
        className="absolute inset-x-0 top-14 h-7 w-full xl:hidden"
        viewBox="0 0 1200 28"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <path
          d="M0 3C80 22 160 22 240 3C320 22 400 22 480 3C560 22 640 22 720 3C800 22 880 22 960 3C1040 22 1120 22 1200 3"
          stroke="var(--xmas-gold-line)"
          strokeWidth="1.2"
        />
        {GARLAND_LIGHTS.map((light) => (
          <g
            key={`${light.x}-${light.y}`}
            transform={`translate(${light.x} ${light.y})`}
          >
            <circle r="6" fill={light.color} opacity="0.12" />
            <circle r="2.2" fill={light.color} opacity="0.85" />
          </g>
        ))}
      </svg>

      <svg
        className="absolute top-0 right-0 hidden h-auto w-[460px] max-w-[42vw] xl:block"
        viewBox="0 0 560 320"
        fill="none"
      >
        <path
          d="M96 -6C150 66 250 104 350 86C402 76 500 58 560 74"
          stroke="var(--xmas-gold-line)"
          strokeWidth="1.5"
        />
        {CHRISTMAS_LIGHTS.map((light) => (
          <g
            key={`${light.x}-${light.y}`}
            transform={`translate(${light.x} ${light.y})`}
          >
            <circle cy="10" r="11" fill={light.color} opacity="0.12" />
            <path
              d="M0 0V4.5"
              stroke="var(--xmas-gold-line)"
              strokeWidth="1.4"
            />
            <ellipse
              cy="9.5"
              rx="3.4"
              ry="5"
              fill={light.color}
              opacity="0.9"
            />
            <ellipse
              cx="-1"
              cy="8"
              rx="1"
              ry="1.7"
              fill="#fff"
              opacity="0.4"
            />
          </g>
        ))}

        {SNOWFLAKES.map((flake) => (
          <Snowflake key={`${flake.x}-${flake.y}`} {...flake} />
        ))}
        {SPARKLES.map((sparkle) => (
          <Sparkle key={`${sparkle.x}-${sparkle.y}`} {...sparkle} />
        ))}
      </svg>

      <svg
        className="absolute inset-x-0 bottom-0 h-auto w-full"
        viewBox="0 0 1200 340"
        fill="none"
      >
        <defs>
          <path
            id="xmas-pine"
            d="M0 -124L-24 -82H-10L-36 -42H-16L-48 0H-6V12H6V0H48L16 -42H36L10 -82H24Z"
          />
        </defs>

        <path
          d="M0 268C150 236 270 262 410 270C560 278 640 236 800 246C930 254 1050 228 1200 248V340H0Z"
          fill="var(--xmas-pine)"
          opacity="0.07"
        />

        {BOTTOM_FLAKES.map((flake) => (
          <Snowflake key={`${flake.x}-${flake.y}`} {...flake} />
        ))}
        {BOTTOM_SPARKLES.map((sparkle) => (
          <Sparkle key={`${sparkle.x}-${sparkle.y}`} {...sparkle} />
        ))}

        {PINE_TREES.map((tree, index) => (
          <use
            key={index}
            href="#xmas-pine"
            transform={`translate(${tree.x} 338) scale(${tree.scale})`}
            fill="var(--xmas-pine)"
            opacity={tree.opacity}
          />
        ))}

        <path
          d="M0 316C180 296 300 320 480 308C660 296 780 324 960 308C1070 300 1150 312 1200 306V340H0Z"
          fill="var(--bg)"
          opacity="0.86"
        />
      </svg>
    </div>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { topic } = getChristmasCopy(locale);
  const title = topic.title;

  return {
    title,
    description: topic.description,
    alternates: { canonical: "/topics/christmas-movies" },
    openGraph: {
      title: `${title} · GFED`,
      description: topic.description,
      type: "website",
      locale: locale === "zh" ? "zh_CN" : "en_US",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function ChristmasMoviesPage() {
  const locale = await getLocale();
  const copy = getChristmasCopy(locale);

  return (
    <div className="christmas-topic relative isolate -mt-14 overflow-hidden pt-14">
      <ChristmasBackdrop />

      <div className="shell relative z-10 pt-6 pb-10 sm:pt-8 sm:pb-12">
        <h1
          className={
            (locale === "en"
              ? "w-full text-pretty font-title text-[32px] leading-[1.1] font-semibold tracking-[-0.035em] text-text"
              : "w-full text-pretty font-title text-[30px] leading-[1.1] font-semibold tracking-[-0.03em] text-text sm:text-[40px]") +
            " christmas-topic-title"
          }
        >
          {copy.topic.title}
        </h1>

        <div className="christmas-quiz-shell mx-auto mt-6 w-full max-w-[860px] sm:mt-8">
          <ChristmasMovieQuiz
            key={locale}
            locale={locale}
            movies={CHRISTMAS_MOVIES}
          />
        </div>
      </div>
    </div>
  );
}