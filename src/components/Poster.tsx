"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { proxiedImage } from "@/lib/images";
import { useImageProxy } from "./ImageProxyProvider";

interface Props {
  src: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
}

export default function Poster({ src, alt, sizes, priority }: Props) {
  const { useProxy, engageProxy } = useImageProxy();
  const [loaded, setLoaded] = useState(false);
  const [loadedViaProxy, setLoadedViaProxy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setLoadedViaProxy(false);
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="grid h-full w-full place-items-center bg-surface-2"
      >
        <span className="text-[10px] font-medium tracking-[0.24em] text-text-quaternary">
          GFED
        </span>
      </div>
    );
  }

  // A poster that arrived through the proxy stays on it; otherwise the URL
  // would flip back to the direct host the moment loading finishes.
  const useProxied = loadedViaProxy || (useProxy && !loaded);
  const url = useProxied ? proxiedImage(src) : src;

  return (
    <Image
      key={useProxied ? "proxy" : "direct"}
      src={url}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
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
      className="object-cover"
    />
  );
}
