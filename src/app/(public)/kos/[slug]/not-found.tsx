import Link from "next/link";
import { ArrowLeft, Compass, MapPinOff } from "lucide-react";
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

export default function KosNotFound() {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-14 flex items-center justify-center">
      <Card className="w-full max-w-lg border border-hairline bg-white shadow-none">
        <CardHeader className="space-y-3">
          <div className="inline-flex h-11 w-11 items-center justify-center border border-hairline bg-surface text-ink">
            <MapPinOff className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-skytext">
              404 - Properti Tidak Ditemukan
            </p>
            <CardTitle className="font-display text-xl font-semibold text-ink">
              Data kos ini tidak tersedia
            </CardTitle>
            <CardDescription className="text-sm text-body leading-relaxed">
              Kos yang Anda buka mungkin sudah tidak aktif, dihapus dari katalog, atau tautannya tidak sesuai.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <p className="text-xs text-muted leading-relaxed">
            Telusuri pilihan kos lain yang tersedia di sekitar kampus UBSI Margonda melalui halaman jelajah.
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
            Lihat Semua Kos
          </Link>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "min-h-[44px] px-4 text-ink border-hairline"
            )}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Beranda
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
