/** Shown immediately while the awards index loads. */
export default function Loading() {
  return (
    <div className="shell py-10 sm:py-14" aria-busy="true">
      <div className="h-8 w-40 animate-pulse rounded-sm bg-surface-2 sm:w-48" />

      <div className="mt-8">
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            className="border-t border-border-subtle px-3 py-3 first:border-t-0"
          >
            <div className="h-4 w-48 animate-pulse rounded-sm bg-surface-2" />
            <div className="mt-2 h-3 w-full max-w-xl animate-pulse rounded-sm bg-surface-2" />
            <div className="mt-2 h-3 w-24 animate-pulse rounded-sm bg-surface-2" />
          </div>
        ))}
      </div>
    </div>
  );
}
