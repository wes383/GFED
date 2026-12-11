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
  const { useProxy } = useImageProxy();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-2 text-[12px] font-medium text-text-tertiary">
        {name.slice(0, 1)}
      </div>
    );
  }

  return (
    <div className="relative size-10 shrink-0 overflow-hidden rounded-full bg-surface-2">
      <Image
        src={useProxy && !loaded ? proxiedImage(src) : src}
        alt=""
        fill
        sizes="40px"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className="object-cover"
      />
    </div>
  );
}
