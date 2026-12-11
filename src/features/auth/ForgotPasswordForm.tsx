"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Loader2, MailCheck } from "lucide-react";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal memproses permintaan.");
      }

      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memproses permintaan.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="text-center space-y-4 py-4">
        <div className="w-14 h-14 rounded-full bg-surface flex items-center justify-center mx-auto">
          <MailCheck className="w-7 h-7 text-ink" />
        </div>
        <div>
          <h2 className="font-display font-bold text-[16px] text-ink">Cek Email Anda</h2>
          <p className="text-[13px] text-body mt-1.5 leading-relaxed">
            Jika email tersebut terdaftar, tautan untuk mengatur ulang password telah dikirim.
          </p>
        </div>
        <Link href="/auth/login" className="inline-block text-[13px] font-semibold text-ink hover:text-ink transition-colors">
          Kembali ke Login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-body text-[13px] font-semibold">Email</Label>
        <Input
          id="forgot-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="email@contoh.com"
          className="bg-white border-hairline text-ink placeholder:text-muted h-11 focus-visible:border-ink"
        />
      </div>

      {error && (
        <div className="text-red-600 text-xs bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>
      )}

      <Button type="submit" disabled={loading} className="w-full h-11 bg-skycta hover:bg-skyctahover text-ink font-semibold">
        {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Memproses...</> : "Kirim Tautan Reset"}
      </Button>

      <p className="text-center text-[13px] text-body">
        Sudah punya akun?{" "}
        <Link href="/auth/login" className="font-semibold text-ink underline underline-offset-2 transition-colors">
          Masuk
        </Link>
      </p>
    </form>
  );
}
