import type { Ranking } from "@/lib/awards";

interface Props {
  items: Ranking[];
  label: string;
}

const WIDTH = 300;
const HEIGHT = 88;
const PAD_X = 10;
const READOUT_Y = 8;
const PLOT_TOP = 18;
const PLOT_BOTTOM = 66;
const AXIS_Y = 72;
const LABEL_Y = 82;

/**
 * Rank across editions of one list. The vertical axis is inverted so a better
 * rank (smaller number) sits higher. Hovering anywhere in an edition's column
 * reveals it in a read-out above the chart, which keeps the hint from painting
 * over neighbouring rank labels.
 */
export default function RankTrend({ items, label }: Props) {
  const points = [...items].sort((a, b) => a.edition.localeCompare(b.edition));
  const ranks = points.map((point) => point.rank);
  const best = Math.min(...ranks);
  const worst = Math.max(...ranks);
  const spread = Math.max(worst - best, 1);

  const x = (index: number) =>
    points.length === 1
      ? WIDTH / 2
      : PAD_X + (index * (WIDTH - PAD_X * 2)) / (points.length - 1);
  const y = (rank: number) =>
    PLOT_TOP + ((rank - best) / spread) * (PLOT_BOTTOM - PLOT_TOP);

  // Each edition owns the band between its neighbours' midpoints.
  const columnLeft = (index: number) =>
    index === 0 ? 0 : (x(index - 1) + x(index)) / 2;
  const columnRight = (index: number) =>
    index === points.length - 1 ? WIDTH : (x(index) + x(index + 1)) / 2;

  const line = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${x(index).toFixed(1)} ${y(point.rank).toFixed(1)}`,
    )
    .join(" ");

  // Keep every label that has room; the rest rely on hover.
  const labelled: number[] = [];
  let lastX = Number.NEGATIVE_INFINITY;
  points.forEach((_, index) => {
    const px = x(index);
    if (index === 0 || index === points.length - 1 || px - lastX >= 18) {
      labelled.push(index);
      lastX = px;
    }
  });

  const anchorFor = (index: number) =>
    index === 0 ? "start" : index === points.length - 1 ? "end" : "middle";

  const tickLabel = (index: number) => {
    const edition = points[index].edition;
    return edition.length > 4 ? edition.slice(0, 4) : edition;
  };

  // Estimate each label's rendered box and drop candidates that would collide,
  // so shrinking the chart or gaining editions never overlaps the years. The
  // first and last labels are always kept.
  const TICK_FONT_SIZE = 6.5;
  const TICK_GAP = 4;
  const tickBox = (index: number) => {
    const width = tickLabel(index).length * TICK_FONT_SIZE * 0.6;
    const anchor = anchorFor(index);
    const left =
      anchor === "start"
        ? x(index)
        : anchor === "end"
          ? x(index) - width
          : x(index) - width / 2;
    return [left, left + width] as const;
  };
  const tickOverlaps = (a: readonly number[], b: readonly number[]) =>
    a[0] < b[1] + TICK_GAP && b[0] < a[1] + TICK_GAP;

  const tickStep = Math.max(1, Math.round((points.length - 1) / 3));
  const candidates = points
    .map((_, index) => index)
    .filter(
      (index) =>
        index === 0 || index === points.length - 1 || index % tickStep === 0,
    );

  const firstTick = candidates[0];
  const lastTick = candidates[candidates.length - 1];
  const ticks = [firstTick];

  for (const index of candidates.slice(1, -1)) {
    const box = tickBox(index);
    if (
      ticks.some((kept) => tickOverlaps(box, tickBox(kept))) ||
      tickOverlaps(box, tickBox(lastTick))
    ) {
      continue;
    }
    ticks.push(index);
  }
  if (lastTick !== firstTick) ticks.push(lastTick);

  return (
    <>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="mt-2 w-full text-brand/60"
        role="img"
        aria-label={label}
      >
        <line
          x1={0}
          x2={WIDTH}
          y1={AXIS_Y}
          y2={AXIS_Y}
          stroke="currentColor"
          strokeWidth={0.6}
          className="text-border-subtle"
        />

        {ticks.map((index) => (
          <text
            key={`tick-${index}`}
            x={x(index)}
            y={LABEL_Y}
            textAnchor={anchorFor(index)}
            fontSize={6.5}
            fill="currentColor"
            className="text-text-quaternary"
          >
            {tickLabel(index)}
          </text>
        ))}

        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.25}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((point, index) => (
          <circle
            key={`dot-${point.edition}-${index}`}
            cx={x(index)}
            cy={y(point.rank)}
            r={1.7}
            className="fill-current text-brand"
          />
        ))}

        {points.map((point, index) => {
          const cx = x(index);
          const cy = y(point.rank);

          return (
            <g key={`hit-${point.edition}-${index}`} className="group">
              <rect
                x={columnLeft(index)}
                y={PLOT_TOP - 6}
                width={columnRight(index) - columnLeft(index)}
                height={AXIS_Y - PLOT_TOP + 6}
                fill="transparent"
              />

              <line
                x1={cx}
                x2={cx}
                y1={PLOT_TOP - 4}
                y2={AXIS_Y}
                stroke="currentColor"
                strokeWidth={0.6}
                strokeDasharray="2 2"
                className="text-border-strong opacity-0 transition-opacity duration-150 group-hover:opacity-100"
              />

              <text
                x={cx}
                y={READOUT_Y}
                textAnchor={anchorFor(index)}
                fontSize={6.5}
                fill="currentColor"
                className="pointer-events-none text-text opacity-0 transition-opacity duration-150 group-hover:opacity-100"
              >
                {`${point.edition} · #${point.rank}`}
              </text>
            </g>
          );
        })}

        <g className="pointer-events-none">
          {labelled.map((index) => (
            <text
              key={`rank-${index}`}
              x={x(index)}
              y={y(points[index].rank) - 3.5}
              textAnchor="middle"
              fontSize={6.5}
              fill="currentColor"
              className="text-text-quaternary"
            >
              {points[index].rank}
            </text>
          ))}
        </g>
      </svg>

      {/* Hover read-outs are unavailable on touch, so repeat the series as text. */}
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[10.5px] tabular-nums text-text-quaternary sm:hidden">
        {points.map((point, index) => (
          <span key={`${point.edition}-${index}`}>
            {point.edition} · #{point.rank}
          </span>
        ))}
      </div>
    </>
  );
}
