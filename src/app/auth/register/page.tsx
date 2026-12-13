import Link from "next/link";
import { RegisterForm } from "@/features/auth/RegisterForm";
import { Suspense } from "react";

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md py-10">
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center gap-2 font-display font-bold text-2xl tracking-tight text-white" aria-label="PilKos - Beranda">
            <div className="flex items-center justify-center"><svg
              className="w-5 h-5 text-white"
              viewBox="0 0 20 20"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect x="2" y="9" width="3.5" height="9" />
              <rect x="7.5" y="5.5" width="3.5" height="12.5" />
              <rect x="13" y="2" width="3.5" height="16" />
            </svg></div>
            <span className="uppercase">PilKos</span>
          </Link>
          <p className="text-white/80 text-sm mt-2">Daftar akun pencari kos</p>
        </div>

        <div className="bg-white border border-hairline p-8 ">
          <h1 className="font-display text-xl font-bold tracking-[-0.02em] text-ink mb-1">Buat Akun Baru</h1>
          <p className="text-body text-sm mb-6">Daftar untuk menyimpan preferensi akun dan mengakses fitur rekomendasi kos.</p>
          <Suspense fallback={<div className="text-body text-sm text-center">Memuat...</div>}>
            <RegisterForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
