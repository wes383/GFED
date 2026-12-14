"use client";

import { useEffect, useRef, useState } from "react";
import { proxiedImage } from "@/lib/images";
import { cn } from "@/lib/utils";
import { useImageProxy } from "./ImageProxyProvider";

interface Candidate {
  src: string;
  width: number;
}

interface Props {
  /** Small copy that paints immediately. */
  low: string;
  /** Candidate sizes for the sharp layer, smallest first. */
  high: Candidate[];
}

/**
 * Two-layer hero. The low-resolution copy is blurred and sits behind the
 * sharper layer, so a slow connection still shows the right colours
 * immediately. The sharp layer ships a srcset of TMDB's documented sizes and
 * lets the browser pick the cheapest file that covers the viewport; the
 * original is only requested when nothing smaller is wide enough.
 * Both layers share the alpha mask that fades them into the page.
 */
export default function HeroBackdrop({ low, high }: Props) {
  const { useProxy, engageProxy } = useImageProxy();
  const [loaded, setLoaded] = useState(false);
  const [loadedViaProxy, setLoadedViaProxy] = useState(false);
  const [failed, setFailed] = useState(false);
  const highRef = useRef<HTMLImageElement>(null);

  const sourceKey = high.map((candidate) => candidate.src).join(" ");

  useEffect(() => {
    setLoaded(false);
    setLoadedViaProxy(false);
    setFailed(false);
  }, [sourceKey]);

  // Once a layer arrives through the proxy it stays there; flipping back to the
  // direct host after loading is what made the artwork flash.
  const useProxied = loadedViaProxy || (useProxy && !loaded);
  const resolve = (src: string) => (useProxied ? proxiedImage(src) : src);
  const lowSrc = resolve(low);
  const highSrc = resolve(high[high.length - 1].src);
  const highSrcSet = high
    .map((candidate) => `${resolve(candidate.src)} ${candidate.width}w`)
    .join(", ");

  useEffect(() => {
    // A cached file can finish before hydration, in which case onLoad never
    // fires and the sharp layer would stay invisible.
    const image = highRef.current;
    if (image?.complete && image.naturalWidth > 0) {
      setLoaded(true);
      setLoadedViaProxy(useProxied);
    }
  }, [highSrc, useProxied]);

  return (
    <>
      <img
        src={lowSrc}
        alt=""
        fetchPriority="high"
        className="hero-backdrop-image absolute inset-0 h-full w-full scale-105 object-cover blur-lg"
      />
      {!failed && (
        <img
          ref={highRef}
          key={useProxied ? "proxy" : "direct"}
          src={highSrc}
          srcSet={highSrcSet}
          sizes="100vw"
          alt=""
          onLoad={() => {
            setLoaded(true);
            setLoadedViaProxy(useProxied);
          }}
          onError={() => {
            // A single failure switches the whole visit to the proxy.
            if (useProxied) {
              setFailed(true);
              return;
            }
            engageProxy();
          }}
          className={cn(
            "hero-backdrop-image absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ease-soft",
            loaded ? "opacity-100" : "opacity-0",
          )}
        />
      )}
    </>
  );
}
