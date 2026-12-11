"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface ImageProxyValue {
  useProxy: boolean;
  engageProxy: () => void;
}

const ImageProxyContext = createContext<ImageProxyValue | null>(null);

/**
 * Per-visit image fallback state. It lives in memory only, so a reload or a
 * new visit starts with direct TMDB images again.
 */
export default function ImageProxyProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [useProxy, setUseProxy] = useState(false);
  const engageProxy = useCallback(() => setUseProxy(true), []);
  const value = useMemo(
    () => ({ useProxy, engageProxy }),
    [useProxy, engageProxy],
  );

  return (
    <ImageProxyContext.Provider value={value}>
      {children}
    </ImageProxyContext.Provider>
  );
}

export function useImageProxy() {
  const value = useContext(ImageProxyContext);
  if (!value) {
    throw new Error("useImageProxy must be used within ImageProxyProvider");
  }
  return value;
}
