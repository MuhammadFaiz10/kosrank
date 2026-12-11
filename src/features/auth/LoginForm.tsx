"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError("Email atau password salah.");
    } else {
      // Fetch session to get role then redirect accordingly
      const sessionRes = await fetch("/api/auth/session");
      const session = await sessionRes.json();
      const role = session?.user?.role;

      if (role === "ADMIN") router.push("/admin");
      else router.push("/");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-body text-[13px] font-semibold">Email</Label>
        <Input
          id="login-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="email@contoh.com"
          className="bg-white border-hairline text-ink placeholder:text-muted h-11 focus-visible:border-ink"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-body text-[13px] font-semibold">Password</Label>
        <div className="relative">
          <Input
            id="login-password"
            type={showPass ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            className="bg-white border-hairline text-ink placeholder:text-muted h-11 pr-10 focus-visible:border-ink"
          />
          <button type="button" onClick={() => setShowPass(!showPass)} aria-label={showPass ? "Sembunyikan password" : "Tampilkan password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-body hover:text-ink cursor-pointer">
            {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {error && (
        <div className="text-red-600 text-xs bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>
      )}

      <Button type="submit" disabled={loading} className="w-full h-11 bg-skycta hover:bg-skyctahover text-ink font-semibold">
        {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Memuat...</> : "Masuk"}
      </Button>

      <div className="flex items-center justify-between text-[13px]">
        <span className="text-body">
          Belum punya akun?{" "}
          <Link href="/auth/register" className="font-semibold text-ink underline underline-offset-2 transition-colors">
            Daftar
          </Link>
        </span>
        <Link href="/auth/forgot-password" className="text-body hover:text-ink transition-colors">
          Lupa password?
        </Link>
      </div>
    </form>
  );
}
