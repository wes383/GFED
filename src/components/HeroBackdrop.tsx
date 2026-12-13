"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { proxiedImage } from "@/lib/images";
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
  const [loaded, setLoaded] = useState(false);
  const [loadedViaProxy, setLoadedViaProxy] = useState(false);
  const [failed, setFailed] = useState(false);
  const highRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setLoaded(false);
    setLoadedViaProxy(false);
    setFailed(false);
  }, [high]);

  // Once a layer arrives through the proxy it stays there; flipping back to the
  // direct host after loading is what made the artwork flash.
  const useProxied = loadedViaProxy || (useProxy && !loaded);
  const lowSrc = useProxied ? proxiedImage(low) : low;
  const highSrc = useProxied ? proxiedImage(high) : high;

  useEffect(() => {
    // A cached original can finish before hydration, in which case onLoad
    // never fires and the high-resolution layer would stay invisible.
    const image = highRef.current;
    if (image?.complete && image.naturalWidth > 0) {
      setLoaded(true);
      setLoadedViaProxy(useProxied);
    }
  }, [highSrc, useProxied]);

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
          key={useProxied ? "proxy" : "direct"}
          src={highSrc}
          alt=""
          fill
          sizes="100vw"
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
            "hero-backdrop-image object-cover transition-opacity duration-300 ease-soft",
            loaded ? "opacity-100" : "opacity-0",
          )}
        />
      )}
    </>
  );
}
