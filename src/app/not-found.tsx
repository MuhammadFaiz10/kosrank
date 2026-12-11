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

export default function RootNotFound() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md border border-hairline bg-white shadow-none">
        <CardHeader className="space-y-3">
          <div className="inline-flex h-11 w-11 items-center justify-center border border-hairline bg-surface text-ink">
            <SearchX className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-skytext">
              404 - Halaman Tidak Ditemukan
            </p>
            <CardTitle className="font-display text-xl font-semibold text-ink">
              Alamat yang Anda tuju tidak tersedia
            </CardTitle>
            <CardDescription className="text-sm text-body leading-relaxed">
              Tautan mungkin sudah berubah, dihapus, atau alamat URL keliru.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <p className="text-xs text-muted leading-relaxed">
            Anda dapat kembali ke beranda KosRank atau langsung menelusuri daftar kos di sekitar UBSI Margonda.
          </p>
        </CardContent>

        <CardFooter className="flex flex-wrap gap-3 bg-white border-t border-hairline">
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "default" }),
              "min-h-[44px] px-4 font-semibold"
            )}
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Ke Beranda
          </Link>
          <Link
            href="/explore"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "min-h-[44px] px-4 text-ink border-hairline"
            )}
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Jelajahi Kos
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
