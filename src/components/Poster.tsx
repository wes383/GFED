"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { IMAGE_RETRIES, proxiedImage, retriedImage } from "@/lib/images";
import { useImageProxy } from "./ImageProxyProvider";

interface Props {
  src: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
}

export default function Poster({ src, alt, sizes, priority }: Props) {
  const { useProxy, engageProxy } = useImageProxy();
  const [retries, setRetries] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [proxyMode, setProxyMode] = useState(false);

  useEffect(() => {
    setRetries(0);
    setLoaded(false);
    setFailed(false);
    setProxyMode(false);
  }, [src]);

  useEffect(() => {
    if (useProxy && !loaded) setProxyMode(true);
  }, [useProxy, loaded]);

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

  const useProxied = proxyMode || (useProxy && !loaded);
  const url = useProxied
    ? proxiedImage(src)
    : retries > 0
      ? retriedImage(src, retries)
      : src;

  return (
    <Image
      key={`${useProxied ? "proxy" : "direct"}-${retries}`}
      src={url}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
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
      className="object-cover"
    />
  );
}
