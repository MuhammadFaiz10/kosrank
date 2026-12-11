import Link from "next/link";
import { Building2, LayoutDashboard, SearchX } from "lucide-react";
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

export default function AdminNotFound() {
  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto flex items-center justify-center min-h-[60vh]">
      <Card className="w-full max-w-lg border border-hairline bg-white shadow-none">
        <CardHeader className="space-y-3">
          <div className="inline-flex h-11 w-11 items-center justify-center border border-hairline bg-surface text-ink">
            <SearchX className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-skytext">
              404 - Halaman Admin Tidak Ditemukan
            </p>
            <CardTitle className="font-display text-xl font-semibold text-ink">
              Menu atau data admin tidak tersedia
            </CardTitle>
            <CardDescription className="text-sm text-body leading-relaxed">
              Rute admin yang Anda tuju tidak ditemukan atau data yang diminta sudah dihapus.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <p className="text-xs text-muted leading-relaxed">
            Gunakan menu navigasi di samping atau kembali ke halaman utama panel admin untuk melanjutkan pengelolaan.
          </p>
        </CardContent>

        <CardFooter className="flex flex-wrap gap-3 bg-white border-t border-hairline">
          <Link
            href="/admin"
            className={cn(
              buttonVariants({ variant: "default" }),
              "min-h-[44px] px-4 font-semibold"
            )}
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            Dashboard Admin
          </Link>
          <Link
            href="/admin/kos"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "min-h-[44px] px-4 text-ink border-hairline"
            )}
          >
            <Building2 className="h-4 w-4" aria-hidden="true" />
            Kelola Data Kos
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
