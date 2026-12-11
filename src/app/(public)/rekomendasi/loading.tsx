import { Skeleton } from "@/components/ui/skeleton";

export default function RekomendasiLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat kalkulator rekomendasi SAW"
      className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-8 lg:py-12 space-y-6"
    >
      <div className="space-y-2">
        <p className="text-sm font-medium text-body">Memuat data kriteria dan pemeringkatan SAW...</p>
        <Skeleton className="h-8 w-80 max-w-full" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 border border-hairline bg-white p-5 space-y-4">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
        <div className="lg:col-span-7 space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="border border-hairline bg-white p-4 flex gap-4">
              <Skeleton className="h-24 w-28 shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
