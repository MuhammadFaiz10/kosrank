import Link from "next/link";
import { Compass, Home, SearchX } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function PublicNotFound() {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-14 flex items-center justify-center">
      <Card className="w-full max-w-lg border border-hairline bg-white shadow-none">
        <CardHeader className="space-y-3">
          <div className="inline-flex h-11 w-11 items-center justify-center border border-hairline bg-surface text-ink">
            <SearchX className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-skytext">
              404 - Halaman Tidak Ditemukan
            </p>
            <CardTitle className="font-display text-xl font-semibold text-ink">
              Halaman yang Anda cari tidak ada
            </CardTitle>
            <CardDescription className="text-sm text-body leading-relaxed">
              Periksa kembali alamat tautan atau lanjutkan pencarian kos di sekitar kampus UBSI Margonda.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <p className="text-xs text-muted leading-relaxed">
            Jika Anda mencari properti kos tertentu, gunakan halaman jelajah untuk melihat daftar kos yang aktif.
          </p>
        </CardContent>

        <CardFooter className="flex flex-wrap gap-3 bg-white border-t border-hairline">
          <Link
            href="/explore"
            className={cn(
              buttonVariants({ variant: "default" }),
              "min-h-[44px] px-4 font-semibold"
            )}
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Jelajahi Kos
          </Link>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "min-h-[44px] px-4 text-ink border-hairline"
            )}
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Ke Beranda
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
