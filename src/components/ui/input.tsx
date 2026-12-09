import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const inputVariants = cva(
  [
    "w-full min-w-0 rounded-md border border-border bg-surface-1 px-2.5 text-text",
    "transition-[border-color,box-shadow,background-color] duration-150 ease-soft",
    "placeholder:text-text-quaternary",
    "hover:border-border-strong",
    "focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ring",
    "disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-text-tertiary disabled:opacity-70",
    "aria-invalid:border-danger aria-invalid:ring-2 aria-invalid:ring-danger/20",
    "file:inline-flex file:h-6 file:border-0 file:bg-transparent file:font-medium file:text-text",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "h-7 text-[12px]",
        md: "h-8 text-[13px]",
        lg: "h-9 text-[15px]",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

type InputProps = Omit<React.ComponentProps<"input">, "size"> &
  VariantProps<typeof inputVariants>;

function Input({ className, type, size, ...props }: InputProps) {
  return (
    <input
      type={type}
      data-slot="input"
      data-size={size ?? "md"}
      className={cn(inputVariants({ size }), className)}
      {...props}
    />
  );
}

export { Input, inputVariants };
