"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { useSession } from "next-auth/react";
import { getNotificationInboxHref } from "@/features/chats/chat-helpers";

export function NotificationBell() {
  const { data: session } = useSession();
  const [count, setCount] = useState(0);

  const role = (session?.user as { role?: string } | undefined)?.role;
  const href = getNotificationInboxHref(role);

  useEffect(() => {
    if (!session?.user) return;

    let active = true;
    fetch("/api/notifikasi/unread")
      .then((res) => res.json())
      .then((data) => {
        if (active && typeof data.count === "number") setCount(data.count);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [session]);

  if (!session?.user) return null;

  const inboxLabel =
    role === "ADMIN" ? "Kotak Masuk Pesan Admin" : "Kotak Masuk Pesan";

  return (
    <Link
      href={href}
      aria-label={`${inboxLabel}${count > 0 ? ` (${count} notifikasi)` : ""}`}
      title={inboxLabel}
      className="relative inline-flex items-center justify-center min-w-11 min-h-11 px-2.5 hover:bg-surface transition-colors text-ink focus-visible:outline-2 focus-visible:outline-ring"
    >
      <Bell className="w-4 h-4" aria-hidden="true" />
      {count > 0 && (
        <span className="absolute top-1.5 right-1.5 bg-skycta text-ink text-[9px] font-bold min-w-[16px] h-[16px] rounded-full flex items-center justify-center px-1 border border-white">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
