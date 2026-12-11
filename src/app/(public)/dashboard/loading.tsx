import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat dashboard pengguna"
      className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-10 lg:py-14 space-y-6"
    >
      <div className="space-y-2">
        <p className="text-sm font-medium text-body">Memuat riwayat pengajuan sewa Anda...</p>
        <Skeleton className="h-8 w-48" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>

      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="border border-hairline bg-white p-4 flex items-center gap-4">
            <Skeleton className="h-16 w-20 shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
            </div>
            <Skeleton className="h-7 w-28" />
          </div>
        ))}
      </div>
    </div>
  );
}
