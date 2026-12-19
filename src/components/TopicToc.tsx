"use client";

import { ChevronDownIcon } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { cn } from "@/lib/utils";

/** Shortest the custom scrollbar may get, so a long contents stays draggable. */
const MIN_BAR = 24;

/** How far inside the visible list an entry is brought when it would sit at an edge. */
const EDGE = 48;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export interface TopicTocItem {
  id: string;
  label: string;
  level: 2 | 3;
}

export default function TopicToc({
  items,
  label,
  collapseLabel,
  expandLabel,
}: {
  items: TopicTocItem[];
  label: string;
  collapseLabel: string;
  expandLabel: string;
}) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");
  const [open, setOpen] = useState(true);
  const [bar, setBar] = useState<{
    height: number;
    offset: number;
    atStart: boolean;
    atEnd: boolean;
  } | null>(null);
  const listId = useId();
  const scrollRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ from: number; scrollTop: number } | null>(null);

  const measure = useCallback(() => {
    const element = scrollRef.current;
    if (!element) return;

    const { clientHeight, scrollHeight, scrollTop } = element;
    if (scrollHeight <= clientHeight) {
      setBar(null);
      return;
    }

    const height = Math.max(
      MIN_BAR,
      (clientHeight / scrollHeight) * clientHeight,
    );
    const travel = clientHeight - height;
    const furthest = scrollHeight - clientHeight;

    setBar({
      height,
      offset: (scrollTop / furthest) * travel,
      atStart: scrollTop <= 1,
      atEnd: scrollTop >= furthest - 1,
    });
  }, []);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    measure();
    element.addEventListener("scroll", measure, { passive: true });

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const child of Array.from(element.children)) observer.observe(child);

    return () => {
      element.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [measure, open]);

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null);
    if (!headings.length) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = 96;
      let current = headings[0].id;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= offset) {
          current = heading.id;
        } else {
          break;
        }
      }
      setActiveId(current);
    };
    const requestUpdate = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  const reveal = useCallback((id: string) => {
    const element = scrollRef.current;
    if (!element) return;
    if (element.scrollHeight <= element.clientHeight) return;

    const link = Array.from(
      element.querySelectorAll<HTMLAnchorElement>("a[href]"),
    ).find((anchor) => anchor.getAttribute("href") === `#${id}`);
    if (!link) return;

    const box = element.getBoundingClientRect();
    const rect = link.getBoundingClientRect();
    let by = 0;
    if (rect.top < box.top + EDGE) {
      by = rect.top - (box.top + EDGE);
    } else if (rect.bottom > box.bottom - EDGE) {
      by = rect.bottom - (box.bottom - EDGE);
    }
    if (by === 0) return;

    element.scrollTo({
      top: element.scrollTop + by,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, []);

  useEffect(() => {
    if (!open || !activeId) return;
    reveal(activeId);
  }, [activeId, open, reveal]);

  function startDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const element = scrollRef.current;
    if (!element) return;

    drag.current = { from: event.clientY, scrollTop: element.scrollTop };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const element = scrollRef.current;
    const origin = drag.current;
    if (!element || !origin) return;

    element.scrollTop =
      origin.scrollTop +
      (event.clientY - origin.from) *
        (element.scrollHeight / element.clientHeight);
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  return (
    <div className="group/toc relative -mx-2">
      <div
        ref={scrollRef}
        className="max-h-[calc(100dvh-13.5rem)] overflow-y-auto overscroll-contain px-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <nav aria-label={label} className="text-[12px] leading-snug">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-label={open ? collapseLabel : expandLabel}
            title={open ? collapseLabel : expandLabel}
            onClick={() => setOpen((value) => !value)}
            className="group -mx-2 inline-flex w-fit items-center gap-1 rounded-md px-2 py-1.5 text-left outline-none transition-colors duration-150 hover:bg-surface-3 hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring"
          >
            <span className="text-[11px] leading-4 font-medium text-text-tertiary transition-colors duration-150 group-hover:text-text">
              {label}
            </span>
            <ChevronDownIcon
              aria-hidden
              className={cn(
                "size-3.5 shrink-0 text-text-quaternary transition-transform duration-150 group-hover:text-text",
                !open && "-rotate-90",
              )}
            />
          </button>
          {open && (
            <ol id={listId} className="mt-3 space-y-0.5">
              {items.map((item) => {
                const active = item.id === activeId;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      aria-current={active ? "location" : undefined}
                      className={cn(
                        "group/item flex w-full outline-none",
                        item.level === 3 && "pl-4",
                      )}
                    >
                      <span
                        className={cn(
                          "-ml-2 w-[calc(100%_+_0.5rem)] shrink-0 rounded-md px-2 py-1.5 transition-colors duration-150 group-hover/item:bg-surface-3 group-hover/item:text-text group-focus-visible/item:ring-2 group-focus-visible/item:ring-brand-ring",
                          active
                            ? "font-medium text-text"
                            : item.level === 2
                              ? "text-text-secondary"
                              : "text-text-tertiary",
                        )}
                      >
                        {item.label}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          )}
        </nav>
      </div>

      {bar && !bar.atStart ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-10 [background-image:linear-gradient(to_bottom,var(--bg),transparent)]"
        />
      ) : null}

      {bar && !bar.atEnd ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 [background-image:linear-gradient(to_top,var(--bg),transparent)]"
        />
      ) : null}

      {bar ? (
        <div
          aria-hidden
          onPointerDown={startDrag}
          onPointerMove={onDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          style={{
            height: bar.height,
            transform: `translateY(${bar.offset}px)`,
          }}
          className="absolute top-0 -right-2 w-1 touch-none rounded-full bg-text-tertiary/25 opacity-0 transition-opacity duration-150 group-hover/toc:opacity-100"
        />
      ) : null}
    </div>
  );
}