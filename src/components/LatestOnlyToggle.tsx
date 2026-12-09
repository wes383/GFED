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
    <label className="flex cursor-pointer items-center gap-2 py-1 text-[11.5px] text-text-tertiary transition-colors duration-150 hover:text-text">
      {label}
      <Switch checked={on} onCheckedChange={writeLatestOnly} />
    </label>
  );
}
