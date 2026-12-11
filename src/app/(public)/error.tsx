"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Compass, RefreshCw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function PublicError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-14 flex items-center justify-center">
      <Card
        role="alert"
        className="w-full max-w-lg border border-hairline bg-white shadow-none"
      >
        <CardHeader className="space-y-3">
          <div className="inline-flex h-11 w-11 items-center justify-center border border-destructive/30 bg-destructive/10 text-destructive">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <CardTitle className="font-display text-xl font-semibold text-ink">
              Gagal Memuat Halaman
            </CardTitle>
            <CardDescription className="text-sm text-body leading-relaxed">
              Data kos atau layanan sedang mengalami gangguan sementara. Klik tombol di bawah untuk memuat ulang halaman ini.
            </CardDescription>
          </div>
        </CardHeader>

        {error.digest ? (
          <CardContent>
            <p className="border border-hairline bg-surface px-3 py-2 text-xs text-muted font-mono">
              Kode referensi: {error.digest}
            </p>
          </CardContent>
        ) : null}

        <CardFooter className="flex flex-wrap gap-3 bg-white border-t border-hairline">
          <Button
            type="button"
            onClick={() => reset()}
            className="min-h-[44px] px-4 font-semibold"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Muat Ulang
          </Button>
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
