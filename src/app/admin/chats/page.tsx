import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ChatInbox } from "@/components/chat/ChatInbox";

export const dynamic = "force-dynamic";

export default async function AdminChatsPage() {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;

  if (!session?.user?.id || role !== "ADMIN") {
    redirect("/auth/login?from=admin");
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-ink">
          Kotak Masuk Pesan
        </h1>
        <p className="text-body text-sm mt-1">
          Baca dan balas pertanyaan pencari kos dari seluruh daftar kos secara langsung.
        </p>
      </div>

      <ChatInbox
        mode="admin"
        currentUserId={session.user.id}
        currentUserName={session.user.name ?? "Admin"}
      />
    </div>
  );
}
