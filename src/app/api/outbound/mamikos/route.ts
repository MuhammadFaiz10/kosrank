import { prisma } from "@/lib/prisma";
import { isValidExternalBookingUrl } from "@/lib/mamikos";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const kosId = req.nextUrl.searchParams.get("kosId");
  if (!kosId) {
    return NextResponse.redirect(new URL("/explore", req.url));
  }

  const kos = await prisma.kos.findUnique({
    where: { id: kosId },
    select: { id: true, slug: true, booking_url: true },
  });

  if (!kos) {
    return NextResponse.redirect(new URL("/explore", req.url));
  }

  const target = kos.booking_url?.trim();
  if (!isValidExternalBookingUrl(target)) {
    return NextResponse.redirect(new URL(`/kos/${kos.slug}`, req.url));
  }

  try {
    await prisma.analyticsEvent.create({
      data: {
        type: "MAMIKOS_CLICK",
        kosId: kos.id,
        path: `/kos/${kos.slug}`,
      },
    });
  } catch {
    // Tracking tidak boleh menghalangi pengguna menuju Mamikos.
  }

  return NextResponse.redirect(target, {
    status: 302,
    headers: { "Cache-Control": "no-store" },
  });
}
