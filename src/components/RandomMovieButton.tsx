"use client";

import { ShuffleIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";

interface Props {
  label: string;
  failedLabel: string;
  initialFailed?: boolean;
  className?: string;
}

/**
 * Asks the random endpoint for a film id, then navigates to its movie page
 * instead of letting the browser open the JSON endpoint itself.
 */
export default function RandomMovieButton({
  label,
  failedLabel,
  initialFailed = false,
  className,
}: Props) {
  const router = useRouter();
  const [failed, setFailed] = useState(initialFailed);
  const [fetching, setFetching] = useState(false);
  const [navigating, startNavigation] = useTransition();
  const loading = fetching || navigating;

  const pickRandom = async () => {
    if (loading) return;
    setFetching(true);
    setFailed(false);
    try {
      const res = await fetch("/api/random", {
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`Random film request failed: ${res.status}`);
      const data = (await res.json()) as { id?: string };
      if (!data.id) throw new Error("Random film response has no id");
      startNavigation(() => router.push(`/movie/${data.id}`));
    } catch {
      setFailed(true);
    } finally {
      setFetching(false);
    }
  };

  return (
    <>
      {failed && <p className="text-[11.5px] text-danger">{failedLabel}</p>}
      <Button
        variant="outline"
        size="sm"
        loading={loading}
        className={className}
        onClick={pickRandom}
      >
        {!loading && <ShuffleIcon />}
        {label}
      </Button>
    </>
  );
}
