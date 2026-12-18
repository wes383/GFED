"use client";

import { CheckIcon, Share2Icon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Props {
  label: string;
  copiedLabel: string;
}

const RESET_MS = 2000;

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  const ok = document.execCommand("copy");
  field.remove();
  if (!ok) throw new Error("Copy failed");
}

/**
 * Uses the native share sheet where available (touch devices) and falls back
 * to copying the page URL.
 */
export default function ShareButton({ label, copiedLabel }: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const share = async () => {
    const url = window.location.href;

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch (error) {
        // Dismissing the share sheet is not a failure worth falling back from.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    try {
      await copyText(url);
      setCopied(true);
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), RESET_MS);
    } catch {
      // Clipboard access can be denied; leave the button as-is.
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex min-h-10 items-center gap-1 rounded-sm px-1 -mx-1 py-2 text-[11.5px] text-text-tertiary transition-colors duration-150 outline-none hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-2 active:text-text sm:min-h-0 sm:py-1"
    >
      {copied ? copiedLabel : label}
      {copied ? (
        <CheckIcon aria-hidden className="size-3 text-brand" />
      ) : (
        <Share2Icon aria-hidden className="size-3 opacity-70" />
      )}
    </button>
  );
}
