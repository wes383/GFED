const KEY = "gfed:latest-only";
const EVENT = "gfed:preference";

export function readLatestOnly() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function writeLatestOnly(value: boolean) {
  try {
    window.localStorage.setItem(KEY, value ? "1" : "0");
  } catch {
    // Storage can be unavailable (private mode, blocked cookies); the toggle
    // still works for the current page.
  }
  window.dispatchEvent(new Event(EVENT));
}

const REGION_KEY = "gfed:watch-region";

export function readWatchRegion() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(REGION_KEY);
  } catch {
    return null;
  }
}

export function writeWatchRegion(region: string) {
  try {
    window.localStorage.setItem(REGION_KEY, region);
  } catch {
    // Storage can be unavailable (private mode, blocked cookies); the
    // selection still applies to the current page.
  }
}

/** Keeps every consumer of the preference in sync, across tabs as well. */
export function subscribeLatestOnly(onChange: () => void) {
  const listener = (event: Event) => {
    if (event instanceof StorageEvent && event.key && event.key !== KEY) return;
    onChange();
  };

  window.addEventListener("storage", listener);
  window.addEventListener(EVENT, listener);

  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(EVENT, listener);
  };
}
