"use client";

import * as React from "react";
import { Slider as SliderPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

interface Props extends React.ComponentProps<typeof SliderPrimitive.Root> {
  thumbLabels?: string[];
}

// Radix Slider calls target.releasePointerCapture on pointerup after only checking
// hasPointerCapture. Touch pointer IDs can already be invalidated by the browser at
// that point, throwing NotFoundError and aborting onSlideEnd (onValueCommit).
function guardPointerRelease(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return;
  const release = target.releasePointerCapture;
  target.releasePointerCapture = (pointerId: number) => {
    try {
      release.call(target, pointerId);
    } catch {
      // Pointer was already released by the browser.
    }
  };
  queueMicrotask(() => {
    Reflect.deleteProperty(target, "releasePointerCapture");
  });
}

const TOUCH_DRAG_THRESHOLD = 8;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function decimalCount(value: number) {
  const text = value.toString();
  if (text.includes("e")) {
    const [coefficient, exponent] = text.split("e");
    const fraction = coefficient.split(".")[1] ?? "";
    return Math.max(0, fraction.length - Number(exponent));
  }
  const fraction = text.split(".")[1];
  return fraction ? fraction.length : 0;
}

function snapToStep(value: number, min: number, max: number, step: number) {
  const factor = 10 ** decimalCount(step);
  const snapped =
    Math.round(
      (Math.round((value - min) / step) * step + min) * factor,
    ) / factor;
  return clamp(snapped, min, max);
}

interface TouchGesture {
  pointerId: number;
  startX: number;
  startY: number;
  startValues: number[];
  values: number[];
  // -1 until a track gesture picks the closest thumb.
  index: number;
  active: boolean;
  rejected: boolean;
}

function Slider({
  className,
  thumbLabels,
  value,
  defaultValue,
  onPointerUp,
  onPointerDown,
  onPointerMove,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step = 1,
  minStepsBetweenThumbs = 0,
  orientation = "horizontal",
  disabled = false,
  ...props
}: Props) {
  const count = thumbLabels?.length ?? value?.length ?? defaultValue?.length ?? 1;

  const gestureRef = React.useRef<TouchGesture | null>(null);
  const cleanupRef = React.useRef<(() => void) | null>(null);
  const latestRef = React.useRef({
    value,
    min,
    max,
    step,
    minStepsBetweenThumbs,
    orientation,
    disabled,
    onValueChange,
    onValueCommit,
  });
  latestRef.current = {
    value,
    min,
    max,
    step,
    minStepsBetweenThumbs,
    orientation,
    disabled,
    onValueChange,
    onValueCommit,
  };

  React.useEffect(() => () => cleanupRef.current?.(), []);

  // Touch screens scroll the page when a finger drags vertically, so touch
  // gestures wait until they clearly move horizontally before changing a value.
  // Pointer and pen input keep using Radix's built-in drag handling.
  const handleTouchPointerDown = (
    event: React.PointerEvent<HTMLSpanElement>,
  ) => {
    const cfg = latestRef.current;
    if (event.pointerType !== "touch" || cfg.disabled) return;
    // A second finger during an active gesture must not start another drag.
    if (gestureRef.current) {
      event.preventDefault();
      return;
    }
    if (cfg.orientation !== "horizontal" || !cfg.value?.length) return;

    const root = event.currentTarget;
    const rect = root.getBoundingClientRect();
    if (rect.width <= 0) return;

    const target = event.target instanceof Element ? event.target : null;
    const thumb = target?.closest('[data-slot="slider-thumb"]') ?? null;
    const thumbs = Array.from(
      root.querySelectorAll('[data-slot="slider-thumb"]'),
    );
    const thumbIndex = thumb ? thumbs.indexOf(thumb) : -1;

    const gesture: TouchGesture = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startValues: [...cfg.value],
      values: [...cfg.value],
      index: thumbIndex,
      active: false,
      rejected: false,
    };
    gestureRef.current = gesture;

    // Keep Radix from jumping the value on touch down; the gesture listeners
    // below decide whether this is a scroll, a horizontal drag, or a tap.
    // Preventing pointerdown does not block the native scroll allowed by
    // `touch-pan-y` on the root element.
    event.preventDefault();

    const applyPointer = (clientX: number) => {
      const current = latestRef.current;
      const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
      const snapped = snapToStep(
        current.min + ratio * (current.max - current.min),
        current.min,
        current.max,
        current.step,
      );

      let index = gesture.index;
      if (index < 0 || index >= gesture.values.length) {
        let closest = 0;
        let closestDistance = Infinity;
        gesture.values.forEach((item, itemIndex) => {
          const distance = Math.abs(item - snapped);
          if (distance < closestDistance) {
            closest = itemIndex;
            closestDistance = distance;
          }
        });
        index = closest;
      }

      const next = [...gesture.values];
      next[index] = snapped;
      next.sort((a, b) => a - b);
      const minDistance = current.minStepsBetweenThumbs * current.step;
      for (let i = 1; i < next.length; i += 1) {
        if (next[i] - next[i - 1] < minDistance) return;
      }

      gesture.index = next.indexOf(snapped);
      if (next.every((item, itemIndex) => item === gesture.values[itemIndex])) {
        return;
      }
      gesture.values = next;
      current.onValueChange?.(next);
    };

    const finish = () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
      gestureRef.current = null;
    };

    const commitIfChanged = () => {
      if (
        gesture.values.some(
          (item, itemIndex) => item !== gesture.startValues[itemIndex],
        )
      ) {
        latestRef.current.onValueCommit?.(gesture.values);
      }
    };

    const handleMove = (moveEvent: PointerEvent) => {
      if (
        moveEvent.pointerId !== gesture.pointerId ||
        gesture.rejected
      ) {
        return;
      }
      const dx = moveEvent.clientX - gesture.startX;
      const dy = moveEvent.clientY - gesture.startY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      if (!gesture.active) {
        if (absX < TOUCH_DRAG_THRESHOLD && absY < TOUCH_DRAG_THRESHOLD) {
          return;
        }
        if (absY >= absX) {
          // Vertical intent: leave the gesture to the browser's page scroll.
          gesture.rejected = true;
          return;
        }
        gesture.active = true;
      }
      applyPointer(moveEvent.clientX);
    };

    const handleUp = (upEvent: PointerEvent) => {
      if (upEvent.pointerId !== gesture.pointerId) return;
      if (!gesture.rejected) {
        // A tap on the track (not on a thumb) jumps the closest thumb there.
        if (!gesture.active && gesture.index < 0) {
          applyPointer(upEvent.clientX);
        }
        commitIfChanged();
      }
      finish();
    };

    const handleCancel = (cancelEvent: PointerEvent) => {
      if (cancelEvent.pointerId !== gesture.pointerId) return;
      if (gesture.active) commitIfChanged();
      finish();
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleCancel);
    cleanupRef.current = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleCancel);
    };
  };

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      min={min}
      max={max}
      step={step}
      minStepsBetweenThumbs={minStepsBetweenThumbs}
      orientation={orientation}
      disabled={disabled}
      onValueChange={onValueChange}
      onValueCommit={onValueCommit}
      onPointerDown={(event) => {
        handleTouchPointerDown(event);
        onPointerDown?.(event);
      }}
      onPointerMove={(event) => {
        // Touch pointers get implicit capture on their start target, which
        // would otherwise let Radix slide on our touch moves too.
        const cfg = latestRef.current;
        if (
          event.pointerType === "touch" &&
          cfg.orientation === "horizontal" &&
          cfg.value?.length
        ) {
          event.preventDefault();
        }
        onPointerMove?.(event);
      }}
      onPointerUp={(event) => {
        const cfg = latestRef.current;
        if (
          event.pointerType === "touch" &&
          cfg.orientation === "horizontal" &&
          cfg.value?.length
        ) {
          event.preventDefault();
        }
        guardPointerRelease(event.target);
        onPointerUp?.(event);
      }}
      className={cn(
        "relative flex w-full touch-pan-y items-center select-none py-2",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-surface-3"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute h-full bg-brand"
        />
      </SliderPrimitive.Track>
      {Array.from({ length: count }, (_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          data-slot="slider-thumb"
          aria-label={thumbLabels?.[index]}
          className={cn(
            "relative block size-3.5 shrink-0 rounded-full border-2 border-brand bg-bg shadow-xs outline-none",
            "transition-[transform,box-shadow] duration-150 ease-soft hover:scale-110 active:scale-110",
            "focus-visible:ring-2 focus-visible:ring-brand-ring",
            "after:absolute after:-inset-2.5 after:rounded-full after:content-['']",
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };