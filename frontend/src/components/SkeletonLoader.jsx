export function ProductCardSkeleton() {
  return (
    <div className="card-surface overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-cream-200" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-24 rounded-full bg-cream-200" />
        <div className="h-5 w-3/4 rounded bg-cream-200" />
        <div className="h-4 w-full rounded bg-cream-200" />
        <div className="grid grid-cols-2 gap-2 pt-3">
          <div className="h-9 rounded-full bg-cream-200" />
          <div className="h-9 rounded-full bg-cream-200" />
        </div>
      </div>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex min-h-[45vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-forest-200 border-t-forest-800" />
        <p className="text-xs font-semibold uppercase tracking-widest text-wood-600">
          Loading ARUVAPETTI...
        </p>
      </div>
    </div>
  );
}
