"use client";

import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import { useState, type PointerEvent } from "react";
import { fill } from "@/lib/format";

export interface DebutCareerPoint {
  tconst: string;
  title: string;
  year: number | null;
  audience: number | null;
  acclaim: number | null;
}

export interface DebutCareer {
  total: number;
  rated: number;
  audienceAvg: number | null;
  acclaimAvg: number | null;
  points: DebutCareerPoint[];
}

export interface DebutCareerLabels {
  expand: string;
  collapse: string;
  career: string;
  careerCount: string;
  audience: string;
  acclaim: string;
  film: string;
  year: string;
  avg: string;
  careerLabel: string;
  viewDetails: string;
}

const WIDTH = 640;
const HEIGHT = 92;
const PAD_X = 8;
const PAD_Y = 10;

function formatScore(value: number | null) {
  return typeof value === "number" ? value.toFixed(2) : "—";
}

function seriesPath(points: DebutCareerPoint[], key: "audience" | "acclaim") {
  if (points.length === 0) return "";
  const x = (index: number) =>
    points.length === 1
      ? WIDTH / 2
      : PAD_X + (index * (WIDTH - PAD_X * 2)) / (points.length - 1);
  const y = (value: number) =>
    PAD_Y + (1 - value / 100) * (HEIGHT - PAD_Y * 2);

  let path = "";
  let penDown = false;
  points.forEach((point, index) => {
    const rawValue = point[key];
    // Honour scores treat "no honours record" as 0 when deciding whether to draw
    // the curve, while the table keeps showing a dash for the missing score.
    // Zero points are omitted from both the line and dots.
    const value = rawValue == null && key === "acclaim" ? 0 : rawValue;
    if (value == null || (key === "acclaim" && value === 0)) {
      penDown = false;
      return;
    }
    path += `${penDown ? "L" : "M"} ${x(index).toFixed(1)} ${y(value).toFixed(1)} `;
    penDown = true;
  });
  return path.trim();
}

function pointPosition(index: number, count: number, value: number) {
  const x =
    count === 1 ? WIDTH / 2 : PAD_X + (index * (WIDTH - PAD_X * 2)) / (count - 1);
  const y = PAD_Y + (1 - value / 100) * (HEIGHT - PAD_Y * 2);
  return { x, y };
}

export default function DebutCareerPanel({
  career,
  labels,
  title,
  directorName,
  scopeLabel,
  showTopDivider = true,
}: {
  career: DebutCareer;
  labels: DebutCareerLabels;
  title: string;
  directorName?: string | null;
  scopeLabel?: string | null;
  showTopDivider?: boolean;
}) {
  const { points } = career;
  const firstYear = points[0]?.year ?? "—";
  const lastYear = points[points.length - 1]?.year ?? "—";
  const [active, setActive] = useState<number | null>(null);
  const activePoint = active != null ? points[active] : null;

  const trackPointer = (event: PointerEvent<SVGRectElement>) => {
    if (points.length === 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const x = ((event.clientX - rect.left) / rect.width) * WIDTH;
    const ratio = (x - PAD_X) / (WIDTH - PAD_X * 2);
    const index =
      points.length === 1
        ? 0
        : Math.round(Math.min(1, Math.max(0, ratio)) * (points.length - 1));
    setActive(index);
  };

  const activeX =
    active == null
      ? 0
      : pointPosition(active, points.length, 50).x;
  const activeAudiencePos =
    active != null && activePoint?.audience != null
      ? pointPosition(active, points.length, activePoint.audience)
      : null;
  const activeAcclaimValue = activePoint?.acclaim ?? 0;
  const activeAcclaimPos =
    active != null && activePoint && activeAcclaimValue > 0
      ? pointPosition(active, points.length, activeAcclaimValue)
      : null;

  return (
    <div
      className={
        showTopDivider ? "border-t border-border-subtle pt-3" : "pt-3"
      }
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-3 text-[11.5px] leading-snug">
        <span className="flex min-w-0 items-baseline gap-1.5">
          {directorName && (
            <>
              <span className="min-w-0 truncate font-medium text-text-secondary">
                {directorName}
              </span>
              <span className="shrink-0 text-text-quaternary" aria-hidden>
                ·
              </span>
            </>
          )}
          <span className="shrink-0 font-medium text-text-secondary">
            {labels.career}
          </span>
        </span>
        <span className="tabular-nums text-text-quaternary">
          {fill(labels.careerCount, {
            total: career.total,
            rated: career.rated,
          })}
        </span>
      </div>

      {scopeLabel && (
        <p className="mt-1 px-3 text-[11px] leading-snug text-text-tertiary">
          {scopeLabel}
        </p>
      )}

      <div className="mt-1.5 flex h-4 min-w-0 items-center gap-x-2 px-3 text-[11px] leading-snug tabular-nums text-text-tertiary">
        {activePoint ? (
          <>
            <span className="min-w-0 truncate font-medium text-text-secondary">
              {activePoint.title}
            </span>
            <span className="shrink-0 text-text-quaternary">
              {activePoint.year ?? "—"}
            </span>
            <span className="shrink-0">
              {labels.audience} {formatScore(activePoint.audience)}
            </span>
            <span className="shrink-0">
              {labels.acclaim} {formatScore(activePoint.acclaim)}
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex shrink-0 items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-brand" aria-hidden />
              {labels.audience}
              <span className="text-text-secondary">
                {fill(labels.avg, { n: formatScore(career.audienceAvg) })}
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5">
              <span className="h-px w-3 bg-text-tertiary" aria-hidden />
              {labels.acclaim}
              <span className="text-text-secondary">
                {fill(labels.avg, { n: formatScore(career.acclaimAvg) })}
              </span>
            </span>
          </>
        )}
      </div>

      {points.length > 0 && (
        <>
          <div className="mt-2 px-3">
            <svg
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              className="h-auto w-full overflow-visible"
              role="img"
              aria-label={fill(labels.careerLabel, { title })}
            >
            {active != null && (
              <line
                x1={activeX}
                x2={activeX}
                y1={PAD_Y}
                y2={HEIGHT - PAD_Y}
                stroke="currentColor"
                strokeWidth={0.75}
                className="text-border-strong"
              />
            )}

            {[0, 50, 100].map((value) => {
              const y = PAD_Y + (1 - value / 100) * (HEIGHT - PAD_Y * 2);
              return (
                <line
                  key={value}
                  x1={PAD_X}
                  x2={WIDTH - PAD_X}
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  strokeWidth={0.75}
                  className="text-border"
                />
              );
            })}

            <path
              d={seriesPath(points, "acclaim")}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.25}
              strokeDasharray="4 3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-text-tertiary"
            />
            <path
              d={seriesPath(points, "audience")}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-brand"
            />

            {points.map((point, index) => {
              const value = point.acclaim ?? 0;
              if (value === 0) return null;
              const pos = pointPosition(index, points.length, value);
              return (
                <circle
                  key={`acclaim-${point.tconst}`}
                  cx={pos.x}
                  cy={pos.y}
                  r={1.8}
                  className="fill-current text-text-tertiary"
                />
              );
            })}
            {points.map((point, index) => {
              if (point.audience == null) return null;
              const pos = pointPosition(index, points.length, point.audience);
              return (
                <circle
                  key={`audience-${point.tconst}`}
                  cx={pos.x}
                  cy={pos.y}
                  r={2.1}
                  className="fill-current text-brand"
                />
              );
            })}
            {active != null && activeAcclaimPos && (
              <circle
                cx={activeAcclaimPos.x}
                cy={activeAcclaimPos.y}
                r={3}
                className="fill-current text-text-secondary"
              />
            )}
            {active != null && activeAudiencePos && (
              <circle
                cx={activeAudiencePos.x}
                cy={activeAudiencePos.y}
                r={3.4}
                className="fill-current text-brand"
              />
            )}

            <rect
              x={0}
              y={0}
              width={WIDTH}
              height={HEIGHT}
              fill="transparent"
              className="cursor-crosshair"
              onPointerMove={trackPointer}
              onPointerLeave={() => setActive(null)}
              onPointerCancel={() => setActive(null)}
            />
            </svg>
          </div>

          {points.length > 1 && (
            <div className="mt-1 flex justify-between px-3 text-[10.5px] leading-none tabular-nums text-text-quaternary">
              <span>{firstYear}</span>
              <span>{lastYear}</span>
            </div>
          )}

        <div className="mt-3 flex items-baseline gap-2 border-b border-border-subtle pb-1 text-[10px] leading-none text-text-quaternary">
            <span className="w-5 shrink-0 text-right">#</span>
            <span className="min-w-0 flex-1">{labels.film}</span>
            <span className="w-8 shrink-0 text-right">{labels.year}</span>
            <span className="w-11 shrink-0 text-right">{labels.audience}</span>
            <span className="w-11 shrink-0 text-right">{labels.acclaim}</span>
            <span className="w-8 shrink-0 sm:w-5" aria-hidden />
          </div>

          <ol>
            {points.map((point, index) => (
              <li
                key={`${point.tconst}-${index}`}
                className="flex items-baseline gap-2 border-b border-border-subtle py-1.5 text-[11.5px] leading-snug last:border-b-0 last:pb-0"
              >
                <span className="w-5 shrink-0 text-right tabular-nums text-text-quaternary">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 truncate text-text-secondary">
                  {point.title}
                </span>
                <span className="w-8 shrink-0 text-right tabular-nums text-text-quaternary">
                  {point.year ?? "—"}
                </span>
                <span className="w-11 shrink-0 text-right tabular-nums text-text">
                  {formatScore(point.audience)}
                </span>
                <span className="w-11 shrink-0 text-right tabular-nums text-text-tertiary">
                  {formatScore(point.acclaim)}
                </span>
                <Link
                  href={`/movie/${point.tconst}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  prefetch={false}
                  aria-label={labels.viewDetails}
                  className="inline-flex size-8 shrink-0 items-center justify-center self-center rounded-sm text-text-quaternary outline-none transition-colors duration-150 hover:text-brand focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-3 active:text-brand sm:size-5"
                >
                  <ArrowUpRightIcon className="size-3.5" aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
