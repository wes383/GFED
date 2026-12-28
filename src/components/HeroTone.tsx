"use client";

import { useEffect } from "react";
import { proxiedImage } from "@/lib/images";

const SAMPLE_WIDTH = 24;
const SAMPLE_HEIGHT = 12;
/** Relative luminance of the ink colour used by the light-tone header. */
const INK_LUMINANCE = 0.0575;
/** Ignore the most extreme 2% of pixels when judging the text area. */
const CONTRAST_PERCENTILE = 0.02;
/** Below this ratio, give the whole header side a shared rounded background. */
const MIN_CONTRAST = 4.5;
/** Keep the adaptive background translucent even when it needs to be strong. */
const MIN_BG_ALPHA = 0.2;
const MAX_BG_ALPHA = 0.9;
const LIGHT_TEXT = [20, 21, 23];
const DARK_TEXT = [255, 255, 255];
const LIGHT_MUTED_ALPHA = 0.78;
const DARK_MUTED_ALPHA = 0.9;

const TONE_SIDE: Record<string, "left" | "right"> = {
  logo: "left",
  awards: "left",
  lists: "left",
  movies: "left",
  topics: "left",
  search: "right",
  menu: "right",
  theme: "right",
  locale: "right",
};

interface PixelRange {
  minLuminance: number;
  minColor: number[];
  maxLuminance: number;
  maxColor: number[];
}

interface RegionSample {
  region: HTMLElement;
  white: number;
  ink: number;
  range: PixelRange;
}

/** Viewport rects covered by actual text nodes and icons, not empty padding. */
function inkRects(element: HTMLElement) {
  const rects: DOMRect[] = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();

  while (node) {
    if (node.textContent?.trim()) {
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const rect of Array.from(range.getClientRects())) {
        if (rect.width > 0 && rect.height > 0) rects.push(rect);
      }
    }
    node = walker.nextNode();
  }

  for (const icon of element.querySelectorAll("svg")) {
    const rect = icon.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) rects.push(rect);
  }

  return rects;
}

function sampleRect(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  rect: DOMRect,
  heroRect: DOMRect,
  scale: number,
  cropX: number,
  cropY: number,
  whiteContrasts: number[],
  inkContrasts: number[],
  range: PixelRange,
) {
  const left = Math.max(0, rect.left - heroRect.left);
  const top = Math.max(0, rect.top - heroRect.top);
  const right = Math.min(heroRect.width, rect.right - heroRect.left);
  const bottom = Math.min(heroRect.height, rect.bottom - heroRect.top);
  if (right <= left || bottom <= top) return;

  const sourceX = (cropX + left) / scale;
  const sourceY = (cropY + top) / scale;
  const sourceWidth = (right - left) / scale;
  const sourceHeight = (bottom - top) / scale;

  context.clearRect(0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT);
  context.drawImage(
    image,
    sourceX,
    sourceY,
    Math.max(1, sourceWidth),
    Math.max(1, sourceHeight),
    0,
    0,
    SAMPLE_WIDTH,
    SAMPLE_HEIGHT,
  );

  const { data } = context.getImageData(0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT);

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const value = luminance(r, g, b);

    if (value < range.minLuminance) {
      range.minLuminance = value;
      range.minColor = [r, g, b];
    }
    if (value > range.maxLuminance) {
      range.maxLuminance = value;
      range.maxColor = [r, g, b];
    }

    whiteContrasts.push(1.05 / (value + 0.05));
    inkContrasts.push((value + 0.05) / (INK_LUMINANCE + 0.05));
  }
}

/** Nearest-rank percentile; the input array is sorted in place. */
function percentile(values: number[], rank: number) {
  values.sort((a, b) => a - b);
  const index = Math.min(
    values.length - 1,
    Math.max(0, Math.floor((values.length - 1) * rank)),
  );
  return values[index];
}

/** Minimum pill opacity that reaches the contrast target for one pixel. */
function requiredAlpha(
  color: number[],
  pill: number[],
  text: number[],
  textAlpha: number,
) {
  let low = 0;
  let high = 1;

  for (let i = 0; i < 18; i++) {
    const alpha = (low + high) / 2;
    const background = [
      pill[0] * alpha + color[0] * (1 - alpha),
      pill[1] * alpha + color[1] * (1 - alpha),
      pill[2] * alpha + color[2] * (1 - alpha),
    ];
    const backgroundLuminance = luminance(
      background[0],
      background[1],
      background[2],
    );
    const renderedText = [
      text[0] * textAlpha + background[0] * (1 - textAlpha),
      text[1] * textAlpha + background[1] * (1 - textAlpha),
      text[2] * textAlpha + background[2] * (1 - textAlpha),
    ];
    const textLuminance = luminance(
      renderedText[0],
      renderedText[1],
      renderedText[2],
    );
    const contrast =
      (Math.max(backgroundLuminance, textLuminance) + 0.05) /
      (Math.min(backgroundLuminance, textLuminance) + 0.05);

    if (contrast >= MIN_CONTRAST) high = alpha;
    else low = alpha;
  }

  return Math.min(MAX_BG_ALPHA, Math.max(MIN_BG_ALPHA, high));
}

/**
 * Samples the backdrop behind each header control. Each candidate is judged by
 * its low-percentile contrast over the pixels under the control's text and
 * icons, so compression noise and tiny highlights cannot flip the whole
 * control. If any control on one side falls below 4.5:1, all three controls on
 * that side use the active theme's ink and a shared translucent background
 * whose opacity is computed from the side's darkest/brightest backdrop pixel.
 */
export default function HeroTone({ src }: { src: string }) {
  useEffect(() => {
    const image = new Image();
    image.crossOrigin = "anonymous";

    let cancelled = false;
    let frame = 0;

    // The pending glass stays until sampling settles; from then on the header
    // either keeps a computed background or drops it entirely.
    delete document.body.dataset.heroReady;

    const finish = () => {
      document.body.dataset.heroReady = "true";
    };

    const analyze = () => {
      if (cancelled || !image.complete || image.naturalWidth === 0) return;

      const hero = document.querySelector<HTMLElement>("[data-hero-backdrop]");
      const header = document.querySelector<HTMLElement>("header");
      if (!hero || !header) return;

      const heroRect = hero.getBoundingClientRect();
      if (heroRect.width === 0 || heroRect.height === 0) return;

      // The image is object-cover and centred; account for both crops.
      const scale = Math.max(
        heroRect.width / image.naturalWidth,
        heroRect.height / image.naturalHeight,
      );
      const cropX = (image.naturalWidth * scale - heroRect.width) / 2;
      const cropY = (image.naturalHeight * scale - heroRect.height) / 2;

      const canvas = document.createElement("canvas");
      canvas.width = SAMPLE_WIDTH;
      canvas.height = SAMPLE_HEIGHT;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) return;

      try {
        const sides: Record<
          "left" | "right",
          { regions: HTMLElement[]; samples: RegionSample[] }
        > = {
          left: { regions: [], samples: [] },
          right: { regions: [], samples: [] },
        };

        for (const region of header.querySelectorAll<HTMLElement>(
          "[data-tone-region]",
        )) {
          const key = region.dataset.toneRegion;
          const side = key ? TONE_SIDE[key] : undefined;
          if (!side) continue;

          sides[side].regions.push(region);

          const controls = region.matches("a, button")
            ? [region]
            : Array.from(region.querySelectorAll<HTMLElement>("a, button"));

          const whiteContrasts: number[] = [];
          const inkContrasts: number[] = [];
          const range: PixelRange = {
            minLuminance: 1,
            minColor: [0, 0, 0],
            maxLuminance: 0,
            maxColor: [0, 0, 0],
          };

          for (const control of controls) {
            // The expanded search field has its own surface and palette.
            if (control.closest('[role="search"]')) continue;

            const style = getComputedStyle(control);
            if (style.visibility === "hidden" || style.display === "none") {
              continue;
            }

            for (const rect of inkRects(control)) {
              sampleRect(
                context,
                image,
                rect,
                heroRect,
                scale,
                cropX,
                cropY,
                whiteContrasts,
                inkContrasts,
                range,
              );
            }
          }

          if (whiteContrasts.length === 0) continue;

          sides[side].samples.push({
            region,
            white: percentile(whiteContrasts, CONTRAST_PERCENTILE),
            ink: percentile(inkContrasts, CONTRAST_PERCENTILE),
            range,
          });
        }

        for (const side of ["left", "right"] as const) {
          const { regions, samples } = sides[side];
          if (samples.length === 0) continue;

          const weak = samples.some(
            ({ white, ink }) => Math.max(white, ink) < MIN_CONTRAST,
          );

          if (weak) {
            const darkest = samples.reduce((best, sample) =>
              sample.range.minLuminance < best.range.minLuminance
                ? sample
                : best,
            ).range.minColor;
            const brightest = samples.reduce((best, sample) =>
              sample.range.maxLuminance > best.range.maxLuminance
                ? sample
                : best,
            ).range.maxColor;

            const lightAlpha = Math.max(
              requiredAlpha(darkest, [255, 255, 255], LIGHT_TEXT, 1),
              requiredAlpha(
                darkest,
                [255, 255, 255],
                LIGHT_TEXT,
                LIGHT_MUTED_ALPHA,
              ),
            );
            const darkAlpha = Math.max(
              requiredAlpha(brightest, [0, 0, 0], DARK_TEXT, 1),
              requiredAlpha(brightest, [0, 0, 0], DARK_TEXT, DARK_MUTED_ALPHA),
            );

            for (const { region, white, ink } of samples) {
              region.dataset.heroTone = white >= ink ? "dark" : "light";
            }
            for (const region of regions) {
              region.dataset.heroContrast = "weak";
              region.style.setProperty(
                "--hero-header-bg-light",
                `rgba(255, 255, 255, ${lightAlpha})`,
              );
              region.style.setProperty(
                "--hero-header-bg-dark",
                `rgba(0, 0, 0, ${darkAlpha})`,
              );
            }
          } else {
            for (const region of regions) {
              delete region.dataset.heroContrast;
              region.style.removeProperty("--hero-header-bg-light");
              region.style.removeProperty("--hero-header-bg-dark");
            }
            for (const { region, white, ink } of samples) {
              region.dataset.heroTone = white >= ink ? "dark" : "light";
            }
          }
        }
      } catch {
        // Canvas tainted despite CORS; keep the theme-coloured fallback.
      }
    };

    image.onload = () => {
      analyze();
      finish();
    };
    image.onerror = finish;
    // The sample always goes through the proxy: TMDB's image host drops the
    // CORS header on some responses, which would make the pixel read fail and
    // leave the header with its default grey ink. The visible artwork keeps
    // using whichever host the visitor needs.
    image.src = proxiedImage(src);

    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(analyze);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      delete document.body.dataset.heroReady;

      for (const region of document.querySelectorAll<HTMLElement>(
        "header [data-tone-region]",
      )) {
        delete region.dataset.heroTone;
        delete region.dataset.heroContrast;
        region.style.removeProperty("--hero-header-bg-light");
        region.style.removeProperty("--hero-header-bg-dark");
      }
    };
  }, [src]);

  return null;
}

function luminance(r: number, g: number, b: number) {
  const channel = (value: number) => {
    const scaled = value / 255;
    return scaled <= 0.04045
      ? scaled / 12.92
      : ((scaled + 0.055) / 1.055) ** 2.4;
  };

  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
