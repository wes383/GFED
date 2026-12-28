"use client";

import {
  CheckIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Dialog } from "radix-ui";
import { MultiSelectFilter, SingleSelectFilter, type FilterOption } from "@/components/FilterSelects";
import { RangeSliderField, SingleSliderField } from "@/components/SliderFilterField";
import NativeSelect from "@/components/ui/native-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePendingNav } from "@/components/PendingNav";
import {
  countActiveFilters,
  COUNTRY_CODES,
  countryLabel,
  DEFAULT_FILTERS,
  GENRES,
  genreLabel,
  LANGUAGES,
  languageLabel,
  MAX_RANK_STOPS,
  maxRankToSliderIndex,
  MOVIE_PRESETS,
  RUNTIME_SLIDER_MAX,
  type MovieFilters as MovieFiltersState,
  movieFiltersKey,
  movieFiltersToPath,
  parseMovieFilters,
  presetToFilters,
  sliderIndexToMaxRank,
  SORT_OPTIONS,
  YEAR_SLIDER_MAX,
  YEAR_SLIDER_MIN,
  type MovieSort,
  movieFiltersToQuery,
} from "@/lib/movieFilters";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/prefs";
import { cn } from "@/lib/utils";

interface Props {
  locale: Locale;
  closeLabel: string;
  t: Dictionary["moviesFilter"];
  filters: MovieFiltersState;
  awardOptions: FilterOption[];
  listOptions: FilterOption[];
  categoryOptions: FilterOption[];
  awardYears: string[];
}

function sortLabel(
  sort: MovieSort,
  labels: Dictionary["moviesFilter"]["sortOptions"],
) {
  return labels[sort as keyof typeof labels] ?? sort;
}

function parseNum(value: string): number | undefined {
  const trimmed = value.trim();
  if (!trimmed || !/^\d+$/.test(trimmed)) return undefined;
  return Number(trimmed);
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex h-9 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[12px] transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-3",
        active
          ? "border-border-strong bg-surface-3 font-medium text-text"
          : "border-border bg-surface-1 text-text-secondary",
      )}
    >
      {active && <CheckIcon className="size-3 text-brand" aria-hidden />}
      {children}
    </button>
  );
}

function FieldLabel({
  htmlFor,
  label,
  children,
}: {
  htmlFor?: string;
  label: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-1.5 flex items-center justify-between gap-2">
      <label
        htmlFor={htmlFor}
        className="text-[11.5px] font-medium text-text-tertiary"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

export default function MovieFilters({
  locale,
  closeLabel,
  t,
  filters,
  awardOptions,
  listOptions,
  categoryOptions,
  awardYears,
}: Props) {
  const router = useRouter();
  const { run } = usePendingNav();
  const uid = useId();

  const [draft, setDraft] = useState<MovieFiltersState>(filters);
  const [syncedKey, setSyncedKey] = useState(() => movieFiltersKey(filters));
  const editCountRef = useRef(0);
  const appliedEditRef = useRef(0);
  const currentKey = movieFiltersKey(filters);
  if (syncedKey !== currentKey) {
    setSyncedKey(currentKey);
    // Keep draft ticks made while a previous filter navigation was in flight.
    if (editCountRef.current === appliedEditRef.current) setDraft(filters);
  }

  const [sheetOpen, setSheetOpen] = useState(false);

  const navigate = (next: MovieFiltersState) => {
    const clean = parseMovieFilters(movieFiltersToQuery(next));
    const target: MovieFiltersState = { ...clean, page: next.page };
    run(() => {
      router.push(movieFiltersToPath(target), { scroll: false });
    });
  };

  const applyDraft = (next: MovieFiltersState = draft) => {
    const clean = parseMovieFilters(movieFiltersToQuery(next));
    appliedEditRef.current = editCountRef.current;
    setDraft(clean);
    navigate({ ...clean, page: 1 });
  };

  const dirty = movieFiltersKey(draft) !== currentKey;
  const activeCount = countActiveFilters(filters);
  const resetDisabled = activeCount === 0 && !dirty && filters.page <= 1;

  const update = (patch: Partial<MovieFiltersState>) => {
    editCountRef.current += 1;
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const resetAll = () => {
    editCountRef.current += 1;
    appliedEditRef.current = editCountRef.current;
    setDraft(DEFAULT_FILTERS);
    navigate(DEFAULT_FILTERS);
    setSheetOpen(false);
  };

  const genreOptions = useMemo(
    () => GENRES.map((value) => ({ value, label: genreLabel(value, locale) })),
    [locale],
  );
  const countryOptions = useMemo(
    () =>
      COUNTRY_CODES.map((value) => ({
        value,
        label: `${countryLabel(value, locale)} (${value})`,
      })),
    [locale],
  );
  const languageOptions = useMemo(
    () =>
      LANGUAGES.map((value) => ({ value, label: languageLabel(value, locale) })),
    [locale],
  );

  const genreModeFooter =
    draft.genres.length >= 2 ? (
      <div className="flex items-center gap-1">
        {(["any", "all"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => update({ genreMode: mode })}
            aria-pressed={draft.genreMode === mode}
            className={cn(
              "rounded-sm px-1.5 py-1 text-[11px] transition-colors duration-150",
              draft.genreMode === mode
                ? "bg-surface-3 font-medium text-text"
                : "text-text-tertiary hover:text-text",
            )}
          >
            {mode === "all" ? t.genreModeAll : t.genreModeAny}
          </button>
        ))}
      </div>
    ) : undefined;

  const categoryHint =
    filters.awards.length === 1 ? t.categoryHintSingle : t.categoryHintAll;

  const sortSelectDesktop = (
    <div className="flex items-center gap-2">
      <span className="eyebrow">{t.sortLabel}</span>
      <span className="hidden [@media(pointer:coarse)]:inline-flex">
        <NativeSelect
          value={filters.sort}
          onChange={(next) =>
            navigate({ ...filters, sort: next as MovieSort, page: 1 })
          }
          options={SORT_OPTIONS.map((value) => ({
            value,
            label: sortLabel(value, t.sortOptions),
          }))}
          label={t.sortLabel}
          className="w-[8.5rem]"
        />
      </span>
      <span className="inline-flex [@media(pointer:coarse)]:hidden">
        <Select
          value={filters.sort}
          onValueChange={(next) =>
            navigate({ ...filters, sort: next as MovieSort, page: 1 })
          }
        >
          <SelectTrigger size="sm" className="w-[8.5rem]" aria-label={t.sortLabel}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {SORT_OPTIONS.map((value) => (
              <SelectItem key={value} value={value}>
                {sortLabel(value, t.sortOptions)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </span>
    </div>
  );

  const presetsRow = (
    <div className="mb-4 flex flex-wrap items-center gap-1.5">
      <span className="eyebrow mr-1 hidden sm:inline">{t.presetsLabel}</span>
      {MOVIE_PRESETS.map((preset) => {
        const presetFilters = presetToFilters(preset);
        const active = movieFiltersKey(presetFilters) === currentKey;
        return (
          <Link
            key={preset.id}
            href={movieFiltersToPath(presetFilters)}
            prefetch={false}
            scroll={false}
            aria-current={active ? "true" : undefined}
            className={cn(
              "flex h-10 items-center rounded-xl border px-3 text-[12px] transition-colors duration-150 ease-soft outline-none focus-visible:ring-2 focus-visible:ring-brand-ring sm:h-7 sm:rounded-md sm:px-2.5",
              active
                ? "border-border-strong bg-surface-3 font-medium text-text"
                : "border-border bg-surface-1 text-text-secondary hover:border-border-strong hover:bg-surface-2 hover:text-text",
            )}
          >
            {preset.label[locale]}
          </Link>
        );
      })}
    </div>
  );

  const popoverAutoApply = (open: boolean) => {
    if (!open && movieFiltersKey(draft) !== currentKey) applyDraft();
  };

  const numberField = (
    id: string,
    label: string,
    value: number | undefined,
    onChange: (next: number | undefined) => void,
    placeholder: string,
    min: number,
    max: number,
    listId?: string,
  ) => (
    <div>
      <FieldLabel htmlFor={id} label={label} />
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        list={listId}
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(event) => onChange(parseNum(event.target.value))}
        className="h-10 rounded-xl text-[16px] sm:h-8 sm:rounded-md sm:text-[13px]"
      />
    </div>
  );

  // Plain JSX builders (not nested components) so focus and thumb drags are never reset by re-renders.
  const commitSlider = (patch: Partial<MovieFiltersState>) =>
    applyDraft({ ...draft, ...patch, page: 1 });

  const yearSlider = (desktop: boolean) => (
    <RangeSliderField
      id={`${uid}-${desktop ? "year" : "m-year"}`}
      label={t.yearLabel}
      min={YEAR_SLIDER_MIN}
      max={YEAR_SLIDER_MAX}
      step={1}
      minGap={1}
      inputMax={2100}
      low={draft.yearFrom}
      high={draft.yearTo}
      lowPlaceholder={t.yearFromPlaceholder}
      highPlaceholder={t.yearToPlaceholder}
      clearLabel={t.popoverClear}
      onChange={(yearFrom, yearTo) => update({ yearFrom, yearTo })}
      onCommit={
        desktop
          ? (yearFrom, yearTo) => commitSlider({ yearFrom, yearTo })
          : undefined
      }
    />
  );

  const runtimeSlider = (desktop: boolean) => (
    <RangeSliderField
      id={`${uid}-${desktop ? "runtime" : "m-runtime"}`}
      label={t.runtimeLabel}
      min={0}
      max={RUNTIME_SLIDER_MAX}
      step={5}
      minGap={1}
      inputMax={2000}
      low={draft.runtimeMin}
      high={draft.runtimeMax}
      lowPlaceholder={t.runtimeMinPlaceholder}
      highPlaceholder={t.runtimeMaxPlaceholder}
      clearLabel={t.popoverClear}
      onChange={(runtimeMin, runtimeMax) => update({ runtimeMin, runtimeMax })}
      onCommit={
        desktop
          ? (runtimeMin, runtimeMax) => commitSlider({ runtimeMin, runtimeMax })
          : undefined
      }
    />
  );

  const rankSlider = (desktop: boolean) => (
    <SingleSliderField
      id={`${uid}-${desktop ? "max-rank" : "m-max-rank"}`}
      label={t.maxRankLabel}
      value={draft.maxRank}
      sliderMin={0}
      sliderMax={MAX_RANK_STOPS.length}
      step={1}
      inputMin={1}
      inputMax={100000}
      placeholder={t.maxRankPlaceholder}
      clearLabel={t.popoverClear}
      toSlider={maxRankToSliderIndex}
      fromSlider={sliderIndexToMaxRank}
      tickLabels={[t.anyValue, "10", "50", "250", "1000"]}
      onChange={(maxRank) => update({ maxRank })}
      onCommit={
        desktop ? (maxRank) => commitSlider({ maxRank }) : undefined
      }
    />
  );

  const minListsSlider = (desktop: boolean) => (
    <SingleSliderField
      id={`${uid}-${desktop ? "min-lists" : "m-min-lists"}`}
      label={t.minListsLabel}
      value={draft.minLists}
      sliderMin={0}
      sliderMax={50}
      step={1}
      inputMin={1}
      inputMax={10000}
      placeholder="0"
      clearLabel={t.popoverClear}
      tickLabels={["0", "25", "50"]}
      onChange={(minLists) => update({ minLists })}
      onCommit={
        desktop ? (minLists) => commitSlider({ minLists }) : undefined
      }
    />
  );

  const minAwardsSlider = (desktop: boolean) => (
    <SingleSliderField
      id={`${uid}-${desktop ? "min-awards" : "m-min-awards"}`}
      label={t.minAwardsLabel}
      value={draft.minAwards}
      sliderMin={0}
      sliderMax={35}
      step={1}
      inputMin={1}
      inputMax={10000}
      placeholder="0"
      clearLabel={t.popoverClear}
      tickLabels={["0", "35"]}
      onChange={(minAwards) => update({ minAwards })}
      onCommit={
        desktop ? (minAwards) => commitSlider({ minAwards }) : undefined
      }
    />
  );

  return (
    <div>
      {presetsRow}

      {/* Mobile toolbar */}
      <div className="mb-4 flex items-center justify-between gap-3 sm:hidden">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            appliedEditRef.current = editCountRef.current;
            setDraft(filters);
            setSheetOpen(true);
          }}
          className="h-10 rounded-xl px-3.5 text-[13px]"
        >
          <SlidersHorizontalIcon className="size-3.5" aria-hidden />
          {t.filterButton}
          {activeCount > 0 && (
            <span className="rounded-full bg-brand-soft px-1.5 text-[11px] tabular-nums text-brand">
              {activeCount}
            </span>
          )}
        </Button>
        <NativeSelect
          value={filters.sort}
          onChange={(next) =>
            navigate({ ...filters, sort: next as MovieSort, page: 1 })
          }
          options={SORT_OPTIONS.map((value) => ({
            value,
            label: sortLabel(value, t.sortOptions),
          }))}
          label={t.sortLabel}
          className="w-40"
        />
      </div>

      {/* Desktop filter panel */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          applyDraft();
        }}
        className="mb-6 hidden rounded-xl border border-border-subtle bg-surface-1 p-4 sm:block"
      >
        <div className="flex flex-wrap items-center gap-2">
          <MultiSelectFilter
            label={t.genresLabel}
            options={genreOptions}
            selected={draft.genres}
            onChange={(genres) => update({ genres })}
            onOpenChange={popoverAutoApply}
            searchPlaceholder={t.popoverSearch}
            clearLabel={t.popoverClear}
            emptyLabel={t.popoverEmpty}
            footer={genreModeFooter}
          />
          <MultiSelectFilter
            label={t.countryLabel}
            options={countryOptions}
            selected={draft.countries}
            onChange={(countries) => update({ countries })}
            onOpenChange={popoverAutoApply}
            searchPlaceholder={t.popoverSearch}
            clearLabel={t.popoverClear}
            emptyLabel={t.popoverEmpty}
          />
          <SingleSelectFilter
            label={t.languageLabel}
            options={languageOptions}
            selected={draft.language ?? ""}
            onChange={(language) =>
              applyDraft({ ...draft, language: language || undefined, page: 1 })
            }
            allLabel={t.allLanguages}
            searchPlaceholder={t.popoverSearch}
            emptyLabel={t.popoverEmpty}
          />
          <MultiSelectFilter
            label={t.listsLabel}
            options={listOptions}
            selected={draft.lists}
            onChange={(lists) => update({ lists })}
            onOpenChange={popoverAutoApply}
            searchPlaceholder={t.popoverSearch}
            clearLabel={t.popoverClear}
            emptyLabel={t.popoverEmpty}
          />
          <MultiSelectFilter
            label={t.awardsLabel}
            options={awardOptions}
            selected={draft.awards}
            onChange={(awards) => update({ awards })}
            onOpenChange={popoverAutoApply}
            searchPlaceholder={t.popoverSearch}
            clearLabel={t.popoverClear}
            emptyLabel={t.popoverEmpty}
          />
          <MultiSelectFilter
            label={t.categoryLabel}
            options={categoryOptions}
            selected={draft.categories}
            onChange={(categories) => update({ categories })}
            onOpenChange={popoverAutoApply}
            searchPlaceholder={t.popoverSearch}
            clearLabel={t.popoverClear}
            emptyLabel={t.popoverEmpty}
          />
          <button
            type="button"
            aria-pressed={draft.prizeTop}
            onClick={() =>
              applyDraft({ ...draft, prizeTop: !draft.prizeTop, page: 1 })
            }
            title={t.prizeTopHint}
            className={cn(
              "flex h-7 items-center gap-1 rounded-md border px-2.5 text-[12px] transition-colors duration-150 ease-soft outline-none focus-visible:ring-2 focus-visible:ring-brand-ring",
              draft.prizeTop
                ? "border-brand/40 bg-brand-soft text-brand"
                : "border-border bg-surface-1 text-text-secondary hover:border-border-strong hover:text-text",
            )}
          >
            {draft.prizeTop && <CheckIcon className="size-3" aria-hidden />}
            {t.prizeTopLabel}
          </button>
          <div className="ml-auto">{sortSelectDesktop}</div>
        </div>

        <div className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            {yearSlider(true)}
            {runtimeSlider(true)}
          </div>
          <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-3">
            {rankSlider(true)}
            {minListsSlider(true)}
            {minAwardsSlider(true)}
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-4">
            <div>
              <FieldLabel htmlFor={`${uid}-q`} label={t.searchLabel} />
              <div className="relative">
                <SearchIcon
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-text-quaternary"
                />
                <Input
                  id={`${uid}-q`}
                  value={draft.q ?? ""}
                  placeholder={t.searchPlaceholder}
                  onChange={(event) =>
                    update({ q: event.target.value || undefined })
                  }
                  className="pl-8"
                />
              </div>
            </div>
            <div>
              <FieldLabel htmlFor={`${uid}-director`} label={t.directorLabel} />
              <Input
                id={`${uid}-director`}
                value={draft.director ?? ""}
                placeholder={t.directorPlaceholder}
                onChange={(event) =>
                  update({ director: event.target.value || undefined })
                }
              />
            </div>
            {numberField(
              `${uid}-award-year`,
              t.awardYearLabel,
              draft.awardYear,
              (awardYear) => update({ awardYear }),
              t.awardYearPlaceholder,
              1900,
              2100,
              awardYears.length ? `${uid}-award-years` : undefined,
            )}
            <label className="flex min-h-8 cursor-pointer items-center gap-2 self-end text-[12px] text-text-secondary">
              <input
                type="checkbox"
                checked={draft.includeUnknown}
                onChange={(event) =>
                  update({ includeUnknown: event.target.checked })
                }
                className="size-3.5 accent-[var(--brand-solid)]"
              />
              {t.includeUnknown}
            </label>
          </div>
        </div>

        {awardYears.length > 0 && (
          <datalist id={`${uid}-award-years`}>
            {awardYears.map((year) => (
              <option key={year} value={year} />
            ))}
          </datalist>
        )}

        <div className="mt-3 space-y-2 border-t border-border-subtle pt-3">
          {draft.prizeTop && (
            <p className="text-[11px] leading-relaxed text-text-tertiary">
              {t.prizeTopHint}
            </p>
          )}
          <p className="text-[11px] leading-relaxed text-text-quaternary">
            {categoryHint} {t.bindingHint}
          </p>
          <div className="flex flex-wrap items-center justify-end gap-3 pt-0.5">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetAll}
                disabled={resetDisabled}
              >
                {t.reset}
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!dirty}
              >
                {t.apply}
              </Button>
            </div>
          </div>
        </div>
      </form>

      {/* Mobile full-screen filter sheet */}
      <Dialog.Root
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) setDraft(filters);
        }}
      >
        <Dialog.Portal>
          <Dialog.Content className="header-menu-surface fixed inset-0 z-50 bg-bg text-text outline-none sm:hidden">
            <Dialog.Description className="sr-only">
              {t.subtitle}
            </Dialog.Description>
            <div className="shell flex h-dvh flex-col">
              <div className="flex h-14 shrink-0 items-center justify-between">
                <Dialog.Title className="text-[14px] font-medium text-text">
                  {t.filterButton}
                  {activeCount > 0 && (
                    <span className="ml-2 text-[12px] tabular-nums text-text-tertiary">
                      ({activeCount})
                    </span>
                  )}
                </Dialog.Title>
                <Dialog.Close asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={closeLabel}
                    className="size-10 rounded-xl"
                  >
                    <XIcon className="size-4" aria-hidden />
                  </Button>
                </Dialog.Close>
              </div>

              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto py-3">
                <section className="space-y-2">
                  <p className="text-[12px] font-medium text-text">{t.genresLabel}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {genreOptions.map((option) => (
                      <Chip
                        key={option.value}
                        active={draft.genres.includes(option.value)}
                        onClick={() =>
                          update({
                            genres: draft.genres.includes(option.value)
                              ? draft.genres.filter((item) => item !== option.value)
                              : [...draft.genres, option.value],
                          })
                        }
                      >
                        {option.label}
                      </Chip>
                    ))}
                  </div>
                  {draft.genres.length >= 2 && (
                    <div className="flex items-center gap-2 pt-1 text-[12px]">
                      {(["any", "all"] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => update({ genreMode: mode })}
                          aria-pressed={draft.genreMode === mode}
                          className={cn(
                            "rounded-md px-2.5 py-1.5 text-[12px]",
                            draft.genreMode === mode
                              ? "bg-surface-3 font-medium text-text"
                              : "text-text-tertiary",
                          )}
                        >
                          {mode === "all" ? t.genreModeAll : t.genreModeAny}
                        </button>
                      ))}
                    </div>
                  )}
                </section>

                <section className="space-y-2">
                  <p className="text-[12px] font-medium text-text">{t.listsLabel}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {listOptions.map((option) => (
                      <Chip
                        key={option.value}
                        active={draft.lists.includes(option.value)}
                        onClick={() =>
                          update({
                            lists: draft.lists.includes(option.value)
                              ? draft.lists.filter((item) => item !== option.value)
                              : [...draft.lists, option.value],
                          })
                        }
                      >
                        {option.label}
                      </Chip>
                    ))}
                  </div>
                </section>

                <section className="space-y-3">
                  <div>
                    <FieldLabel htmlFor={`${uid}-m-country`} label={t.countryLabel} />
                    <NativeSelect
                      value=""
                      onChange={(next) => {
                        if (next && !draft.countries.includes(next)) {
                          update({ countries: [...draft.countries, next] });
                        }
                      }}
                      options={[
                        {
                          value: "",
                          label: draft.countries.length
                            ? t.countryLabel
                            : `${t.countryLabel}…`,
                        },
                        ...countryOptions.filter(
                          (option) => !draft.countries.includes(option.value),
                        ),
                      ]}
                      label={t.countryLabel}
                      className="w-full"
                    />
                    {draft.countries.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {draft.countries.map((code) => (
                          <Chip
                            key={code}
                            active
                            onClick={() =>
                              update({
                                countries: draft.countries.filter((item) => item !== code),
                              })
                            }
                          >
                            {countryLabel(code, locale)}
                            <XIcon className="size-3 opacity-70" aria-hidden />
                          </Chip>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <FieldLabel htmlFor={`${uid}-m-language`} label={t.languageLabel} />
                    <NativeSelect
                      value={draft.language ?? ""}
                      onChange={(next) =>
                        update({ language: next || undefined })
                      }
                      options={[
                        { value: "", label: t.allLanguages },
                        ...languageOptions,
                      ]}
                      label={t.languageLabel}
                      className="w-full"
                    />
                  </div>
                </section>

                <section className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] font-medium text-text">{t.awardsLabel}</p>
                    <button
                      type="button"
                      aria-pressed={draft.prizeTop}
                      onClick={() => update({ prizeTop: !draft.prizeTop })}
                      className={cn(
                        "flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[12px]",
                        draft.prizeTop
                          ? "border-brand/40 bg-brand-soft text-brand"
                          : "border-border bg-surface-1 text-text-secondary",
                      )}
                    >
                      {draft.prizeTop && <CheckIcon className="size-3" aria-hidden />}
                      {t.prizeTopLabel}
                    </button>
                  </div>
                  <NativeSelect
                    value=""
                    onChange={(next) => {
                      if (next && !draft.awards.includes(next)) {
                        update({ awards: [...draft.awards, next] });
                      }
                    }}
                    options={[
                      { value: "", label: t.awardsLabel },
                      ...awardOptions.filter(
                        (option) => !draft.awards.includes(option.value),
                      ),
                    ]}
                    label={t.awardsLabel}
                    className="w-full"
                  />
                  {draft.awards.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {draft.awards.map((slug) => {
                        const label =
                          awardOptions.find((option) => option.value === slug)
                            ?.label ?? slug;
                        return (
                          <Chip
                            key={slug}
                            active
                            onClick={() =>
                              update({
                                awards: draft.awards.filter((item) => item !== slug),
                              })
                            }
                          >
                            {label}
                            <XIcon className="size-3 opacity-70" aria-hidden />
                          </Chip>
                        );
                      })}
                    </div>
                  )}
                  {draft.prizeTop && (
                    <p className="text-[11.5px] leading-relaxed text-text-tertiary">
                      {t.prizeTopHint}
                    </p>
                  )}
                </section>

                <section className="space-y-2">
                  <p className="text-[12px] font-medium text-text">{t.categoryLabel}</p>
                  <NativeSelect
                    value=""
                    onChange={(next) => {
                      if (next && !draft.categories.includes(next)) {
                        update({ categories: [...draft.categories, next] });
                      }
                    }}
                    options={[
                      { value: "", label: t.categoryLabel },
                      ...categoryOptions.filter(
                        (option) => !draft.categories.includes(option.value),
                      ),
                    ]}
                    label={t.categoryLabel}
                    className="w-full"
                  />
                  {draft.categories.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {draft.categories.map((value) => {
                        const label =
                          categoryOptions.find((option) => option.value === value)
                            ?.label ?? value;
                        return (
                          <Chip
                            key={value}
                            active
                            onClick={() =>
                              update({
                                categories: draft.categories.filter((item) => item !== value),
                              })
                            }
                          >
                            {label}
                            <XIcon className="size-3 opacity-70" aria-hidden />
                          </Chip>
                        );
                      })}
                    </div>
                  )}
                  <p className="text-[11px] leading-relaxed text-text-quaternary">
                    {categoryHint}
                  </p>
                </section>

                <section className="grid grid-cols-2 gap-x-3 gap-y-3">
                  <div className="col-span-2">
                    <FieldLabel htmlFor={`${uid}-m-q`} label={t.searchLabel} />
                    <Input
                      id={`${uid}-m-q`}
                      value={draft.q ?? ""}
                      placeholder={t.searchPlaceholder}
                      onChange={(event) =>
                        update({ q: event.target.value || undefined })
                      }
                    />
                    <p className="mt-1 text-[11px] text-text-quaternary">{t.searchHint}</p>
                  </div>
                  <div className="col-span-2">
                    <FieldLabel htmlFor={`${uid}-m-director`} label={t.directorLabel} />
                    <Input
                      id={`${uid}-m-director`}
                      value={draft.director ?? ""}
                      placeholder={t.directorPlaceholder}
                      onChange={(event) =>
                        update({ director: event.target.value || undefined })
                      }
                    />
                  </div>

                  <div className="col-span-2">{yearSlider(false)}</div>
                  <div className="col-span-2">{runtimeSlider(false)}</div>
                  <div className="col-span-2">{rankSlider(false)}</div>
                  {minListsSlider(false)}
                  {minAwardsSlider(false)}
                  <div className="col-span-2">
                    {numberField(
                      `${uid}-m-award-year`,
                      t.awardYearLabel,
                      draft.awardYear,
                      (awardYear) => update({ awardYear }),
                      t.awardYearPlaceholder,
                      1900,
                      2100,
                      awardYears.length ? `${uid}-award-years` : undefined,
                    )}
                  </div>

                  <label className="col-span-2 flex min-h-10 items-center gap-2 text-[12.5px] text-text-secondary">
                    <input
                      type="checkbox"
                      checked={draft.includeUnknown}
                      onChange={(event) =>
                        update({ includeUnknown: event.target.checked })
                      }
                      className="size-4 accent-[var(--brand-solid)]"
                    />
                    {t.includeUnknown}
                  </label>
                  <p className="col-span-2 text-[11px] leading-relaxed text-text-quaternary">
                    {t.bindingHint}
                  </p>
                </section>
              </div>

              <div className="flex shrink-0 gap-2 border-t border-border-subtle py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetAll}
                  disabled={resetDisabled}
                  className="h-11 flex-1 rounded-xl"
                >
                  {t.reset}
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    applyDraft();
                    setSheetOpen(false);
                  }}
                  className="h-11 flex-[2] rounded-xl"
                >
                  {t.apply}
                </Button>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
