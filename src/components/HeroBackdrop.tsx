"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface Props {
  /** Small copy that paints immediately. */
  low: string;
  /** Full-resolution artwork that fades in once decoded. */
  high: string;
}

/**
 * Two-layer hero. The low-resolution copy is blurred and sits behind the
 * original, so a slow connection still shows the right colours immediately.
 * Both layers share the alpha mask that fades them into the page.
 */
export default function HeroBackdrop({ low, high }: Props) {
  const [loaded, setLoaded] = useState(false);
  const highRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    // A cached original can finish before hydration, in which case onLoad
    // never fires and the high-resolution layer would stay invisible.
    const image = highRef.current;
    if (image?.complete && image.naturalWidth > 0) setLoaded(true);
  }, []);

  return (
    <>
      <Image
        src={low}
        alt=""
        fill
        priority
        sizes="100vw"
        className="hero-backdrop-image scale-105 object-cover blur-lg"
      />
      <Image
        ref={highRef}
        src={high}
        alt=""
        fill
        sizes="100vw"
        onLoad={() => setLoaded(true)}
        className={cn(
          "hero-backdrop-image object-cover transition-opacity duration-300 ease-soft",
          loaded ? "opacity-100" : "opacity-0",
        )}
      />
    </>
  );
}
