"use client";

import {
  createContext,
  useContext,
  useTransition,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

interface PendingNavValue {
  pending: boolean;
  run: (action: () => void) => void;
}

const PendingNavContext = createContext<PendingNavValue | null>(null);

/**
 * Shares one navigation transition between the controls that start it and the
 * content that dims while it is in flight.
 */
export function PendingNavProvider({ children }: { children: ReactNode }) {
  const [pending, startTransition] = useTransition();

  return (
    <PendingNavContext.Provider value={{ pending, run: startTransition }}>
      {children}
    </PendingNavContext.Provider>
  );
}

export function usePendingNav(): PendingNavValue {
  const context = useContext(PendingNavContext);
  // Controls can render outside a provider; a local transition keeps the
  // optimistic updates legal either way.
  const [pending, startTransition] = useTransition();

  return context ?? { pending, run: startTransition };
}

/** Dims server-rendered content while the surrounding navigation is in flight. */
export function PendingDim({ children }: { children: ReactNode }) {
  const { pending } = usePendingNav();

  return (
    <div
      aria-busy={pending || undefined}
      className={cn(
        "transition-opacity duration-200 ease-soft",
        pending && "opacity-50",
      )}
    >
      {children}
    </div>
  );
}
