"use client";

import { XIcon } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

function TickRow({ labels }: { labels: string[] }) {
  return (
    <div className="flex justify-between text-[10px] leading-none tabular-nums text-text-quaternary">
      {labels.map((text, index) => (
        <span key={index}>{text}</span>
      ))}
    </div>
  );
}

function Header({
  label,
  display,
  active,
  clearLabel,
  onClear,
}: {
  label: string;
  display: string;
  active: boolean;
  clearLabel: string;
  onClear: () => void;
}) {
  return (
    <div className="mb-1 flex items-center justify-between gap-2">
      <span className="text-[11.5px] font-medium text-text-tertiary">
        {label}
      </span>
      <div className="flex items-center gap-1.5">
        {active && (
          <button
            type="button"
            onClick={onClear}
            aria-label={`${label} ${clearLabel}`}
            title={clearLabel}
            className="flex size-5 items-center justify-center rounded-xs text-text-quaternary outline-none transition-colors duration-150 hover:bg-surface-2 hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring"
          >
            <XIcon className="size-3" aria-hidden />
          </button>
        )}
        <span
          className={cn(
            "text-[12px] tabular-nums",
            active ? "font-medium text-text" : "text-text-quaternary",
          )}
        >
          {display}
        </span>
      </div>
    </div>
  );
}

interface RangeProps {
  label: string;
  min: number;
  max: number;
  step?: number;
  minGap?: number;
  low?: number;
  high?: number;
  anyLabel: string;
  clearLabel: string;
  tickLabels: [string, string];
  thumbLabels: [string, string];
  onChange: (low: number | undefined, high: number | undefined) => void;
  onCommit?: (low: number | undefined, high: number | undefined) => void;
}

export function RangeSliderField({
  label,
  min,
  max,
  step = 1,
  minGap = 1,
  low,
  high,
  anyLabel,
  clearLabel,
  tickLabels,
  thumbLabels,
  onChange,
  onCommit,
}: RangeProps) {
  const active = low != null || high != null;
  const posA = Math.max(min, Math.min(max, low ?? min));
  const posB = Math.max(min, Math.min(max, high ?? max));
  const clampLow = (v: number) => (v <= min ? undefined : v);
  const clampHigh = (v: number) => (v >= max ? undefined : v);

  const display =
    low != null && high != null
      ? low === high
        ? String(low)
        : `${low} – ${high}`
      : low != null
        ? `≥ ${low}`
        : high != null
          ? `≤ ${high}`
          : anyLabel;

  return (
    <div>
      <Header
        label={label}
        display={display}
        active={active}
        clearLabel={clearLabel}
        onClear={() => {
          onChange(undefined, undefined);
          onCommit?.(undefined, undefined);
        }}
      />
      <Slider
        min={min}
        max={max}
        step={step}
        minStepsBetweenThumbs={minGap}
        value={[Math.min(posA, posB), Math.max(posA, posB)]}
        onValueChange={(values) =>
          onChange(clampLow(values[0]), clampHigh(values[1]))
        }
        onValueCommit={(values) =>
          onCommit?.(clampLow(values[0]), clampHigh(values[1]))
        }
        thumbLabels={thumbLabels}
      />
      <TickRow labels={tickLabels} />
    </div>
  );
}

interface SingleProps {
  label: string;
  value?: number;
  sliderMin?: number;
  sliderMax: number;
  step?: number;
  display: string;
  clearLabel: string;
  tickLabels: string[];
  toSlider?: (value: number | undefined) => number;
  fromSlider?: (position: number) => number | undefined;
  onChange: (next: number | undefined) => void;
  onCommit?: (next: number | undefined) => void;
}

export function SingleSliderField({
  label,
  value,
  sliderMin = 0,
  sliderMax,
  step = 1,
  display,
  clearLabel,
  tickLabels,
  toSlider,
  fromSlider,
  onChange,
  onCommit,
}: SingleProps) {
  const active = value != null;

  return (
    <div>
      <Header
        label={label}
        display={display}
        active={active}
        clearLabel={clearLabel}
        onClear={() => {
          onChange(undefined);
          onCommit?.(undefined);
        }}
      />
      <Slider
        min={sliderMin}
        max={sliderMax}
        step={step}
        value={[
          Math.max(
            sliderMin,
            Math.min(
              sliderMax,
              toSlider ? toSlider(value) : active ? (value as number) : sliderMin,
            ),
          ),
        ]}
        onValueChange={([pos]) =>
          onChange(
            fromSlider
              ? fromSlider(pos)
              : pos > sliderMin
                ? pos
                : undefined,
          )
        }
        onValueCommit={([pos]) =>
          onCommit?.(
            fromSlider
              ? fromSlider(pos)
              : pos > sliderMin
                ? pos
                : undefined,
          )
        }
        thumbLabels={[label]}
      />
      <TickRow labels={tickLabels} />
    </div>
  );
}
