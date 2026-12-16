import Link from "next/link";
import { LoginForm } from "@/features/auth/LoginForm";
import { Suspense } from "react";

export default function LoginPage() {
  return (
    <div className="min-h-screen poster-crimson flex items-center justify-center p-4">
      <div className="w-full max-w-md py-10">
        <div className="text-center mb-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-skycta mb-2">
            Kelompok Apollo 19.7E.01 · UBSI Margonda
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-display font-black text-4xl tracking-[-0.03em] text-cream"
            aria-label="PiLKos - Beranda"
          >
            <span>PiLKos</span>
          </Link>
          <p className="text-cream/85 text-sm mt-2">
            Website Pemilihan Kos Terbaik untuk Mahasiswa UBSI Margonda Kampus A
          </p>
        </div>

        <div className="bg-paper poster-frame p-8">
          <h1 className="font-display text-2xl font-black tracking-[-0.02em] text-ink mb-1">
            Selamat Datang
          </h1>
          <p className="text-body text-sm mb-6">
            Masuk untuk mengelola profil akun atau panel admin.
          </p>
          <Suspense fallback={<div className="text-body text-sm text-center">Memuat...</div>}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
