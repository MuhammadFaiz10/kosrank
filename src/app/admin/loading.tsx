import { Skeleton } from "@/components/ui/skeleton";

export default function AdminLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat halaman admin KosRank"
      className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6"
    >
      <div className="space-y-2">
        <p className="text-sm font-medium text-body">Memuat data panel admin...</p>
        <Skeleton className="h-8 w-64 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>

      <div className="border border-hairline bg-white p-5 space-y-3">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-hairline">
          <Skeleton className="h-9 w-64 max-w-full" />
          <Skeleton className="h-9 w-32" />
        </div>
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center justify-between gap-4 py-2">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-5 w-1/4" />
            <Skeleton className="h-5 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
