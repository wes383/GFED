"use client";

import { useEffect } from "react";

const SAMPLE_WIDTH = 24;
const SAMPLE_HEIGHT = 12;
/** Relative luminance of the ink colour used by the light-tone header. */
const INK_LUMINANCE = 0.0575;
const REGIONS = ["left", "right"] as const;

const toneKey = (region: (typeof REGIONS)[number]) =>
  `heroTone${region[0].toUpperCase()}${region.slice(1)}`;

/**
 * Samples the backdrop behind each side of the header and flips that side's
 * ink to whichever of white/near-black has the higher WCAG contrast. The two
 * sides often sit on very different parts of the still.
 */
export default function HeroTone({ src }: { src: string }) {
  useEffect(() => {
    const root = document.documentElement;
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

      for (const region of REGIONS) {
        const container = header.querySelector<HTMLElement>(
          `[data-tone-region="${region}"]`,
        );
        if (!container) continue;

        const samples: number[] = [];

        for (const element of container.querySelectorAll<HTMLElement>(
          "a, button",
        )) {
          const rect = element.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;

          const left = Math.max(0, rect.left - heroRect.left);
          const top = Math.max(0, rect.top - heroRect.top);
          const right = Math.min(heroRect.width, rect.right - heroRect.left);
          const bottom = Math.min(heroRect.height, rect.bottom - heroRect.top);
          if (right <= left || bottom <= top) continue;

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

          try {
            const { data } = context.getImageData(
              0,
              0,
              SAMPLE_WIDTH,
              SAMPLE_HEIGHT,
            );
            let sum = 0;
            for (let i = 0; i < data.length; i += 4) {
              sum += luminance(data[i], data[i + 1], data[i + 2]);
            }
            samples.push(sum / (data.length / 4));
          } catch {
            // Canvas tainted despite CORS; keep the theme-coloured fallback.
            return;
          }
        }

        if (samples.length === 0) continue;

        const background =
          samples.reduce((total, value) => total + value, 0) / samples.length;
        const withWhite = 1.05 / (background + 0.05);
        const withInk = (background + 0.05) / INK_LUMINANCE;

        root.dataset[toneKey(region)] = withWhite >= withInk ? "dark" : "light";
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
      for (const region of REGIONS) delete root.dataset[toneKey(region)];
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
