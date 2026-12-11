import { Skeleton } from "@/components/ui/skeleton";

export default function ExploreLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat daftar kos"
      className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-8 lg:py-12 space-y-6"
    >
      <div className="space-y-2">
        <p className="text-sm font-medium text-body">Memuat katalog dan filter kos...</p>
        <Skeleton className="h-8 w-64 max-w-full" />
      </div>

      <div className="flex flex-wrap gap-3 border border-hairline bg-surface p-4">
        <Skeleton className="h-10 w-44" />
        <Skeleton className="h-10 w-36" />
        <Skeleton className="h-10 w-36" />
        <Skeleton className="h-10 w-28" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="border border-hairline bg-white p-4 space-y-3">
            <Skeleton className="h-44 w-full" />
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-5 w-16" />
            </div>
            <Skeleton className="h-4 w-3/4" />
            <div className="flex items-center justify-between pt-2 border-t border-hairline">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
