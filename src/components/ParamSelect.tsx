"use client";

import { useRouter } from "next/navigation";
import { useOptimistic } from "react";
import { usePendingNav } from "@/components/PendingNav";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import NativeSelect from "@/components/ui/native-select";

interface Option {
  value: string;
  label: string;
}

interface Props {
  basePath: string;
  /** Query parameter driving the selection, e.g. `edition` or `year`. */
  param: string;
  value: string;
  options: Option[];
  label: string;
  /** Value that clears the parameter instead of setting it. */
  allValue?: string;
  /** Extra parameters preserved across the switch. */
  keep?: Record<string, string | string[] | undefined>;
}

export default function ParamSelect({
  basePath,
  param,
  value,
  options,
  label,
  allValue = "all",
  keep,
}: Props) {
  const router = useRouter();
  const { run } = usePendingNav();
  // Show the picked option immediately instead of after the server responds.
  const [picked, setPicked] = useOptimistic<string, string>(
    value,
    (_state, next) => next,
  );

  const change = (next: string) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(keep ?? {})) {
      if (Array.isArray(value)) {
        for (const item of value) if (item) search.append(key, item);
      } else if (value) {
        search.set(key, value);
      }
    }
    if (next !== allValue) search.set(param, next);
    const query = search.toString();

    run(() => {
      setPicked(next);
      router.push(query ? `${basePath}?${query}` : basePath, {
        scroll: false,
      });
    });
  };

  return (
    <div className="flex items-center gap-2">
      <span className="eyebrow">{label}</span>
      <span className="hidden [@media(pointer:coarse)]:inline-flex">
        <NativeSelect
          value={picked}
          onChange={change}
          options={options}
          label={label}
          className="w-[6.5rem]"
        />
      </span>
      <span className="inline-flex [@media(pointer:coarse)]:hidden">
        <Select value={picked} onValueChange={change}>
          <SelectTrigger size="sm" className="w-[6.5rem]" aria-label={label}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </span>
    </div>
  );
}
