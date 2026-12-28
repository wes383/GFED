"use client";

import * as React from "react";
import { Slider as SliderPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

interface Props extends React.ComponentProps<typeof SliderPrimitive.Root> {
  thumbLabels?: string[];
}

function Slider({ className, thumbLabels, value, defaultValue, ...props }: Props) {
  const count = thumbLabels?.length ?? value?.length ?? defaultValue?.length ?? 1;

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      className={cn(
        "relative flex w-full touch-none items-center select-none py-2",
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
