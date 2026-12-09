import * as React from "react";
import { cn } from "@/lib/utils";

function Kbd({ className, children, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-xs border border-border-subtle bg-surface-2 px-1 font-sans text-[10px] font-medium leading-none tabular-nums text-text-tertiary",
        className,
      )}
      {...props}
    >
      {children}
    </kbd>
  );
}

export { Kbd };
