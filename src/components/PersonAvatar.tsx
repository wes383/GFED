"use client";

import Image from "next/image";
import { useState } from "react";
import { proxiedImage } from "@/lib/images";
import { useImageProxy } from "./ImageProxyProvider";

export default function PersonAvatar({
  src,
  name,
}: {
  src: string | null;
  name: string;
}) {
  const { useProxy, engageProxy } = useImageProxy();
  const [loaded, setLoaded] = useState(false);
  const [loadedViaProxy, setLoadedViaProxy] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-2 text-[12px] font-medium text-text-tertiary">
        {name.slice(0, 1)}
      </div>
    );
  }

  // Keep avatars that arrived through the proxy on it after loading.
  const useProxied = loadedViaProxy || (useProxy && !loaded);

  return (
    <div className="relative size-10 shrink-0 overflow-hidden rounded-full bg-surface-2">
      <Image
        key={useProxied ? "proxy" : "direct"}
        src={useProxied ? proxiedImage(src) : src}
        alt=""
        fill
        sizes="40px"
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
    </div>
  );
}
