"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePendingNav } from "@/components/PendingNav";
import NativeSelect from "@/components/ui/native-select";

interface Props {
  basePath: string;
  params: Record<string, string | undefined>;
  total: number;
  pageSize: number;
  page: number;
  /** Rank of the list's first entry; 1 for lists that start at #1. */
  offset?: number;
  label: string;
}

/** Jumps to a rank range (one page worth of entries at a time). */
export default function RankRange({
  basePath,
  params,
  total,
  pageSize,
  page,
  offset = 0,
  label,
}: Props) {
  const router = useRouter();
  const { run } = usePendingNav();

  const pages = Math.max(1, Math.ceil(total / pageSize));
  const ranges = Array.from({ length: pages }, (_, index) => {
    const start = offset + index * pageSize + 1;
    const end = Math.min(offset + (index + 1) * pageSize, offset + total);
    return { value: String(index + 1), label: `${start}–${end}` };
  });

  const change = (next: string) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value) search.set(key, value);
    }
    search.set("page", next);

    run(() => router.push(`${basePath}?${search.toString()}`));
  };

  return (
    <div className="flex items-center gap-2">
      <span className="eyebrow">{label}</span>
      <span className="hidden [@media(pointer:coarse)]:inline-flex">
        <NativeSelect
          value={String(page)}
          onChange={change}
          options={ranges}
          label={label}
          className="w-[7.5rem] tabular-nums"
        />
      </span>
      <span className="inline-flex [@media(pointer:coarse)]:hidden">
        <Select value={String(page)} onValueChange={change}>
          <SelectTrigger
            size="sm"
            className="w-[7.5rem] tabular-nums"
            aria-label={label}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {ranges.map((range) => (
              <SelectItem key={range.value} value={range.value}>
                {range.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </span>
    </div>
  );
}
