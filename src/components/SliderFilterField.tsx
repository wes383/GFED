"use client";

import { XIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

function parseIntInput(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed || !/^\d+$/.test(trimmed)) return undefined;
  return Number(trimmed);
}

function TickRow({ labels }: { labels: string[] }) {
  return (
    <div className="flex justify-between text-[10px] leading-none tabular-nums text-text-quaternary">
      {labels.map((text, index) => (
        <span key={index}>{text}</span>
      ))}
    </div>
  );
}

interface RangeProps {
  id: string;
  label: string;
  min: number;
  max: number;
  step?: number;
  minGap?: number;
  low?: number;
  high?: number;
  lowPlaceholder: string;
  highPlaceholder: string;
  inputMax?: number;
  clearLabel: string;
  formatTick?: (value: number) => string;
  onChange: (low: number | undefined, high: number | undefined) => void;
  onCommit?: (low: number | undefined, high: number | undefined) => void;
}

export function RangeSliderField({
  id,
  label,
  min,
  max,
  step = 1,
  minGap = 1,
  low,
  high,
  lowPlaceholder,
  highPlaceholder,
  inputMax,
  clearLabel,
  formatTick = String,
  onChange,
  onCommit,
}: RangeProps) {
  const active = low != null || high != null;
  const clampLow = (v: number) => (v <= min ? undefined : v);
  const clampHigh = (v: number) => (v >= max ? undefined : v);
  const posA = Math.max(min, Math.min(max, low ?? min));
  const posB = Math.max(min, Math.min(max, high ?? max));

  const emitChange = (values: number[]) => {
    onChange(clampLow(values[0]), clampHigh(values[1]));
  };
  const emitCommit = (values: number[]) => {
    onCommit?.(clampLow(values[0]), clampHigh(values[1]));
  };

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label
          htmlFor={`${id}-low`}
          className="text-[11.5px] font-medium text-text-tertiary"
        >
          {label}
        </label>
        <div className="flex items-center gap-1">
          <Input
            id={`${id}-low`}
            type="number"
            inputMode="numeric"
            size="sm"
            min={min}
            max={inputMax ?? max}
            value={low ?? ""}
            placeholder={lowPlaceholder}
            aria-label={`${label} ${lowPlaceholder}`}
            onChange={(event) =>
              onChange(parseIntInput(event.target.value), high)
            }
            className="h-6 w-[4rem] rounded-md px-1.5 text-center text-[11.5px] tabular-nums"
          />
          <span className="text-[10px] text-text-quaternary" aria-hidden>
            –
          </span>
          <Input
            type="number"
            inputMode="numeric"
            size="sm"
            min={min}
            max={inputMax ?? max}
            value={high ?? ""}
            placeholder={highPlaceholder}
            aria-label={`${label} ${highPlaceholder}`}
            onChange={(event) =>
              onChange(low, parseIntInput(event.target.value))
            }
            className="h-6 w-[4rem] rounded-md px-1.5 text-center text-[11.5px] tabular-nums"
          />
          <button
            type="button"
            onClick={() => onChange(undefined, undefined)}
            disabled={!active}
            aria-label={`${label} ${clearLabel}`}
            className={cn(
              "flex size-6 items-center justify-center rounded-md text-text-quaternary outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand-ring",
              active
                ? "hover:bg-surface-2 hover:text-text"
                : "pointer-events-none opacity-0",
            )}
          >
            <XIcon className="size-3" aria-hidden />
          </button>
        </div>
      </div>

      <div className="relative">
        <Slider
          min={min}
          max={max}
          step={step}
          minStepsBetweenThumbs={minGap}
          value={[Math.min(posA, posB), Math.max(posA, posB)]}
          onValueChange={emitChange}
          onValueCommit={emitCommit}
          thumbLabels={[
            `${label} ${lowPlaceholder}`,
            `${label} ${highPlaceholder}`,
          ]}
        />
      </div>
      <TickRow labels={[formatTick(min), formatTick(max)]} />
    </div>
  );
}

interface SingleProps {
  id: string;
  label: string;
  value?: number;
  sliderMin?: number;
  sliderMax: number;
  step?: number;
  inputMin?: number;
  inputMax?: number;
  placeholder: string;
  zeroLabel?: string;
  toSlider?: (value: number | undefined) => number;
  fromSlider?: (position: number) => number | undefined;
  clearLabel: string;
  tickLabels?: string[];
  formatTick?: (value: number) => string;
  onChange: (next: number | undefined) => void;
  onCommit?: (next: number | undefined) => void;
}

export function SingleSliderField({
  id,
  label,
  value,
  sliderMin = 0,
  sliderMax,
  step = 1,
  inputMin = 1,
  inputMax = 10000,
  placeholder,
  zeroLabel = "0",
  toSlider,
  fromSlider,
  clearLabel,
  tickLabels,
  formatTick = String,
  onChange,
  onCommit,
}: SingleProps) {
  const active = value != null && value > 0;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[11.5px] font-medium text-text-tertiary"
        >
          {label}
        </label>
        <div className="flex items-center gap-1">
          <Input
            id={id}
            type="number"
            inputMode="numeric"
            size="sm"
            min={inputMin}
            max={inputMax}
            value={active ? value : ""}
            placeholder={placeholder}
            onChange={(event) => {
              const parsed = parseIntInput(event.target.value);
              onChange(parsed != null && parsed > 0 ? parsed : undefined);
            }}
            className="h-6 w-[4rem] rounded-md px-1.5 text-center text-[11.5px] tabular-nums"
          />
          <button
            type="button"
            onClick={() => onChange(undefined)}
            disabled={!active}
            aria-label={`${label} ${clearLabel}`}
            className={cn(
              "flex size-6 items-center justify-center rounded-md text-text-quaternary outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand-ring",
              active
                ? "hover:bg-surface-2 hover:text-text"
                : "pointer-events-none opacity-0",
            )}
          >
            <XIcon className="size-3" aria-hidden />
          </button>
        </div>
      </div>

      <Slider
        min={sliderMin}
        max={sliderMax}
        step={step}
        value={[
          Math.max(
            sliderMin,
            Math.min(sliderMax, toSlider ? toSlider(value) : active ? (value as number) : sliderMin),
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
      <TickRow
        labels={
          tickLabels ?? [zeroLabel, formatTick(sliderMax)]
        }
      />
    </div>
  );
}
