"use client";

import { useEffect } from "react";

const SAMPLE_WIDTH = 24;
const SAMPLE_HEIGHT = 12;
/** Relative luminance of the ink colour used by the light-tone header. */
const INK_LUMINANCE = 0.0575;
/** Ignore the most extreme 2% of pixels when judging the text area. */
const CONTRAST_PERCENTILE = 0.02;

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
    const value = luminance(data[i], data[i + 1], data[i + 2]);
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

/**
 * Samples the backdrop behind each header control and gives that control its
 * own white or near-black ink. Each candidate is judged by its low-percentile
 * contrast over the pixels under the control's text and icons, so compression
 * noise and tiny highlights cannot flip the whole control.
 */
export default function HeroTone({ src }: { src: string }) {
  useEffect(() => {
    const image = new Image();
    image.crossOrigin = "anonymous";

    let cancelled = false;
    let frame = 0;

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
        for (const region of header.querySelectorAll<HTMLElement>(
          "[data-tone-region]",
        )) {
          const controls = region.matches("a, button")
            ? [region]
            : Array.from(region.querySelectorAll<HTMLElement>("a, button"));

          const whiteContrasts: number[] = [];
          const inkContrasts: number[] = [];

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
              );
            }
          }

          if (whiteContrasts.length === 0) continue;

          const white = percentile(whiteContrasts, CONTRAST_PERCENTILE);
          const ink = percentile(inkContrasts, CONTRAST_PERCENTILE);

          region.dataset.heroTone = white >= ink ? "dark" : "light";
        }
      } catch {
        // Canvas tainted despite CORS; keep the theme-coloured fallback.
      }
    };

    image.onload = analyze;
    image.src = src;

    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(analyze);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);

      for (const region of document.querySelectorAll<HTMLElement>(
        "header [data-tone-region]",
      )) {
        delete region.dataset.heroTone;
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
