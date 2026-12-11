import { Skeleton } from "@/components/ui/skeleton";

export default function RootLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat halaman KosRank"
      className="min-h-screen bg-white text-ink flex flex-col"
    >
      <div className="border-b border-hairline bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 h-16 flex items-center justify-between gap-4">
          <Skeleton className="h-7 w-28" />
          <div className="hidden md:flex items-center gap-4">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-20" />
          </div>
          <Skeleton className="h-9 w-24" />
        </div>
      </div>

      <div className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-14 py-10 lg:py-14 space-y-6">
        <p className="text-sm font-medium text-body">Memuat halaman KosRank...</p>
        <div className="space-y-3">
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    </div>
  );
}
