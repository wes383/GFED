"use client";

import Link from "next/link";
import { ChevronDownIcon, XIcon } from "lucide-react";
import { Dialog } from "radix-ui";
import { useId, useState, type KeyboardEvent, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { fill } from "@/lib/format";
import { cn } from "@/lib/utils";
import DebutCareerPanel, {
  type DebutCareer,
  type DebutCareerLabels,
} from "./DebutCareer";

export interface DebutRankCareer {
  directorId: string;
  directorName: string | null;
  career: DebutCareer;
}

export interface DebutRankRow {
  id: string;
  rank: number;
  kind: "film" | "director";
  tconst: string;
  title: string;
  year: number | null;
  directorName: string | null;
  coDirectorName: string | null;
  note: string | null;
  score: string;
  careerScope: "animation" | "documentary" | null;
  careers: DebutRankCareer[];
}

export interface DebutRankTab {
  id: string;
  label: string;
  title: string;
  note: string;
  rows: DebutRankRow[];
}

export interface DebutRankingUi extends DebutCareerLabels {
  tabsLabel: string;
  viewAll: string;
  close: string;
  coDirectedDebut: string;
  withCoDirector: string;
  chooseDirector: string;
  animationCurveScope: string;
  documentaryCurveScope: string;
}

interface Props {
  tabs: DebutRankTab[];
  ui: DebutRankingUi;
}

const PREVIEW_SIZE = 20;

export function DebutRankingRow({
  row,
  ui,
}: {
  row: DebutRankRow;
  ui: DebutRankingUi;
}) {
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(0);
  const panelId = `debut-career-${useId()}`;
  const toggleLabel = expanded ? ui.collapse : ui.expand;
  const activeCareer = row.careers[selected] ?? row.careers[0] ?? null;
  const scopeLabel =
    row.careerScope === "animation"
      ? ui.animationCurveScope
      : row.careerScope === "documentary"
        ? ui.documentaryCurveScope
        : null;
  const onRowClick = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("a")) return;
    setExpanded((value) => !value);
  };

  return (
    <li
      className={cn(
        "relative before:absolute before:inset-x-3 before:top-0 before:h-px before:bg-border-subtle before:content-[''] first:before:hidden hover:before:hidden [&:hover+li]:before:hidden",
        expanded && "before:hidden [&+li]:before:hidden",
      )}
    >
      <div
        onClick={onRowClick}
        className={cn(
          "relative cursor-pointer rounded-md transition-colors duration-150 ease-soft before:pointer-events-none before:absolute before:inset-0 before:rounded-md before:border before:border-border-subtle before:transition-opacity before:duration-150 before:content-['']",
          expanded
            ? "bg-surface-2 before:opacity-100"
            : "before:opacity-0 hover:bg-surface-2 hover:before:opacity-100 active:bg-surface-2",
        )}
      >
        <div className="flex items-start gap-3 px-3 py-2.5">
          <div className="flex min-w-0 flex-1 items-baseline gap-3">
            <span className="w-6 shrink-0 text-right text-[11.5px] font-medium tabular-nums text-text-quaternary">
              {row.rank}
            </span>

            <div className="min-w-0 flex-1">
            {row.kind === "director" ? (
              <p className="min-w-0 truncate text-[13.5px] leading-snug font-medium text-text">
                {row.directorName ?? "—"}
              </p>
            ) : (
              <>
                <div className="flex min-w-0 items-baseline gap-1.5">
                  <Link
                    href={`/movie/${row.tconst}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    prefetch={false}
                    className="min-w-0 truncate rounded-[3px] text-[13.5px] leading-snug font-medium text-text outline-none transition-colors duration-150 hover:text-brand focus-visible:text-brand focus-visible:underline focus-visible:underline-offset-2 focus-visible:ring-2 focus-visible:ring-brand-ring active:text-brand"
                  >
                    {row.title}
                  </Link>
                  <span className="shrink-0 text-[11.5px] tabular-nums text-text-quaternary">
                    {row.year ?? "—"}
                  </span>
                </div>
                <p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[13px] leading-snug text-text-tertiary">
                  <span className="min-w-0 truncate">
                    {row.directorName ?? "—"}
                  </span>
                  {row.note && (
                    <span className="shrink-0 rounded-[3px] border border-border-subtle px-1 py-px text-[10px] leading-[1.3] text-text-quaternary">
                      {row.note}
                    </span>
                  )}
                  {row.coDirectorName && (
                    <span className="min-w-0 whitespace-normal break-words text-text-quaternary">
                      {fill(ui.withCoDirector, { name: row.coDirectorName })}
                    </span>
                  )}
                </p>
              </>
            )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <p className="text-right text-[13px] leading-snug font-semibold tabular-nums text-text">
              {row.score}
            </p>
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={expanded ? panelId : undefined}
              aria-label={toggleLabel}
              title={toggleLabel}
              className="inline-flex size-10 items-center justify-center rounded-sm text-text-quaternary outline-none transition-colors duration-150 hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-3 active:text-text aria-expanded:text-text sm:size-6"
            >
              <ChevronDownIcon
                aria-hidden
                className={cn(
                  "size-3.5 transition-transform duration-150 ease-soft",
                  expanded && "rotate-180",
                )}
              />
            </button>
          </div>
        </div>

        {expanded && (
          <div id={panelId} className="px-4 pb-3">
            {row.careers.length > 1 && (
              <div
                role="tablist"
                aria-label={ui.chooseDirector}
                className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-border-subtle px-3 pt-3 text-[11.5px] leading-snug"
              >
                {row.careers.map((career, index) => (
                  <button
                    key={career.directorId}
                    type="button"
                    role="tab"
                    aria-selected={index === selected}
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelected(index);
                    }}
                    className={cn(
                      "inline-flex min-h-10 items-center rounded-[3px] px-1 -mx-1 outline-none transition-colors duration-150 ease-soft focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-2",
                      index === selected
                        ? "font-medium text-text underline decoration-brand underline-offset-4"
                        : "text-text-tertiary hover:text-text",
                    )}
                  >
                    {career.directorName ?? "—"}
                  </button>
                ))}
              </div>
            )}
            {activeCareer && (
              <DebutCareerPanel
                key={activeCareer.directorId}
                career={activeCareer.career}
                labels={ui}
                title={row.title}
                directorName={activeCareer.directorName}
                scopeLabel={scopeLabel}
                showTopDivider={row.careers.length <= 1}
              />
            )}
          </div>
        )}
      </div>
    </li>
  );
}

export default function DebutRankingTabs({ tabs, ui }: Props) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const activeTab = tabs[active];

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next =
      (active + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) %
      tabs.length;
    setActive(next);
    document.getElementById(`debut-tab-${tabs[next].id}`)?.focus();
  };

  return (
    <section className="mt-5 mb-9">
      <h3 className="sr-only">{activeTab.title}</h3>

      <div className="border-b border-border-subtle pb-2.5">
        <div
          role="tablist"
          aria-label={ui.tabsLabel}
          className="flex items-center gap-2"
        >
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`debut-tab-${tab.id}`}
              aria-selected={active === index}
              aria-controls={`debut-panel-${tab.id}`}
              tabIndex={active === index ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={onTabKeyDown}
              className={cn(
                "eyebrow inline-flex h-10 items-center rounded-md px-3 outline-none transition-colors duration-150 ease-soft focus-visible:ring-2 focus-visible:ring-brand-ring sm:h-7 sm:px-2.5",
                active === index
                  ? "bg-surface-3 font-medium text-text"
                  : "text-text-tertiary hover:bg-surface-2 hover:text-text",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div
        role="tabpanel"
        id={`debut-panel-${activeTab.id}`}
        aria-labelledby={`debut-tab-${activeTab.id}`}
      >
        <p className="mt-2.5 text-[12px] leading-relaxed text-text-tertiary">
          {activeTab.note}
        </p>

        <ol className="mt-3">
          {activeTab.rows.slice(0, PREVIEW_SIZE).map((row) => (
            <DebutRankingRow key={row.id} row={row} ui={ui} />
          ))}
        </ol>

        {activeTab.rows.length > PREVIEW_SIZE && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="relative flex min-h-10 w-full items-center rounded-md px-3 py-2.5 pl-12 text-left text-[12.5px] font-medium text-text-tertiary outline-none transition-colors duration-150 ease-soft before:absolute before:inset-x-3 before:top-0 before:h-px before:bg-border-subtle before:content-[''] hover:before:hidden after:pointer-events-none after:absolute after:inset-x-0 after:top-0 after:-bottom-px after:rounded-md after:border after:border-border-subtle after:opacity-0 after:transition-opacity after:duration-150 after:content-[''] hover:bg-surface-2 hover:text-text hover:after:opacity-100 focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-2 active:text-text"
          >
            {ui.viewAll}
          </button>
        )}
      </div>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 duration-150 data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(85vh,44rem)] w-[min(46rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-pop outline-none duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95">
            <header className="flex items-center justify-between gap-4 border-b border-border-subtle py-2.5 pr-2.5 pl-4">
              <Dialog.Title className="eyebrow">
                {activeTab.title}
              </Dialog.Title>
              <Dialog.Close asChild>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={ui.close}
                  className="size-10 sm:size-6"
                >
                  <XIcon />
                </Button>
              </Dialog.Close>
            </header>
            <Dialog.Description className="sr-only">
              {activeTab.note}
            </Dialog.Description>

            <ol className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5 [scrollbar-color:var(--border-strong)_transparent] [scrollbar-width:thin]">
              {activeTab.rows.map((row) => (
                <DebutRankingRow key={row.id} row={row} ui={ui} />
              ))}
            </ol>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
