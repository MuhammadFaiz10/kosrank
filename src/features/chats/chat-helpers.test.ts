import { describe, expect, it } from "vitest";
import {
  canAccessChatRoom,
  chatMessageSchema,
  filterChatRooms,
  formatChatTime,
  getChatInitials,
  getNotificationInboxHref,
  type ChatRoomItem,
} from "./chat-helpers";

const SAMPLE_ROOMS: ChatRoomItem[] = [
  {
    id: "room-1",
    userId: "user-1",
    sellerId: "seller-1",
    kosId: "kos-1",
    createdAt: "2026-12-10T08:00:00.000Z",
    updatedAt: "2026-12-11T04:00:00.000Z",
    kos: {
      id: "kos-1",
      name: "Kost Pondok Rindang Beji",
      slug: "kost-pondok-rindang-beji",
      price: 1200000,
      campus: "UBSI Margonda",
      address: "Beji, Depok",
    },
    user: { id: "user-1", name: "Ahmad Fauzi", email: "user@kosrank.com" },
    seller: { id: "seller-1", name: "Budi Santoso", email: "seller1@kosrank.com" },
    messages: [
      {
        id: "msg-1",
        roomId: "room-1",
        senderId: "user-1",
        text: "Apakah kamar lantai 2 masih kosong?",
        createdAt: "2026-12-11T04:00:00.000Z",
        sender: { id: "user-1", name: "Ahmad Fauzi", role: "USER" },
      },
    ],
  },
  {
    id: "room-2",
    userId: "user-2",
    sellerId: "seller-1",
    kosId: "kos-2",
    createdAt: "2026-12-09T08:00:00.000Z",
    updatedAt: "2026-12-10T10:00:00.000Z",
    kos: {
      id: "kos-2",
      name: "Kost Rumah Nimas Sawangan",
      slug: "kost-rumah-nimas-sawangan",
      price: 950000,
      campus: "UBSI Margonda",
      address: "Sawangan, Depok",
    },
    user: { id: "user-2", name: "Rina Lestari", email: "rina@example.com" },
    seller: { id: "seller-1", name: "Budi Santoso", email: "seller1@kosrank.com" },
    messages: [],
  },
];

describe("chatMessageSchema", () => {
  it("menolak pesan kosong atau hanya spasi", () => {
    expect(chatMessageSchema.safeParse({ text: "" }).success).toBe(false);
    expect(chatMessageSchema.safeParse({ text: "   \n\t  " }).success).toBe(false);
  });

  it("memangkas spasi dan menerima pesan valid", () => {
    const parsed = chatMessageSchema.safeParse({ text: "  Halo pak, mau tanya kamar  " });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.text).toBe("Halo pak, mau tanya kamar");
    }
  });

  it("menolak pesan melebihi 2000 karakter", () => {
    const parsed = chatMessageSchema.safeParse({ text: "a".repeat(2001) });
    expect(parsed.success).toBe(false);
  });
});

describe("canAccessChatRoom", () => {
  const room = { userId: "user-1", sellerId: "seller-1" };

  it("mengizinkan peserta room (user atau seller)", () => {
    expect(canAccessChatRoom(room, { id: "user-1", role: "USER" })).toBe(true);
    expect(canAccessChatRoom(room, { id: "seller-1", role: "ADMIN" })).toBe(true);
  });

  it("mengizinkan admin lain mengakses seluruh chat room", () => {
    expect(canAccessChatRoom(room, { id: "superadmin-1", role: "ADMIN" })).toBe(true);
  });

  it("menolak user non-peserta", () => {
    expect(canAccessChatRoom(room, { id: "user-lain", role: "USER" })).toBe(false);
    expect(canAccessChatRoom(room, { id: "", role: "USER" })).toBe(false);
  });
});

describe("getNotificationInboxHref", () => {
  it("mengarahkan ADMIN ke /admin/chats dan USER ke /dashboard", () => {
    expect(getNotificationInboxHref("ADMIN")).toBe("/admin/chats");
    expect(getNotificationInboxHref("USER")).toBe("/dashboard");
    expect(getNotificationInboxHref(undefined)).toBe("/dashboard");
  });
});

describe("filterChatRooms", () => {
  it("mengembalikan semua room jika query kosong", () => {
    expect(filterChatRooms(SAMPLE_ROOMS, "   ")).toHaveLength(2);
  });

  it("menyaring berdasarkan nama kos, pengirim, atau isi pesan terakhir", () => {
    expect(filterChatRooms(SAMPLE_ROOMS, "pondok")).toHaveLength(1);
    expect(filterChatRooms(SAMPLE_ROOMS, "rina")).toHaveLength(1);
    expect(filterChatRooms(SAMPLE_ROOMS, "lantai 2")).toHaveLength(1);
    expect(filterChatRooms(SAMPLE_ROOMS, "tidak-ada")).toHaveLength(0);
  });
});

describe("getChatInitials & formatChatTime", () => {
  it("menghasilkan inisial 2 huruf yang aman", () => {
    expect(getChatInitials("Ahmad Fauzi")).toBe("AF");
    expect(getChatInitials("Super")).toBe("SU");
    expect(getChatInitials("")).toBe("KR");
  });

  it("memformat waktu hari yang sama sebagai jam dan hari berbeda sebagai tanggal", () => {
    const now = new Date(2026, 11, 11, 15, 0, 0);
    const sameDay = new Date(2026, 11, 11, 9, 30, 0);
    const earlierDay = new Date(2026, 11, 9, 9, 30, 0);

    expect(formatChatTime(sameDay, now)).toMatch(/09[:.]30/);
    expect(formatChatTime(earlierDay, now)).toContain("9");
  });
});
