import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2Icon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Slot } from "radix-ui";

const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md border font-medium",
    "transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-soft",
    "outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand-ring",
    "disabled:pointer-events-none disabled:opacity-40",
    "aria-busy:pointer-events-none aria-busy:opacity-70",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
  ].join(" "),
  {
    variants: {
      variant: {
        primary:
          "border-brand-solid bg-brand-solid text-on-brand shadow-xs hover:border-brand-solid-hover hover:bg-brand-solid-hover active:translate-y-px",
        secondary:
          "border-border bg-surface-1 text-text hover:border-border-strong hover:bg-surface-2 active:bg-surface-3",
        outline:
          "border-border text-text-secondary hover:border-border-strong hover:text-text active:bg-surface-2",
        ghost:
          "border-transparent text-text-secondary hover:bg-surface-3 hover:text-text aria-expanded:bg-surface-3 aria-expanded:text-text active:bg-surface-3",
        subtle:
          "border-transparent bg-surface-2 text-text hover:bg-surface-3 active:bg-surface-3",
        danger:
          "border-transparent bg-danger-soft text-danger hover:bg-danger/15 active:translate-y-px",
        link: "border-transparent text-brand underline-offset-4 hover:underline",
      },
      size: {
        xs: "h-6 gap-1 rounded-sm px-2 text-[11px]",
        sm: "h-7 px-2.5 text-[12px]",
        md: "h-8 px-3 text-[13px]",
        lg: "h-9 px-3.5 text-[13px]",
        "icon-xs": "size-6 rounded-sm",
        "icon-sm": "size-7",
        icon: "size-8",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    loading?: boolean;
  };

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  type,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant ?? "primary"}
      data-size={size ?? "md"}
      className={cn(buttonVariants({ variant, size }), className)}
      aria-busy={loading || undefined}
      disabled={asChild ? undefined : loading || disabled}
      type={asChild ? undefined : (type ?? "button")}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && <Loader2Icon aria-hidden className="size-3.5 animate-spin" />}
          {children}
        </>
      )}
    </Comp>
  );
}

export { Button, buttonVariants };
