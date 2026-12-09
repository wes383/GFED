import * as React from "react";
import { cn } from "@/lib/utils";

interface Props {
  children: React.ReactNode;
  aside?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

/** Section divider: a micro label on the left, counts or actions on the right. */
export default function SectionHeading({ children, aside, action, className }: Props) {
  const trailing = aside || action;

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 border-b border-border-subtle pb-2.5",
        className,
      )}
    >
      <h2 className="eyebrow">{children}</h2>
      {trailing && (
        <div className="flex items-center gap-3 text-[11.5px] tabular-nums text-text-tertiary">
          {aside}
          {action}
        </div>
      )}
    </div>
  );
}
