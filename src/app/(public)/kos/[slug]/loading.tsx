import { Skeleton } from "@/components/ui/skeleton";

export default function KosDetailLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat detail properti kos"
      className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-8 lg:py-12 space-y-6"
    >
      <p className="text-sm font-medium text-body">Memuat detail properti kos...</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Skeleton className="h-72 sm:h-96 w-full" />
          <div className="space-y-3">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
          <div className="space-y-2 pt-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </div>

        <div className="border border-hairline bg-white p-5 space-y-4 h-fit">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
    </div>
  );
}
