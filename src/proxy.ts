import { getToken } from "next-auth/jwt"
import { NextRequest, NextResponse } from "next/server"

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const secureCookie = req.nextUrl.protocol === "https:"
  const cookieName = secureCookie
    ? "__Secure-authjs.session-token"
    : "authjs.session-token"

  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
    salt: cookieName,
    cookieName,
    secureCookie,
  })
  const role = (token as { role?: string } | null)?.role

  // Admin routes
  if (pathname.startsWith("/admin")) {
    if (!token || role !== "ADMIN") {
      return NextResponse.redirect(new URL("/auth/login?from=admin", req.url))
    }
  }

  // Panel seller sudah dilebur ke /admin — arahkan pengunjung lama
  if (pathname.startsWith("/seller")) {
    return NextResponse.redirect(new URL("/admin", req.url))
  }

  // Modul SPK varian dengan auth (semua role yang sudah login)
  if (pathname.startsWith("/app")) {
    if (!token) {
      return NextResponse.redirect(new URL("/auth/login?from=app", req.url))
    }
  }

  // Rute dashboard lama dialihkan ke profil pengguna (fitur booking/chat internal sudah dihapus)
  if (pathname.startsWith("/dashboard")) {
    if (!token) {
      return NextResponse.redirect(new URL("/rekomendasi", req.url))
    }
    return NextResponse.redirect(new URL("/profile", req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*", "/seller/:path*", "/dashboard/:path*", "/app/:path*"],
}
