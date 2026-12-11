import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { canAccessChatRoom, chatMessageSchema } from "@/features/chats/chat-helpers";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: "Silakan masuk terlebih dahulu." },
        { status: 401 }
      );
    }

    const { roomId } = await params;
    const role = (session.user as { role?: string }).role;

    const room = await prisma.chatRoom.findUnique({
      where: { id: roomId },
      select: { id: true, userId: true, sellerId: true },
    });

    if (!room) {
      return NextResponse.json(
        { error: "Ruang obrolan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!canAccessChatRoom(room, { id: session.user.id, role })) {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses ke obrolan ini." },
        { status: 403 }
      );
    }

    const messages = await prisma.chatMessage.findMany({
      where: { roomId },
      orderBy: { createdAt: "asc" },
      include: {
        sender: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    return NextResponse.json(messages);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Terjadi kesalahan." },
      { status: 500 }
    );
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: "Silakan masuk terlebih dahulu." },
        { status: 401 }
      );
    }

    const { roomId } = await params;
    const role = (session.user as { role?: string }).role;
    const parsed = chatMessageSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }
    const { text } = parsed.data;

    const room = await prisma.chatRoom.findUnique({
      where: { id: roomId },
      select: { id: true, userId: true, sellerId: true },
    });

    if (!room) {
      return NextResponse.json(
        { error: "Ruang obrolan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (!canAccessChatRoom(room, { id: session.user.id, role })) {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses ke obrolan ini." },
        { status: 403 }
      );
    }

    const message = await prisma.chatMessage.create({
      data: {
        roomId,
        senderId: session.user.id,
        text,
      },
      include: {
        sender: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    await prisma.chatRoom.update({
      where: { id: roomId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Terjadi kesalahan." },
      { status: 500 }
    );
  }
}
