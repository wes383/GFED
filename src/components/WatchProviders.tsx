"use client";

import { ArrowUpRightIcon } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import NativeSelect from "@/components/ui/native-select";
import type { Dictionary } from "@/lib/i18n";
import { readWatchRegion, writeWatchRegion } from "@/lib/preference";
import type { TmdbWatchProvider, TmdbWatchRegion } from "@/lib/tmdb";
import SectionHeading from "./SectionHeading";

interface RegionOption {
  code: string;
  label: string;
}

interface Props {
  regions: Record<string, TmdbWatchRegion>;
  /**
   * Region names and their order are resolved on the server: `Intl.DisplayNames`
   * ships different ICU data in Node and browsers, which would otherwise
   * produce a hydration mismatch.
   */
  options: RegionOption[];
  t: Dictionary;
  /** Visitor's country from edge geo headers; used when no region is saved. */
  defaultRegion?: string;
}

function uniqueProviders(items: TmdbWatchProvider[] | undefined) {
  if (!items?.length) return [];

  const seen = new Set<number>();
  return items.filter((provider) => {
    if (seen.has(provider.provider_id)) return false;
    seen.add(provider.provider_id);
    return true;
  });
}

function pickRegion(
  regions: Record<string, TmdbWatchRegion>,
  defaultRegion: string | undefined,
  saved: string | null,
) {
  if (saved && regions[saved]) return saved;
  if (defaultRegion && regions[defaultRegion]) return defaultRegion;
  if (regions.US) return "US";
  return Object.keys(regions)[0] ?? "";
}

export default function WatchProviders({
  regions,
  options,
  t,
  defaultRegion,
}: Props) {
  const [region, setRegion] = useState(() =>
    pickRegion(regions, defaultRegion, null),
  );

  useEffect(() => {
    setRegion(pickRegion(regions, defaultRegion, readWatchRegion()));
  }, [regions, defaultRegion]);

  const changeRegion = (value: string) => {
    setRegion(value);
    writeWatchRegion(value);
  };

  const current = regions[region];
  const groups = [
    {
      key: "stream",
      label: t.movie.watchStream,
      items: uniqueProviders(current?.flatrate),
    },
    {
      key: "free",
      label: t.movie.watchFree,
      items: uniqueProviders([
        ...(current?.free ?? []),
        ...(current?.ads ?? []),
      ]),
    },
    {
      key: "rent",
      label: t.movie.watchRent,
      items: uniqueProviders(current?.rent),
    },
    {
      key: "buy",
      label: t.movie.watchBuy,
      items: uniqueProviders(current?.buy),
    },
  ].filter((group) => group.items.length > 0);

  return (
    <section>
      <SectionHeading
        aside={
          options.length > 1 ? (
            <>
              <span className="hidden [@media(pointer:coarse)]:inline-flex">
                <NativeSelect
                  value={region}
                  onChange={changeRegion}
                  options={options.map((option) => ({
                    value: option.code,
                    label: option.label,
                  }))}
                  label={t.movie.watchRegion}
                  className="w-[10.5rem]"
                />
              </span>
              <span className="inline-flex [@media(pointer:coarse)]:hidden">
                <Select value={region} onValueChange={changeRegion}>
                  <SelectTrigger
                    size="sm"
                    className="w-[10.5rem]"
                    aria-label={t.movie.watchRegion}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end">
                    {options.map((option) => (
                      <SelectItem key={option.code} value={option.code}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </span>
            </>
          ) : options.length === 1 ? (
            <span
              className="inline-flex h-7 items-center rounded-md border border-border bg-surface-1 px-2.5 text-[12px] text-text-secondary"
              aria-label={t.movie.watchRegion}
            >
              {options[0].label}
            </span>
          ) : null
        }
      >
        {t.movie.watch}
      </SectionHeading>

      <div className="mt-4 space-y-3">
        {groups.length === 0 ? (
          <p className="text-ui text-text-tertiary">{t.movie.watchNone}</p>
        ) : (
          groups.map((group) => (
            <div
              key={group.key}
              className="grid gap-1.5 sm:grid-cols-[5rem_minmax(0,1fr)] sm:items-center"
            >
              <span className="eyebrow">{group.label}</span>
              <div className="flex flex-wrap gap-2">
                {group.items.map((provider) => (
                  <span
                    key={provider.provider_id}
                    className="inline-flex items-center rounded-md border border-border-subtle bg-surface-1 px-2 py-1 text-[11.5px] text-text-secondary"
                  >
                    {provider.provider_name}
                  </span>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {current?.link && (
        <a
          href={current.link}
          target="_blank"
          rel="noreferrer"
          className="group mt-3 inline-flex min-h-10 items-center gap-0.5 rounded-sm px-1 -mx-1 py-2 text-[11px] text-text-quaternary transition-colors duration-150 outline-none hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-2 active:text-text sm:min-h-0 sm:py-1"
        >
          {t.movie.watchAttribution}
          <ArrowUpRightIcon
            aria-hidden
            className="size-2.5 opacity-60 transition-opacity group-hover:opacity-100"
          />
        </a>
      )}
    </section>
  );
}
