"use client";

import {
  CheckIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useId,
  useMemo,
  useOptimistic,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Dialog } from "radix-ui";
import { MultiSelectFilter, type FilterOption } from "@/components/FilterSelects";
import { RangeSliderField, SingleSliderField } from "@/components/SliderFilterField";
import NativeSelect from "@/components/ui/native-select";
import { Button } from "@/components/ui/button";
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
  RUNTIME_SLIDER_MAX,
  type MovieFilters as MovieFiltersState,
  movieFiltersKey,
  movieFiltersToPath,
  parseMovieFilters,
  sliderIndexToMaxRank,
  SORT_OPTIONS,
  currentYearMax,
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
  categoryOptionsByAward: Record<string, FilterOption[]>;
}

function categoryOptionLabel(option: FilterOption) {
  return option.subLabel
    ? `${option.label} · ${option.subLabel}`
    : option.label;
}

function withAwards(
  prev: MovieFiltersState,
  awards: string[],
): Partial<MovieFiltersState> {
  const nextMap: Record<string, string[]> = {};
  for (const slug of awards) {
    const list = prev.categoryByAward[slug];
    if (list?.length) nextMap[slug] = list;
  }
  return { awards, categoryByAward: nextMap };
}

function withBodyCategories(
  prev: MovieFiltersState,
  slug: string,
  categories: string[],
): Partial<MovieFiltersState> {
  const nextMap = { ...prev.categoryByAward };
  if (categories.length) nextMap[slug] = categories;
  else delete nextMap[slug];
  return { categoryByAward: nextMap };
}

function sortLabel(
  sort: MovieSort,
  labels: Dictionary["moviesFilter"]["sortOptions"],
) {
  return labels[sort as keyof typeof labels] ?? sort;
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
        "flex h-9 max-w-full shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[12px] transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-3",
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

/**
 * Dropdown for the mobile filter layout. Matches the movie detail page: the
 * styled listbox on pointer devices, the native picker on touch screens.
 */
function FilterSelect({
  value,
  onChange,
  options,
  label,
  className,
  align = "start",
}: {
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
  label: string;
  className?: string;
  align?: "start" | "center" | "end";
}) {
  // An empty-value option acts as the placeholder for the add-one pickers.
  const placeholder = options.find((option) => option.value === "")?.label;
  const items = options.filter((option) => option.value !== "");

  return (
    <>
      <span className={cn("hidden [@media(pointer:coarse)]:inline-flex", className)}>
        <NativeSelect
          value={value}
          onChange={onChange}
          options={options}
          label={label}
          className="w-full"
        />
      </span>
      <span className={cn("inline-flex [@media(pointer:coarse)]:hidden", className)}>
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger size="sm" className="w-full" aria-label={label}>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent align={align}>
            {items.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </span>
    </>
  );
}

export default function MovieFilters({
  locale,
  closeLabel,
  t,
  filters,
  awardOptions,
  listOptions,
  categoryOptionsByAward,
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

  const [optimisticSort, addOptimisticSort] = useOptimistic(filters.sort);
  const changeSort = (next: MovieSort) => {
    run(() => {
      addOptimisticSort(next);
      navigate({ ...filters, sort: next, page: 1 });
    });
  };

  const lastSubmittedKeyRef = useRef<string | null>(null);

  const applyDraft = (next: MovieFiltersState = draft) => {
    const clean = parseMovieFilters(movieFiltersToQuery(next));
    lastSubmittedKeyRef.current = movieFiltersKey(clean);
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
  const collator = useMemo(
    () =>
      locale === "zh"
        ? new Intl.Collator("zh-Hans-CN-u-co-pinyin", { sensitivity: "base" })
        : new Intl.Collator("en", { sensitivity: "base" }),
    [locale],
  );
  const countryOptions = useMemo(
    () =>
      COUNTRY_CODES.map((value) => ({
        value,
        label: `${countryLabel(value, locale)} (${value})`,
      })).sort((a, b) => collator.compare(a.label, b.label)),
    [locale, collator],
  );
  const languageOptions = useMemo(
    () =>
      LANGUAGES.map((value) => ({ value, label: languageLabel(value, locale) })).sort(
        (a, b) => collator.compare(a.label, b.label),
      ),
    [locale, collator],
  );

  const modeSwitch = (
    mode: "any" | "all",
    onChange: (next: "any" | "all") => void,
    desktop: boolean,
  ) => (
    <div
      className={cn(
        "inline-flex items-center rounded-md bg-surface-2 p-0.5",
        desktop ? "gap-0.5" : "gap-1",
      )}
    >
      {(["any", "all"] as const).map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={mode === value}
          onClick={() => onChange(value)}
          className={cn(
            "rounded-sm font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-brand-ring",
            desktop ? "px-2 py-0.5 text-[11px]" : "px-3 py-1.5 text-[12px]",
            mode === value
              ? "bg-surface-1 text-text shadow-xs"
              : "text-text-tertiary hover:text-text",
          )}
        >
          {value === "all" ? t.modeAll : t.modeAny}
        </button>
      ))}
    </div>
  );

  const modeFooter = (
    count: number,
    mode: "any" | "all",
    onChange: (next: "any" | "all") => void,
  ) => (count >= 2 ? modeSwitch(mode, onChange, true) : undefined);

  const sortSelectDesktop = (
    <div className="flex items-center gap-2">
      <span className="eyebrow">{t.sortLabel}</span>
      <span className="hidden [@media(pointer:coarse)]:inline-flex">
        <NativeSelect
          value={optimisticSort}
          onChange={(next) => changeSort(next as MovieSort)}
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
          value={optimisticSort}
          onValueChange={(next) => changeSort(next as MovieSort)}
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

  const popoverAutoApply = (open: boolean) => {
    if (open) return;
    const draftKey = movieFiltersKey(draft);
    if (draftKey === currentKey || draftKey === lastSubmittedKeyRef.current) {
      return;
    }
    applyDraft();
  };

  const commitSlider = (patch: Partial<MovieFiltersState>) =>
    applyDraft({ ...draft, ...patch, page: 1 });

  const yearSlider = (desktop: boolean) => {
    const yearMax = currentYearMax();
    return (
      <RangeSliderField
        label={t.yearLabel}
        min={YEAR_SLIDER_MIN}
        max={yearMax}
        step={1}
        minGap={0}
        low={draft.yearFrom}
        high={draft.yearTo}
        anyLabel={t.anyValue}
        clearLabel={t.popoverClear}
        tickLabels={[String(YEAR_SLIDER_MIN), String(yearMax)]}
        thumbLabels={[
          `${t.yearLabel} ${t.yearFromPlaceholder}`,
          `${t.yearLabel} ${t.yearToPlaceholder}`,
        ]}
        onChange={(yearFrom, yearTo) => update({ yearFrom, yearTo })}
        onCommit={
          desktop
            ? (yearFrom, yearTo) => commitSlider({ yearFrom, yearTo })
            : undefined
        }
      />
    );
  };

  const runtimeSlider = (desktop: boolean) => (
    <RangeSliderField
      label={t.runtimeLabel}
      min={0}
      max={RUNTIME_SLIDER_MAX}
      step={5}
      minGap={1}
      low={draft.runtimeMin}
      high={draft.runtimeMax}
      anyLabel={t.anyValue}
      clearLabel={t.popoverClear}
      tickLabels={["0", String(RUNTIME_SLIDER_MAX)]}
      thumbLabels={[
        `${t.runtimeLabel} ${t.runtimeMinPlaceholder}`,
        `${t.runtimeLabel} ${t.runtimeMaxPlaceholder}`,
      ]}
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
      label={t.maxRankLabel}
      value={draft.maxRank}
      display={draft.maxRank != null ? `Top ${draft.maxRank}` : t.anyValue}
      sliderMin={0}
      sliderMax={MAX_RANK_STOPS.length}
      step={1}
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
      label={t.minListsLabel}
      value={draft.minLists}
      display={draft.minLists != null ? String(draft.minLists) : t.anyValue}
      sliderMin={0}
      sliderMax={50}
      step={1}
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
      label={t.minAwardsLabel}
      value={draft.minAwards}
      display={draft.minAwards != null ? String(draft.minAwards) : t.anyValue}
      sliderMin={0}
      sliderMax={35}
      step={1}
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
        <FilterSelect
          value={optimisticSort}
          onChange={(next) => changeSort(next as MovieSort)}
          options={SORT_OPTIONS.map((value) => ({
            value,
            label: sortLabel(value, t.sortOptions),
          }))}
          label={t.sortLabel}
          className="w-40"
          align="end"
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
            applyLabel={t.apply}
            applyDisabled={!dirty}
            onApply={() => applyDraft()}
            footer={modeFooter(draft.genres.length, draft.genreMode, (genreMode) =>
              update({ genreMode }),
            )}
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
            applyLabel={t.apply}
            applyDisabled={!dirty}
            onApply={() => applyDraft()}
            footer={modeFooter(
              draft.countries.length,
              draft.countryMode,
              (countryMode) => update({ countryMode }),
            )}
          />
          <MultiSelectFilter
            label={t.languageLabel}
            options={languageOptions}
            selected={draft.languages}
            onChange={(languages) => update({ languages })}
            onOpenChange={popoverAutoApply}
            searchPlaceholder={t.popoverSearch}
            clearLabel={t.popoverClear}
            emptyLabel={t.popoverEmpty}
            applyLabel={t.apply}
            applyDisabled={!dirty}
            onApply={() => applyDraft()}
            footer={modeFooter(
              draft.languages.length,
              draft.languageMode,
              (languageMode) => update({ languageMode }),
            )}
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
            applyLabel={t.apply}
            applyDisabled={!dirty}
            onApply={() => applyDraft()}
            footer={modeFooter(draft.lists.length, draft.listMode, (listMode) =>
              update({ listMode }),
            )}
          />
          <button
            type="button"
            aria-pressed={draft.listLatest}
            onClick={() =>
              applyDraft({
                ...draft,
                listLatest: !draft.listLatest,
                page: 1,
              })
            }
            className={cn(
              "flex h-7 items-center gap-1 rounded-md border px-2.5 text-[12px] transition-colors duration-150 ease-soft outline-none focus-visible:ring-2 focus-visible:ring-brand-ring",
              draft.listLatest
                ? "border-brand/40 bg-brand-soft text-brand"
                : "border-border bg-surface-1 text-text-secondary hover:border-border-strong hover:text-text",
            )}
          >
            {draft.listLatest && <CheckIcon className="size-3" aria-hidden />}
            {t.listLatestLabel}
          </button>
          <MultiSelectFilter
            label={t.awardsLabel}
            options={awardOptions}
            selected={draft.awards}
            onChange={(awards) => update(withAwards(draft, awards))}
            onOpenChange={popoverAutoApply}
            searchPlaceholder={t.popoverSearch}
            clearLabel={t.popoverClear}
            emptyLabel={t.popoverEmpty}
            applyLabel={t.apply}
            applyDisabled={!dirty}
            onApply={() => applyDraft()}
            footer={modeFooter(
              draft.awards.length,
              draft.awardMode,
              (awardMode) => update({ awardMode }),
            )}
          />
          <button
            type="button"
            aria-pressed={draft.prizeTop}
            onClick={() =>
              applyDraft({ ...draft, prizeTop: !draft.prizeTop, page: 1 })
            }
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

        {draft.awards.length > 0 && (
          <div className="mt-3 border-t border-border-subtle pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11.5px] font-medium text-text-tertiary">
                {t.categoryByAwardLabel}
              </p>
              {draft.awards.length >= 2 && (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-text-quaternary">
                    {t.awardModeBetweenLabel}
                  </span>
                  {modeSwitch(
                    draft.awardMode,
                    (awardMode) => applyDraft({ ...draft, awardMode }),
                    true,
                  )}
                </div>
              )}
            </div>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
              {draft.awards.map((slug) => {
                const bodyLabel =
                  awardOptions.find((option) => option.value === slug)
                    ?.label ?? slug;
                const baseOptions = categoryOptionsByAward[slug] ?? [];
                const selected = draft.categoryByAward[slug] ?? [];
                const options = [...baseOptions];
                for (const value of selected) {
                  if (!options.some((option) => option.value === value)) {
                    options.push({ value, label: value });
                  }
                }
                return (
                  <div
                    key={slug}
                    className="rounded-lg border border-border-subtle bg-surface-2/40 p-2.5"
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span
                        className="min-w-0 flex-1 truncate text-[12px] font-medium text-text"
                        title={bodyLabel}
                      >
                        {bodyLabel}
                      </span>
                      <button
                        type="button"
                        aria-label={`${t.popoverClear} ${bodyLabel}`}
                        title={t.popoverClear}
                        onClick={() =>
                          applyDraft({
                            ...draft,
                            ...withAwards(
                              draft,
                              draft.awards.filter((item) => item !== slug),
                            ),
                          })
                        }
                        className="rounded p-0.5 text-text-quaternary transition-colors duration-150 outline-none hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring"
                      >
                        <XIcon className="size-3.5" aria-hidden />
                      </button>
                    </div>
                    <MultiSelectFilter
                      label={
                        selected.length === 0
                          ? t.allCategoriesLabel
                          : t.categoryLabel
                      }
                      options={options}
                      selected={selected}
                      onChange={(categories) =>
                        update(withBodyCategories(draft, slug, categories))
                      }
                      onOpenChange={popoverAutoApply}
                      searchPlaceholder={t.categorySearchPlaceholder}
                      clearLabel={t.popoverClear}
                      emptyLabel={t.popoverEmpty}
                      applyLabel={t.apply}
                      applyDisabled={!dirty}
                      onApply={() => applyDraft()}
                      className="w-full"
                      footer={
                        selected.length >= 2 ? (
                          <div className="flex items-center gap-1.5 text-[11px] text-text-tertiary">
                            <span>{t.categoryModeWithinLabel}</span>
                            {modeSwitch(
                              draft.categoryMode,
                              (categoryMode) =>
                                update({ categoryMode }),
                              true,
                            )}
                          </div>
                        ) : undefined
                      }
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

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
        </div>

        <div className="mt-3 space-y-2 border-t border-border-subtle pt-3">
          {draft.prizeTop && (
            <p className="text-[11px] leading-relaxed text-text-tertiary">
              {t.prizeTopHint}
            </p>
          )}
          {draft.listLatest && (
            <p className="text-[11px] leading-relaxed text-text-tertiary">
              {t.listLatestHint}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
            <label className="flex min-h-7 cursor-pointer items-center gap-2 text-[12px] text-text-secondary">
              <input
                type="checkbox"
                checked={draft.includeUnknown}
                onChange={(event) =>
                  applyDraft({
                    ...draft,
                    includeUnknown: event.target.checked,
                    page: 1,
                  })
                }
                className="size-3.5 accent-[var(--brand-solid)]"
              />
              {t.includeUnknown}
            </label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetAll}
              disabled={resetDisabled}
            >
              {t.reset}
            </Button>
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
          <Dialog.Overlay className="fixed inset-0 z-40 bg-transparent sm:hidden" />
          <Dialog.Content className="header-menu-surface fixed inset-0 z-50 overflow-hidden bg-bg text-text outline-none sm:hidden">
            <Dialog.Description className="sr-only">
              {t.subtitle}
            </Dialog.Description>
            <div className="shell flex h-dvh w-full min-w-0 flex-col overflow-hidden">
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

              <div className="min-h-0 min-w-0 flex-1 space-y-5 overflow-y-auto overflow-x-hidden py-3 pr-3">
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
                    <div className="pt-1.5">
                      {modeSwitch(
                        draft.genreMode,
                        (genreMode) => update({ genreMode }),
                        false,
                      )}
                    </div>
                  )}
                </section>

                <section className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] font-medium text-text">{t.listsLabel}</p>
                    <button
                      type="button"
                      aria-pressed={draft.listLatest}
                      onClick={() =>
                        update({ listLatest: !draft.listLatest })
                      }
                      className={cn(
                        "flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[12px]",
                        draft.listLatest
                          ? "border-brand/40 bg-brand-soft text-brand"
                          : "border-border bg-surface-1 text-text-secondary",
                      )}
                    >
                      {draft.listLatest && (
                        <CheckIcon className="size-3" aria-hidden />
                      )}
                      {t.listLatestLabel}
                    </button>
                  </div>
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
                  {draft.lists.length >= 2 && (
                    <div className="pt-1.5">
                      {modeSwitch(
                        draft.listMode,
                          (listMode) => update({ listMode }),
                        false,
                      )}
                    </div>
                  )}
                  {draft.listLatest && (
                    <p className="text-[11.5px] leading-relaxed text-text-tertiary">
                      {t.listLatestHint}
                    </p>
                  )}
                </section>

                <section className="space-y-3">
                  <div>
                    <FieldLabel htmlFor={`${uid}-m-country`} label={t.countryLabel} />
                    <FilterSelect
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
                    {draft.countries.length >= 2 && (
                      <div className="mt-2.5">
                        {modeSwitch(
                          draft.countryMode,
                          (countryMode) => update({ countryMode }),
                          false,
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <FieldLabel htmlFor={`${uid}-m-language`} label={t.languageLabel} />
                    <FilterSelect
                      value=""
                      onChange={(next) => {
                        if (next && !draft.languages.includes(next)) {
                          update({ languages: [...draft.languages, next] });
                        }
                      }}
                      options={[
                        {
                          value: "",
                          label: draft.languages.length
                            ? t.languageLabel
                            : `${t.languageLabel}…`,
                        },
                        ...languageOptions.filter(
                          (option) => !draft.languages.includes(option.value),
                        ),
                      ]}
                      label={t.languageLabel}
                      className="w-full"
                    />
                    {draft.languages.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {draft.languages.map((lang) => (
                          <Chip
                            key={lang}
                            active
                            onClick={() =>
                              update({
                                languages: draft.languages.filter((item) => item !== lang),
                              })
                            }
                          >
                            {languageLabel(lang, locale)}
                            <XIcon className="size-3 opacity-70" aria-hidden />
                          </Chip>
                        ))}
                      </div>
                    )}
                    {draft.languages.length >= 2 && (
                      <div className="mt-2.5">
                        {modeSwitch(
                          draft.languageMode,
                          (languageMode) => update({ languageMode }),
                          false,
                        )}
                      </div>
                    )}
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
                  <FilterSelect
                    value=""
                    onChange={(next) => {
                      if (next && !draft.awards.includes(next)) {
                        update(withAwards(draft, [...draft.awards, next]));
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
                              update(
                                withAwards(
                                  draft,
                                  draft.awards.filter(
                                    (item) => item !== slug,
                                  ),
                                ),
                              )
                            }
                          >
                            {label}
                            <XIcon className="size-3 opacity-70" aria-hidden />
                          </Chip>
                        );
                      })}
                    </div>
                  )}
                  {draft.awards.length >= 2 && (
                    <div className="pt-1">
                      {modeSwitch(
                        draft.awardMode,
                        (awardMode) => update({ awardMode }),
                        false,
                      )}
                    </div>
                  )}
                  {draft.prizeTop && (
                    <p className="text-[11.5px] leading-relaxed text-text-tertiary">
                      {t.prizeTopHint}
                    </p>
                  )}
                </section>

                {draft.awards.length > 0 && (
                  <section className="space-y-2.5">
                    <p className="text-[12px] font-medium text-text">
                      {t.categoryByAwardLabel}
                    </p>
                    <div className="space-y-3">
                      {draft.awards.map((slug) => {
                        const bodyLabel =
                          awardOptions.find((option) => option.value === slug)
                            ?.label ?? slug;
                        const baseOptions = categoryOptionsByAward[slug] ?? [];
                        const selected = draft.categoryByAward[slug] ?? [];
                        const options = [...baseOptions];
                        for (const value of selected) {
                          if (!options.some((option) => option.value === value)) {
                            options.push({ value, label: value });
                          }
                        }
                        return (
                          <div
                            key={slug}
                            className="space-y-2 rounded-xl border border-border-subtle p-3"
                          >
                            <p className="text-[12px] font-medium text-text">
                              {bodyLabel}
                            </p>
                            <FilterSelect
                              value=""
                              onChange={(next) => {
                                if (next && !selected.includes(next)) {
                                  update(
                                    withBodyCategories(draft, slug, [
                                      ...selected,
                                      next,
                                    ]),
                                  );
                                }
                              }}
                              options={[
                                {
                                  value: "",
                                  label: selected.length
                                    ? t.categoryLabel
                                    : t.allCategoriesLabel,
                                },
                                ...options
                                  .filter(
                                    (option) =>
                                      !selected.includes(option.value),
                                  )
                                  .map((option) => ({
                                    value: option.value,
                                    label: categoryOptionLabel(option),
                                  })),
                              ]}
                              label={`${bodyLabel} ${t.categoryLabel}`}
                              className="w-full"
                            />
                            {selected.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {selected.map((value) => {
                                  const option = options.find(
                                    (item) => item.value === value,
                                  );
                                  const label = option
                                    ? categoryOptionLabel(option)
                                    : value;
                                  return (
                                    <Chip
                                      key={value}
                                      active
                                      onClick={() =>
                                        update(
                                          withBodyCategories(
                                            draft,
                                            slug,
                                            selected.filter(
                                              (item) => item !== value,
                                            ),
                                          ),
                                        )
                                      }
                                    >
                                      <span className="truncate">{label}</span>
                                      <XIcon
                                        className="size-3 shrink-0 opacity-70"
                                        aria-hidden
                                      />
                                    </Chip>
                                  );
                                })}
                              </div>
                            )}
                            {selected.length >= 2 && (
                              <div className="flex items-center gap-2 pt-1">
                                <span className="text-[11px] text-text-tertiary">
                                  {t.categoryModeWithinLabel}
                                </span>
                                {modeSwitch(
                                  draft.categoryMode,
                                  (categoryMode) =>
                                    update({ categoryMode }),
                                  false,
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                <section className="grid grid-cols-2 gap-x-3 gap-y-4">
                  <div className="col-span-2">{yearSlider(false)}</div>
                  <div className="col-span-2">{runtimeSlider(false)}</div>
                  <div className="col-span-2">{rankSlider(false)}</div>
                  {minListsSlider(false)}
                  {minAwardsSlider(false)}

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
