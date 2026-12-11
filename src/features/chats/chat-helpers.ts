import { z } from "zod";

export const chatMessageSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Pesan tidak boleh kosong.")
    .max(2000, "Pesan maksimal 2000 karakter."),
});

export type ChatInboxMode = "admin" | "user";

export interface ChatParticipantSummary {
  id: string;
  name: string;
  email?: string;
  role?: string;
}

export interface ChatMessageItem {
  id: string;
  roomId: string;
  senderId: string;
  text: string;
  createdAt: string;
  sender: {
    id: string;
    name: string;
    role?: string;
  };
}

export interface ChatRoomItem {
  id: string;
  userId: string;
  sellerId: string;
  kosId: string;
  createdAt: string;
  updatedAt: string;
  kos: {
    id: string;
    name: string;
    slug: string;
    price: number;
    campus?: string;
    address?: string;
  };
  user: ChatParticipantSummary;
  seller: ChatParticipantSummary;
  messages: ChatMessageItem[];
  _count?: {
    messages: number;
  };
}

/**
 * Menentukan apakah pengguna berhak membaca/membalas ruang obrolan.
 * Admin diizinkan mengelola seluruh ruang obrolan karena panel seller dilebur ke /admin.
 */
export function canAccessChatRoom(
  room: { userId: string; sellerId: string },
  actor: { id: string; role?: string | null }
): boolean {
  if (!actor.id) return false;
  if (actor.role === "ADMIN") return true;
  return room.userId === actor.id || room.sellerId === actor.id;
}

/**
 * Mengarahkan NotificationBell ke kotak masuk pesan sesuai peran pengguna.
 */
export function getNotificationInboxHref(role?: string | null): string {
  return role === "ADMIN" ? "/admin/chats" : "/dashboard";
}

/**
 * Mengambil inisial maksimal 2 huruf untuk avatar fallback.
 */
export function getChatInitials(name?: string | null): string {
  const cleaned = (name ?? "").trim();
  if (!cleaned) return "KR";
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

/**
 * Memformat waktu pesan secara ringkas dalam Bahasa Indonesia.
 */
export function formatChatTime(
  value: string | Date,
  now: Date = new Date()
): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "-";

  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (sameDay) {
    return date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  });
}

/**
 * Menyaring daftar ruang obrolan berdasarkan nama kos, nama lawan bicara, email, atau isi pesan terakhir.
 */
export function filterChatRooms(
  rooms: ChatRoomItem[],
  query: string
): ChatRoomItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return rooms;

  return rooms.filter((room) => {
    const lastText = room.messages[0]?.text ?? "";
    const fields = [
      room.kos.name,
      room.kos.campus ?? "",
      room.kos.address ?? "",
      room.user.name,
      room.user.email ?? "",
      room.seller.name,
      room.seller.email ?? "",
      lastText,
    ];
    return fields.some((field) => field.toLowerCase().includes(q));
  });
}
