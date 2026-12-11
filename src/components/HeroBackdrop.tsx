"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { IMAGE_RETRIES, proxiedImage, retriedImage } from "@/lib/images";
import { cn } from "@/lib/utils";
import { useImageProxy } from "./ImageProxyProvider";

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
  const { useProxy, engageProxy } = useImageProxy();
  const [retries, setRetries] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [proxyMode, setProxyMode] = useState(false);
  const highRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setRetries(0);
    setLoaded(false);
    setFailed(false);
    setProxyMode(false);
  }, [high]);

  useEffect(() => {
    if (useProxy && !loaded) setProxyMode(true);
  }, [useProxy, loaded]);

  const useProxied = proxyMode || (useProxy && !loaded);
  const lowSrc = useProxy ? proxiedImage(low) : low;
  const highSrc = useProxied
    ? proxiedImage(high)
    : retries > 0
      ? retriedImage(high, retries)
      : high;

  useEffect(() => {
    // A cached original can finish before hydration, in which case onLoad
    // never fires and the high-resolution layer would stay invisible.
    const image = highRef.current;
    if (image?.complete && image.naturalWidth > 0) setLoaded(true);
  }, [highSrc]);

  return (
    <>
      <Image
        src={lowSrc}
        alt=""
        fill
        priority
        sizes="100vw"
        className="hero-backdrop-image scale-105 object-cover blur-lg"
      />
      {!failed && (
        <Image
          ref={highRef}
          key={`${useProxied ? "proxy" : "direct"}-${retries}`}
          src={highSrc}
          alt=""
          fill
          sizes="100vw"
          onLoad={() => setLoaded(true)}
          onError={() => {
            if (useProxied) {
              setFailed(true);
              return;
            }
            if (retries < IMAGE_RETRIES) {
              setRetries((current) => current + 1);
              return;
            }
            engageProxy();
          }}
          className={cn(
            "hero-backdrop-image object-cover transition-opacity duration-300 ease-soft",
            loaded ? "opacity-100" : "opacity-0",
          )}
        />
      )}
    </>
  );
}
