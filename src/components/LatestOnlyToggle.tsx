"use client";

import { useSyncExternalStore } from "react";
import { Switch } from "@/components/ui/switch";
import {
  readLatestOnly,
  subscribeLatestOnly,
  writeLatestOnly,
} from "@/lib/preference";

interface Props {
  label: string;
}

/** Keeps only the newest edition of every list; the choice is remembered. */
export default function LatestOnlyToggle({ label }: Props) {
  const on = useSyncExternalStore(
    subscribeLatestOnly,
    readLatestOnly,
    () => false,
  );

  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-2 px-1 -mx-1 py-1 text-[11.5px] text-text-tertiary transition-colors duration-150 hover:text-text active:bg-surface-2 active:text-text sm:min-h-0">
      {label}
      <Switch checked={on} onCheckedChange={writeLatestOnly} />
    </label>
  );
}
