"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  ExternalLink,
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
  Send,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  chatMessageSchema,
  filterChatRooms,
  formatChatTime,
  getChatInitials,
  type ChatInboxMode,
  type ChatMessageItem,
  type ChatRoomItem,
} from "@/features/chats/chat-helpers";
import { cn } from "@/lib/utils";

interface ChatInboxProps {
  mode: ChatInboxMode;
  currentUserId: string;
  currentUserName: string;
}

export function ChatInbox({
  mode,
  currentUserId,
  currentUserName,
}: ChatInboxProps) {
  const reduceMotion = useReducedMotion();

  const [rooms, setRooms] = useState<ChatRoomItem[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [roomsError, setRoomsError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [mobileShowThread, setMobileShowThread] = useState(false);

  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState("");

  const [draft, setDraft] = useState("");
  const [sendError, setSendError] = useState("");
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeRoomIdRef = useRef<string | null>(null);

  useEffect(() => {
    activeRoomIdRef.current = activeRoomId;
  }, [activeRoomId]);

  const filteredRooms = useMemo(
    () => filterChatRooms(rooms, searchQuery),
    [rooms, searchQuery]
  );

  const activeRoom = useMemo(
    () => rooms.find((room) => room.id === activeRoomId) ?? null,
    [rooms, activeRoomId]
  );

  const fetchRooms = useCallback(async (opts?: { showLoading?: boolean }) => {
    if (opts?.showLoading) {
      setRoomsLoading(true);
      setRoomsError("");
    }

    try {
      const res = await fetch("/api/chats/rooms", { cache: "no-store" });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          typeof data?.error === "string"
            ? data.error
            : "Gagal memuat daftar obrolan."
        );
      }

      const list = Array.isArray(data) ? (data as ChatRoomItem[]) : [];
      setRooms(list);
      setRoomsError("");

      const currentActive = activeRoomIdRef.current;
      if (list.length === 0) {
        setActiveRoomId(null);
      } else if (!currentActive || !list.some((r) => r.id === currentActive)) {
        setMessagesLoading(true);
        setActiveRoomId(list[0].id);
      }
    } catch (err: unknown) {
      setRoomsError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memuat obrolan."
      );
    } finally {
      setRoomsLoading(false);
    }
  }, []);

  const fetchMessages = useCallback(
    async (roomId: string, opts?: { showLoading?: boolean }) => {
      if (opts?.showLoading) {
        setMessagesLoading(true);
        setMessagesError("");
      }

      try {
        const res = await fetch(`/api/chats/rooms/${roomId}/messages`, {
          cache: "no-store",
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            typeof data?.error === "string"
              ? data.error
              : "Gagal memuat isi percakapan."
          );
        }

        if (activeRoomIdRef.current === roomId) {
          setMessages(Array.isArray(data) ? (data as ChatMessageItem[]) : []);
          setMessagesError("");
        }
      } catch (err: unknown) {
        if (activeRoomIdRef.current === roomId) {
          setMessagesError(
            err instanceof Error
              ? err.message
              : "Gagal memuat pesan. Silakan coba lagi."
          );
        }
      } finally {
        if (activeRoomIdRef.current === roomId) {
          setMessagesLoading(false);
        }
      }
    },
    []
  );

  // Muat daftar ruang saat komponen terpasang dan segarkan berkala
  useEffect(() => {
    let active = true;
    const syncRooms = async () => {
      if (!active) return;
      await fetchRooms();
    };
    void syncRooms();

    const roomTimer = setInterval(() => {
      void fetchRooms();
    }, 10000);

    return () => {
      active = false;
      clearInterval(roomTimer);
    };
  }, [fetchRooms]);

  // Muat pesan ketika ruang aktif berubah dan lakukan polling ringan
  useEffect(() => {
    if (!activeRoomId) return;

    let active = true;
    const syncMessages = async () => {
      if (!active) return;
      await fetchMessages(activeRoomId);
    };
    void syncMessages();

    const msgTimer = setInterval(() => {
      void fetchMessages(activeRoomId);
    }, 4000);

    return () => {
      active = false;
      clearInterval(msgTimer);
    };
  }, [activeRoomId, fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "nearest",
    });
  }, [messages.length, activeRoomId, reduceMotion]);

  // Escape pada tampilan mobile mengembalikan fokus ke daftar obrolan
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileShowThread) {
        setMobileShowThread(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileShowThread]);

  const handleSelectRoom = (roomId: string) => {
    setSendError("");
    setMessagesError("");
    if (roomId !== activeRoomId) {
      setMessagesLoading(true);
      setActiveRoomId(roomId);
    }
    setMobileShowThread(true);
  };

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await fetchRooms();
    if (activeRoomIdRef.current) {
      await fetchMessages(activeRoomIdRef.current);
    }
    setRefreshing(false);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom || sending) return;

    const parsed = chatMessageSchema.safeParse({ text: draft });
    if (!parsed.success) {
      setSendError(parsed.error.issues[0].message);
      return;
    }

    const textToSend = parsed.data.text;
    setSendError("");
    setSending(true);
    setDraft("");

    try {
      const res = await fetch(`/api/chats/rooms/${activeRoom.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToSend }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          typeof data?.error === "string"
            ? data.error
            : "Gagal mengirim pesan."
        );
      }

      const created = data as ChatMessageItem;
      setMessages((prev) =>
        prev.some((m) => m.id === created.id) ? prev : [...prev, created]
      );

      setRooms((prev) => {
        const updated = prev.map((room) =>
          room.id === activeRoom.id
            ? {
                ...room,
                updatedAt: created.createdAt,
                messages: [created],
              }
            : room
        );
        return [...updated].sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      });
    } catch (err: unknown) {
      setDraft(textToSend);
      setSendError(
        err instanceof Error
          ? err.message
          : "Pesan gagal dikirim. Silakan coba lagi."
      );
    } finally {
      setSending(false);
    }
  };

  const getCounterpart = (room: ChatRoomItem) => {
    if (mode === "admin") {
      return {
        name: room.user.name,
        subtitle: room.user.email || "Pencari Kos",
        roleLabel: "Pencari Kos",
      };
    }

    const isUserSide = room.userId === currentUserId;
    const other = isUserSide ? room.seller : room.user;
    return {
      name: other.name,
      subtitle: isUserSide ? "Pemilik / Admin Kos" : other.email || "Pencari Kos",
      roleLabel: isUserSide ? "Pemilik Kos" : "Pencari Kos",
    };
  };

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <Card className="border border-hairline bg-white py-0 gap-0 ring-0">
        <CardHeader className="border-b border-hairline px-4 sm:px-5 py-4 flex flex-row items-center justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="font-display text-[16px] font-bold text-ink flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-ink shrink-0" aria-hidden="true" />
              <span>
                {mode === "admin" ? "Daftar Percakapan Masuk" : "Kotak Masuk Pesan"}
              </span>
              {!roomsLoading && (
                <Badge
                  variant="secondary"
                  className="bg-surface text-ink border border-hairline text-[11px] font-semibold"
                >
                  {rooms.length} ruang
                </Badge>
              )}
            </CardTitle>
            <CardDescription className="text-[12px] text-body mt-0.5">
              {mode === "admin"
                ? `Masuk sebagai ${currentUserName}. Pilih obrolan untuk membaca dan membalas pertanyaan calon penyewa.`
                : "Lihat riwayat tanya jawab dengan pemilik kos dan kirim balasan langsung."}
            </CardDescription>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleManualRefresh}
            disabled={refreshing || roomsLoading}
            aria-label="Segarkan daftar pesan"
            className="min-h-11 px-3 border-hairline text-ink hover:bg-surface cursor-pointer disabled:cursor-not-allowed shrink-0"
          >
            <RefreshCw
              className={cn("w-4 h-4", refreshing && "animate-spin")}
              aria-hidden="true"
            />
            <span className="hidden sm:inline text-xs font-semibold">Segarkan</span>
          </Button>
        </CardHeader>

        <CardContent className="p-0">
          {roomsLoading ? (
            <div
              className="grid grid-cols-1 md:grid-cols-12 min-h-[460px]"
              aria-busy="true"
              aria-label="Memuat percakapan"
            >
              <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-hairline p-4 space-y-3">
                <Skeleton className="h-10 w-full" />
                <p className="text-xs text-body">Memuat daftar obrolan...</p>
                {[1, 2, 3].map((item) => (
                  <div key={item} className="flex items-center gap-3 p-3 border border-hairline">
                    <Skeleton className="w-10 h-10 rounded-full shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3.5 w-2/3" />
                      <Skeleton className="h-3 w-4/5" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="hidden md:flex md:col-span-7 flex-col justify-between p-5">
                <Skeleton className="h-12 w-full" />
                <div className="space-y-3 my-6">
                  <Skeleton className="h-12 w-3/5" />
                  <Skeleton className="h-12 w-2/5 ml-auto" />
                  <Skeleton className="h-12 w-1/2" />
                </div>
                <Skeleton className="h-11 w-full" />
              </div>
            </div>
          ) : roomsError ? (
            <div
              role="alert"
              className="flex flex-col items-center justify-center text-center px-6 py-16 bg-white"
            >
              <div className="w-11 h-11 bg-red-50 border border-red-200 text-red-700 flex items-center justify-center mb-3">
                <AlertCircle className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="font-display font-semibold text-sm text-ink">
                Gagal memuat daftar obrolan
              </p>
              <p className="text-xs text-body mt-1 max-w-md">{roomsError}</p>
              <Button
                type="button"
                onClick={() => void fetchRooms({ showLoading: true })}
                className="mt-4 min-h-11 px-4 bg-ink hover:bg-ink/85 text-white text-xs font-semibold cursor-pointer"
              >
                Muat Ulang
              </Button>
            </div>
          ) : rooms.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center px-6 py-16 bg-surface/60">
              <div className="w-12 h-12 bg-white border border-hairline flex items-center justify-center mb-3">
                <MessageSquare className="w-6 h-6 text-body" aria-hidden="true" />
              </div>
              <p className="font-display font-semibold text-[15px] text-ink">
                {mode === "admin"
                  ? "Belum ada pesan masuk dari calon penyewa"
                  : "Belum ada obrolan dengan pemilik kos"}
              </p>
              <p className="text-xs text-body mt-1 max-w-md leading-relaxed">
                {mode === "admin"
                  ? "Percakapan akan muncul otomatis di sini saat pencari kos mengirim pertanyaan dari halaman detail kos."
                  : "Mulai obrolan dari halaman detail kos yang Anda minati untuk menanyakan ketersediaan kamar atau jadwal survei."}
              </p>
              {mode === "user" && (
                <Link
                  href="/explore"
                  className="mt-4 inline-flex items-center justify-center min-h-11 px-4 bg-skycta hover:bg-skyctahover text-ink text-xs font-semibold transition-colors"
                >
                  Jelajahi Pilihan Kos
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 md:h-[560px]">
              {/* Panel Kiri: Daftar Ruang Obrolan */}
              <div
                className={cn(
                  "md:col-span-5 border-b md:border-b-0 md:border-r border-hairline flex flex-col min-h-0",
                  mobileShowThread ? "hidden md:flex" : "flex"
                )}
              >
                <div className="p-3 border-b border-hairline bg-surface/50">
                  <label htmlFor={`chat-search-${mode}`} className="sr-only">
                    Cari obrolan berdasarkan nama kos atau pengirim
                  </label>
                  <div className="relative flex items-center">
                    <Search
                      className="w-4 h-4 text-body absolute left-3 pointer-events-none"
                      aria-hidden="true"
                    />
                    <Input
                      id={`chat-search-${mode}`}
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari kos, nama, atau pesan..."
                      className="h-11 pl-9 bg-white border-hairline text-[13px] text-ink placeholder:text-body/70"
                    />
                  </div>
                </div>

                {filteredRooms.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
                    <p className="text-sm font-semibold text-ink">
                      Tidak ada obrolan yang cocok
                    </p>
                    <p className="text-xs text-body mt-1">
                      Kata kunci &ldquo;{searchQuery}&rdquo; tidak ditemukan.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSearchQuery("")}
                      className="mt-3 min-h-11 px-3 border-hairline text-xs font-semibold text-ink cursor-pointer"
                    >
                      Reset Pencarian
                    </Button>
                  </div>
                ) : (
                  <div
                    role="list"
                    aria-label="Daftar ruang obrolan"
                    className="flex-1 overflow-y-auto divide-y divide-hairline max-h-[440px] md:max-h-none"
                  >
                    {filteredRooms.map((room) => {
                      const isSelected = room.id === activeRoom?.id;
                      const counterpart = getCounterpart(room);
                      const lastMsg = room.messages[0];

                      return (
                        <button
                          key={room.id}
                          type="button"
                          onClick={() => handleSelectRoom(room.id)}
                          aria-current={isSelected ? "true" : undefined}
                          className={cn(
                            "w-full text-left px-4 py-3.5 min-h-[72px] flex items-start gap-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-ring",
                            isSelected
                              ? "bg-skycta/15 border-l-4 border-l-skycta"
                              : "bg-white hover:bg-surface/70 border-l-4 border-l-transparent"
                          )}
                        >
                          <Avatar className="mt-0.5 shrink-0">
                            <AvatarFallback className="bg-ink text-white text-xs font-semibold">
                              {getChatInitials(counterpart.name)}
                            </AvatarFallback>
                          </Avatar>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-semibold text-[13px] text-ink truncate">
                                {counterpart.name}
                              </span>
                              <span className="text-[11px] text-body shrink-0">
                                {formatChatTime(
                                  lastMsg?.createdAt ?? room.updatedAt
                                )}
                              </span>
                            </div>

                            <div className="text-[11px] font-medium text-ink/80 truncate mt-0.5 flex items-center gap-1">
                              <Building2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span className="truncate">{room.kos.name}</span>
                            </div>

                            <p className="text-[12px] text-body truncate mt-1">
                              {lastMsg
                                ? `${lastMsg.senderId === currentUserId ? "Anda: " : ""}${lastMsg.text}`
                                : "Belum ada pesan di ruang ini"}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Panel Kanan: Thread Pesan Aktif */}
              <div
                className={cn(
                  "md:col-span-7 flex flex-col min-h-[460px] md:min-h-0 bg-white",
                  mobileShowThread ? "flex" : "hidden md:flex"
                )}
              >
                {!activeRoom ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-body">
                    <MessageSquare className="w-10 h-10 mb-3 text-body/50" aria-hidden="true" />
                    <p className="font-display font-semibold text-sm text-ink">
                      Pilih obrolan untuk mulai membaca
                    </p>
                    <p className="text-xs text-body mt-1">
                      Klik salah satu percakapan di daftar sebelah kiri.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Header Ruang Aktif */}
                    <div className="px-4 py-3 border-b border-hairline bg-surface/40 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setMobileShowThread(false)}
                          aria-label="Kembali ke daftar obrolan"
                          className="md:hidden min-w-11 min-h-11 px-2.5 border-hairline text-ink cursor-pointer shrink-0"
                        >
                          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                        </Button>

                        <Avatar className="shrink-0">
                          <AvatarFallback className="bg-skycta text-ink text-xs font-bold">
                            {getChatInitials(getCounterpart(activeRoom).name)}
                          </AvatarFallback>
                        </Avatar>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-display font-semibold text-[14px] text-ink truncate">
                              {getCounterpart(activeRoom).name}
                            </h3>
                            <Badge
                              variant="outline"
                              className="text-[10px] border-hairline text-body bg-white font-medium"
                            >
                              {getCounterpart(activeRoom).roleLabel}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-body truncate">
                            {activeRoom.kos.name} · Rp{" "}
                            {activeRoom.kos.price.toLocaleString("id-ID")}/bulan
                          </p>
                        </div>
                      </div>

                      <Link
                        href={`/kos/${activeRoom.kos.slug}`}
                        className="inline-flex items-center gap-1.5 min-h-11 px-3 border border-hairline bg-white hover:bg-surface text-xs font-semibold text-ink transition-colors shrink-0"
                      >
                        <span className="hidden sm:inline">Detail Kos</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>

                    {/* Area Pesan */}
                    <div
                      className="flex-1 overflow-y-auto p-4 space-y-3 bg-surface/25"
                      aria-live="polite"
                    >
                      {messagesLoading ? (
                        <div className="space-y-3 py-4" aria-busy="true">
                          <p className="text-xs text-body text-center">
                            Memuat isi percakapan...
                          </p>
                          <Skeleton className="h-12 w-3/5" />
                          <Skeleton className="h-12 w-2/5 ml-auto" />
                          <Skeleton className="h-12 w-1/2" />
                        </div>
                      ) : messagesError ? (
                        <div
                          role="alert"
                          className="my-6 p-4 bg-red-50 border border-red-200 text-red-700 text-center space-y-2"
                        >
                          <p className="text-xs font-semibold">{messagesError}</p>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                              void fetchMessages(activeRoom.id, { showLoading: true })
                            }
                            className="min-h-11 px-3 bg-white border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                          >
                            Coba Lagi
                          </Button>
                        </div>
                      ) : messages.length === 0 ? (
                        <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center text-body px-4">
                          <MessageSquare
                            className="w-8 h-8 mb-2 text-body/50"
                            aria-hidden="true"
                          />
                          <p className="text-sm font-semibold text-ink">
                            Belum ada pesan di ruang obrolan ini
                          </p>
                          <p className="text-xs text-body mt-1 max-w-xs">
                            Kirim pesan pertama di bawah untuk memulai percakapan mengenai{" "}
                            {activeRoom.kos.name}.
                          </p>
                        </div>
                      ) : (
                        messages.map((msg) => {
                          const isMine = msg.senderId === currentUserId;
                          return (
                            <div
                              key={msg.id}
                              className={cn(
                                "flex flex-col max-w-[85%] sm:max-w-[75%]",
                                isMine ? "ml-auto items-end" : "mr-auto items-start"
                              )}
                            >
                              <div className="flex items-center gap-1.5 mb-1 text-[11px] text-body">
                                <span className="font-semibold text-ink">
                                  {isMine ? "Anda" : msg.sender.name}
                                </span>
                                {msg.sender.role === "ADMIN" && !isMine && (
                                  <span className="text-[10px] px-1.5 py-0.2 bg-surface border border-hairline text-ink">
                                    Admin
                                  </span>
                                )}
                                <span>{formatChatTime(msg.createdAt)}</span>
                              </div>

                              <div
                                className={cn(
                                  "px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap break-words",
                                  isMine
                                    ? "bg-ink text-white"
                                    : "bg-white text-ink border border-hairline"
                                )}
                              >
                                {msg.text}
                              </div>
                            </div>
                          );
                        })
                      )}
                      <div ref={messagesEndRef} />
                    </div>

                    <Separator />

                    {/* Form Balasan */}
                    <form
                      onSubmit={handleSendMessage}
                      className="p-3 sm:p-4 bg-white space-y-2"
                    >
                      {sendError && (
                        <div
                          role="alert"
                          className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2 flex items-center gap-2"
                        >
                          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{sendError}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <label htmlFor={`chat-reply-${mode}`} className="sr-only">
                          Tulis balasan pesan
                        </label>
                        <Input
                          id={`chat-reply-${mode}`}
                          type="text"
                          value={draft}
                          onChange={(e) => {
                            setDraft(e.target.value);
                            if (sendError) setSendError("");
                          }}
                          placeholder="Tulis balasan pesan di sini..."
                          maxLength={2000}
                          aria-invalid={Boolean(sendError)}
                          disabled={sending}
                          className="h-11 flex-1 bg-surface/50 border-hairline text-[13px] text-ink placeholder:text-body/70"
                        />
                        <Button
                          type="submit"
                          disabled={sending || draft.trim().length === 0}
                          className="h-11 px-4 bg-skycta hover:bg-skyctahover text-ink font-semibold text-xs cursor-pointer disabled:cursor-not-allowed shrink-0"
                        >
                          {sending ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                              <span>Mengirim</span>
                            </>
                          ) : (
                            <>
                              <Send className="w-4 h-4" aria-hidden="true" />
                              <span>Kirim</span>
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  </>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
