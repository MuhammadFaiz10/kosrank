import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const pageViewSchema = z.object({
  path: z.string().trim().min(1).max(300),
  sessionId: z.string().trim().min(1).max(100).optional(),
});

export async function POST(req: Request) {
  try {
    const parsed = pageViewSchema.safeParse(await req.json());
    if (!parsed.success) {
      return new NextResponse(null, { status: 400 });
    }

    await prisma.analyticsEvent.create({
      data: {
        type: "PAGE_VIEW",
        path: parsed.data.path,
        sessionId: parsed.data.sessionId ?? null,
      },
    });

    return new NextResponse(null, { status: 204 });
  } catch {
    return new NextResponse(null, { status: 204 });
  }
}
