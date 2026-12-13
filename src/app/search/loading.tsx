/** Shown the moment the search route is entered, while results load. */
export default function Loading() {
  return (
    <div className="shell py-10 sm:py-12" aria-busy="true">
      <header className="pb-5">
        <div className="h-7 w-52 animate-pulse rounded-sm bg-surface-2 sm:w-64" />
      </header>

      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 12 }, (_, index) => (
          <div key={index}>
            <div className="aspect-[2/3] animate-pulse rounded-md bg-surface-2" />
            <div className="mt-2 h-3.5 w-4/5 animate-pulse rounded-sm bg-surface-2" />
            <div className="mt-1.5 h-3 w-1/3 animate-pulse rounded-sm bg-surface-2" />
          </div>
        ))}
      </div>
    </div>
  );
}
