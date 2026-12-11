import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  CalendarDays,
  Clock,
  CheckCircle2,
  FileText,
  MessageSquare,
} from "lucide-react";
import { ChatInbox } from "@/components/chat/ChatInbox";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Menunggu Persetujuan",
  APPROVED: "Disetujui",
  REJECTED: "Ditolak",
};

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-surface text-body border-hairline",
  APPROVED: "bg-skycta text-ink border-skycta",
  REJECTED: "bg-red-50 text-red-700 border-red-200",
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/login");

  const [bookings, chatRoomCount] = await Promise.all([
    prisma.booking.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      include: {
        kos: {
          select: {
            name: true,
            slug: true,
            price: true,
            campus: true,
            images: { take: 1 },
          },
        },
      },
    }),
    prisma.chatRoom.count({
      where: {
        OR: [{ userId: session.user.id }, { sellerId: session.user.id }],
      },
    }),
  ]);

  const pendingCount = bookings.filter((b) => b.status === "PENDING").length;
  const approvedCount = bookings.filter((b) => b.status === "APPROVED").length;

  const stats = [
    { label: "Total Pengajuan", value: bookings.length, icon: FileText },
    { label: "Menunggu Persetujuan", value: pendingCount, icon: Clock },
    { label: "Disetujui", value: approvedCount, icon: CheckCircle2 },
    { label: "Percakapan Aktif", value: chatRoomCount, icon: MessageSquare },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-14 py-10 lg:py-14 text-left text-ink">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[26px] md:text-[30px] leading-[1.2] font-medium tracking-[-0.02em]">
            Dashboard Saya
          </h1>
          <p className="text-[12px] text-body mt-1">
            Pantau pesan obrolan dengan pemilik kos dan pengajuan sewa Anda di satu tempat.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="#chat-inbox"
            className="inline-flex items-center justify-center min-h-11 px-3.5 border border-hairline bg-white hover:bg-surface text-xs font-semibold text-ink transition-colors"
          >
            Kotak Masuk
          </a>
          <a
            href="#riwayat-sewa"
            className="inline-flex items-center justify-center min-h-11 px-3.5 border border-hairline bg-white hover:bg-surface text-xs font-semibold text-ink transition-colors"
          >
            Riwayat Sewa
          </a>
        </div>
      </div>

      {/* Ringkasan Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-white border border-hairline p-4 flex items-center gap-3">
            <div className="w-9 h-9 bg-surface flex items-center justify-center flex-shrink-0">
              <Icon className="w-4.5 h-4.5 text-ink" aria-hidden="true" />
            </div>
            <div>
              <div className="font-display text-[20px] font-bold leading-none">{value}</div>
              <div className="text-[11px] text-body mt-1">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Kotak Masuk Pesan */}
      <section id="chat-inbox" className="mt-8" aria-label="Kotak masuk pesan">
        <ChatInbox
          mode="user"
          currentUserId={session.user.id}
          currentUserName={session.user.name ?? "Pengguna"}
        />
      </section>

      {/* Daftar Pengajuan Sewa */}
      <section id="riwayat-sewa" className="mt-10">
        <h2 className="font-display text-[16px] font-bold mb-3">Riwayat Pengajuan Sewa</h2>

        {bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-surface border border-hairline text-body">
            <CalendarDays className="w-12 h-12 mb-3 opacity-30" aria-hidden="true" />
            <p className="font-display font-semibold text-[14px] text-ink">Belum ada pengajuan sewa</p>
            <p className="text-xs mt-0.5 text-center px-4">
              Jelajahi kos paling cocok di sekitar kampus dan ajukan sewa pertama Anda.
            </p>
            <Link
              href="/explore"
              className="mt-4 bg-dark hover:bg-ink/85 text-white text-[13px] font-semibold min-h-11 px-4 flex items-center transition-colors"
            >
              Cari Kos Sekarang
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <Link
                key={b.id}
                href={`/kos/${b.kos.slug}`}
                className="flex gap-4 items-center bg-white border border-hairline p-3.5 hover:border-ink transition-colors group"
              >
                <div className="w-20 h-20 overflow-hidden bg-surface flex-shrink-0 flex items-center justify-center">
                  {b.kos.images[0] ? (
                    <img src={b.kos.images[0].url} alt={b.kos.name} className="w-full h-full object-cover" />
                  ) : (
                    <MapPin className="w-6 h-6 text-body/40" aria-hidden="true" />
                  )}
                </div>
                <div className="flex-grow min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display font-semibold text-[14px] truncate group-hover:text-skytext transition-colors">
                      {b.kos.name}
                    </h3>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 border flex-shrink-0 ${STATUS_STYLE[b.status]}`}>
                      {STATUS_LABEL[b.status]}
                    </span>
                  </div>
                  <p className="text-[12px] text-body mt-0.5 truncate">
                    {b.kos.campus} · {b.durationMonths} bulan · mulai{" "}
                    {new Date(b.startDate).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                  </p>
                  <p className="text-[13px] font-semibold mt-1">
                    Estimasi: Rp {(b.kos.price * b.durationMonths).toLocaleString("id-ID")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
