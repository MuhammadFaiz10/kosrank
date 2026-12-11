import { auth } from "@/auth"
import { NextResponse } from "next/server"

export const proxy = auth((req) => {
  const { pathname } = req.nextUrl
  const role = (req.auth?.user as { role?: string } | undefined)?.role

  // Admin routes
  if (pathname.startsWith("/admin")) {
    if (!req.auth || role !== "ADMIN") {
      return NextResponse.redirect(new URL("/auth/login?from=admin", req.url))
    }
  }

  // Panel seller sudah dilebur ke /admin — arahkan pengunjung lama
  if (pathname.startsWith("/seller")) {
    return NextResponse.redirect(new URL("/admin", req.url))
  }

  // User/Customer dashboard
  if (pathname.startsWith("/dashboard")) {
    if (!req.auth) {
      return NextResponse.redirect(new URL("/auth/login", req.url))
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/admin/:path*", "/seller/:path*", "/dashboard/:path*"],
}
