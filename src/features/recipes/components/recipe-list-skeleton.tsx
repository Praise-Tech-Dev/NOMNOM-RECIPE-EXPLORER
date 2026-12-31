type RecipeListSkeletonProps = {
  variant: "grid" | "compact";
};

function SkeletonCard({ variant }: RecipeListSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse overflow-hidden rounded-xl border border-stone-200 bg-white ${
        variant === "compact" ? "flex flex-row" : "flex flex-col"
      }`}
    >
      <div
        className={`relative ${
          variant === "grid"
            ? "aspect-4/3 w-full"
            : "aspect-square w-28 shrink-0 sm:w-36 md:w-40"
        } bg-stone-200`}
      >
        <div className="absolute left-3 top-3 size-9 rounded-full bg-white/70" />
        <div className="absolute right-3 top-3 h-5 w-14 rounded-sm bg-white/70" />
      </div>
      <div className="min-w-0 space-y-3 p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="h-5 w-20 rounded-full bg-orange-100" />
          <div className="h-3 w-16 rounded-full bg-stone-200" />
        </div>
        <div className="space-y-2">
          <div className="h-5 w-4/5 rounded bg-stone-200" />
          <div className="h-5 w-2/3 rounded bg-stone-200" />
        </div>
        <div className="h-3 w-2/3 rounded-full bg-stone-100" />
        <div className="h-3 w-28 rounded-full bg-amber-100" />
      </div>
    </div>
  );
}

export function RecipeListSkeleton({ variant }: RecipeListSkeletonProps) {
  return (
    <section
      role="status"
      aria-label="Loading recipes"
      className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8"
    >
      <span className="sr-only">Loading recipes</span>

      <div className="space-y-3">
        <div className="h-3 w-24 animate-pulse rounded-full bg-[#e4381b]/20" />
        <div className="h-8 w-56 max-w-full animate-pulse rounded bg-stone-200" />
      </div>

      <div
        aria-hidden="true"
        className="flex animate-pulse flex-col gap-3 border-y border-stone-200 py-5"
      >
        <div className="h-11 w-full rounded-xl bg-stone-100" />
        <div className="flex flex-wrap gap-2">
          <div className="h-10 w-28 rounded-full bg-stone-100" />
          <div className="h-10 w-32 rounded-full bg-stone-100" />
          <div className="h-10 w-28 rounded-full bg-stone-100" />
          <div className="h-10 w-24 rounded-full bg-stone-100" />
        </div>
      </div>

      <div
        aria-hidden="true"
        className={
          variant === "grid"
            ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            : "grid grid-cols-1 gap-4"
        }
      >
        {Array.from({ length: 6 }, (_, index) => (
          <SkeletonCard key={index} variant={variant} />
        ))}
      </div>

      <div
        aria-hidden="true"
        className="flex animate-pulse flex-wrap items-center justify-between gap-3"
      >
        <div className="h-4 w-40 rounded-full bg-stone-100" />
        <div className="h-10 w-48 rounded-full bg-stone-100" />
      </div>
    </section>
  );
}
