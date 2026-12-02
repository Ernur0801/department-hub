"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import AppShell from "@/components/AppShell";
import { ADMINS, AdminProfile, SmartAdminPhoto } from "@/components/Header";
import { supabase } from "@/lib/supabase";
import {
  Bell,
  Building2,
  Cake,
  CloudCheck,
  CornerUpLeft,
  FileText,
  ImagePlus,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Maximize2,
  MessageSquare,
  Paperclip,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  SmilePlus,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface AttachedFileInfo {
  name: string;
  sizeLabel: string;
  dataUrl: string;
  isImage: boolean;
}

interface ChatMessage {
  id: string;
  senderId: string;
  senderNameKk: string;
  senderNameRu: string;
  senderLogin: string;
  text: string;
  timeLabel: string;
  createdAt: number;
  replyTo?: {
    id: string;
    senderName: string;
    text: string;
  } | null;
  attachment?: AttachedFileInfo | null;
  reactions?: Record<string, string[]>;
}

interface EdgeToastNotification {
  id: string;
  senderName: string;
  senderLogin: string;
  text: string;
  timeLabel: string;
}

const CHAT_TABLE = "admin_chat_messages";
const BACKUP_STORAGE_KEY = "kafedra_admins_group_chat_backup_v3";
const QUICK_EMOJIS = ["👍", "❤️", "✅", "😂"];

function formatCurrentTime(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Read error"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result || ""));
      img.onload = () => {
        const maxSide = 900;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width > height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result || ""));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

function mapRowToMessage(row: Record<string, unknown>): ChatMessage {
  return {
    id: String(row.id ?? ""),
    senderId: String(row.sender_id ?? "guest"),
    senderNameKk: String(row.sender_name_kk ?? "Әкімші"),
    senderNameRu: String(row.sender_name_ru ?? "Администратор"),
    senderLogin: String(row.sender_login ?? "admin"),
    text: String(row.text ?? ""),
    timeLabel: String(row.time_label ?? ""),
    createdAt: Number(row.created_at ?? Date.now()),
    replyTo: (row.reply_to as ChatMessage["replyTo"]) ?? null,
    attachment: (row.attachment as ChatMessage["attachment"]) ?? null,
    reactions: (row.reactions as Record<string, string[]>) ?? {},
  };
}

function sortMessagesByTime(list: ChatMessage[]): ChatMessage[] {
  return [...list].sort((a, b) => a.createdAt - b.createdAt);
}

export default function AdminProfilePage() {
  const { kk } = useLanguage();

  const [activeAdmin, setActiveAdmin] = useState<AdminProfile | null>(null);

  const [targetAdminId, setTargetAdminId] = useState<string>("");
  const [loginInput, setLoginInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [zoomedAdmin, setZoomedAdmin] = useState<AdminProfile | null>(null);
  const [zoomedImageUrl, setZoomedImageUrl] = useState<{
    url: string;
    title: string;
  } | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingChat, setLoadingChat] = useState(true);
  const [sendingMsg, setSendingMsg] = useState(false);
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);
  const [chatWarning, setChatWarning] = useState<string | null>(null);
  const [realtimeLive, setRealtimeLive] = useState(false);

  const [edgeToast, setEdgeToast] = useState<EdgeToastNotification | null>(
    null
  );
  const [browserNotifyGranted, setBrowserNotifyGranted] = useState(false);

  const [chatInput, setChatInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [replyTarget, setReplyTarget] = useState<ChatMessage | null>(null);
  const [pendingAttachment, setPendingAttachment] =
    useState<AttachedFileInfo | null>(null);
  const [openEmojiForMsgId, setOpenEmojiForMsgId] = useState<string | null>(
    null
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const activeAdminRef = useRef<AdminProfile | null>(null);
  const kkRef = useRef(kk);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    activeAdminRef.current = activeAdmin;
  }, [activeAdmin]);

  useEffect(() => {
    kkRef.current = kk;
  }, [kk]);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      setBrowserNotifyGranted(true);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  function triggerEdgeNotification(incoming: ChatMessage) {
    const currentAdmin = activeAdminRef.current;
    if (currentAdmin && incoming.senderId === currentAdmin.id) {
      return;
    }

    const useKk = kkRef.current;
    const senderLabel = useKk ? incoming.senderNameKk : incoming.senderNameRu;

    setEdgeToast({
      id: incoming.id,
      senderName: senderLabel,
      senderLogin: incoming.senderLogin,
      text: incoming.text,
      timeLabel: incoming.timeLabel || formatCurrentTime(),
    });

    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setEdgeToast(null);
    }, 5500);

    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      try {
        new Notification(
          useKk ? `Жаңа хабарлама: ${senderLabel}` : `Новое сообщение: ${senderLabel}`,
          {
            body: incoming.text,
          }
        );
      } catch {
        // ignore browser notification errors
      }
    }
  }

  async function handleRequestBrowserNotify() {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission === "granted") {
      setBrowserNotifyGranted(true);
      return;
    }
    const perm = await Notification.requestPermission();
    setBrowserNotifyGranted(perm === "granted");
  }

  useEffect(() => {
    const savedId =
      typeof window !== "undefined"
        ? window.localStorage.getItem("kafedra_active_admin_id")
        : null;
    if (savedId) {
      const found = ADMINS.find((a) => a.id === savedId) ?? null;
      setActiveAdmin(found);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadMessages() {
      setLoadingChat(true);
      const { data, error } = await supabase
        .from(CHAT_TABLE)
        .select("*")
        .order("created_at", { ascending: true });

      if (!isMounted) return;

      if (error) {
        setDbConnected(false);
        setChatWarning(
          `Supabase қатесі: ${error.message} (${error.code ?? "no-code"})`
        );
        try {
          const raw = window.localStorage.getItem(BACKUP_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) setMessages(parsed);
          }
        } catch {
          // ignore
        }
      } else {
        setDbConnected(true);
        setChatWarning(null);
        const mapped = (data ?? []).map((row) =>
          mapRowToMessage(row as Record<string, unknown>)
        );
        setMessages(sortMessagesByTime(mapped));
      }
      setLoadingChat(false);
    }

    loadMessages();

    const channel = supabase
      .channel("admin-chat-instant-feed")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: CHAT_TABLE },
        (payload) => {
          if (!isMounted || !payload.new) return;
          const incoming = mapRowToMessage(
            payload.new as Record<string, unknown>
          );
          setMessages((prev) => {
            if (prev.some((m) => m.id === incoming.id)) return prev;
            return sortMessagesByTime([...prev, incoming]);
          });
          triggerEdgeNotification(incoming);
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: CHAT_TABLE },
        (payload) => {
          if (!isMounted || !payload.new) return;
          const updated = mapRowToMessage(
            payload.new as Record<string, unknown>
          );
          setMessages((prev) =>
            prev.map((m) => (m.id === updated.id ? updated : m))
          );
        }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: CHAT_TABLE },
        (payload) => {
          if (!isMounted || !payload.old) return;
          const deletedId = String(
            (payload.old as Record<string, unknown>).id ?? ""
          );
          if (!deletedId) return;
          setMessages((prev) => prev.filter((m) => m.id !== deletedId));
        }
      )
      .subscribe((status) => {
        if (!isMounted) return;
        setRealtimeLive(status === "SUBSCRIBED");
      });

    return () => {
      isMounted = false;
      setRealtimeLive(false);
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          BACKUP_STORAGE_KEY,
          JSON.stringify(messages)
        );
      } catch {
        // ignore quota errors
      }
    }
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        m.text.toLowerCase().includes(q) ||
        m.senderNameKk.toLowerCase().includes(q) ||
        m.senderNameRu.toLowerCase().includes(q) ||
        m.senderLogin.toLowerCase().includes(q) ||
        (m.attachment?.name.toLowerCase().includes(q) ?? false)
    );
  }, [messages, searchQuery]);

  function notifyAdminChange() {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("kafedra-admin-change"));
    }
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    const cleanLogin = loginInput.trim().toLowerCase();
    const matched = ADMINS.find(
      (a) => a.login.toLowerCase() === cleanLogin && a.password === passwordInput
    );

    if (!matched) {
      setErrorMsg(
        kk
          ? "Логин немесе пароль қате. Тек өз логиніңізбен және пароліңізбен кіре аласыз."
          : "Неверный логин или пароль. Войти можно только со своим логином и паролем."
      );
      return;
    }

    if (targetAdminId && matched.id !== targetAdminId) {
      setErrorMsg(
        kk
          ? "Бұл басқа әкімшінің профилі. Басқа профильге кіру мүмкін емес — тек өз профиліңізге кіріңіз."
          : "Это профиль другого администратора. Войти в чужой профиль нельзя — войдите только в свой."
      );
      return;
    }

    setActiveAdmin(matched);
    setTargetAdminId("");
    setLoginInput("");
    setPasswordInput("");
    setErrorMsg(null);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("kafedra_active_admin_id", matched.id);
    }
    notifyAdminChange();
  }

  function handleLogout() {
    setActiveAdmin(null);
    setTargetAdminId("");
    setLoginInput("");
    setPasswordInput("");
    setErrorMsg(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("kafedra_active_admin_id");
    }
    notifyAdminChange();
  }

  function openLoginForAdmin(admin: AdminProfile) {
    setTargetAdminId(admin.id);
    setLoginInput("");
    setPasswordInput("");
    setErrorMsg(null);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const isImage = file.type.startsWith("image/");
    if (!isImage && file.size > 1.5 * 1024 * 1024) {
      setChatWarning(
        kk
          ? "Файл көлемі 1.5 МБ-тан аспауы керек."
          : "Размер файла не должен превышать 1.5 МБ."
      );
      e.target.value = "";
      return;
    }

    try {
      const dataUrl = isImage
        ? await compressImage(file)
        : await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ""));
            reader.readAsDataURL(file);
          });

      if (!dataUrl) return;
      setPendingAttachment({
        name: file.name,
        sizeLabel: formatFileSize(file.size),
        dataUrl,
        isImage,
      });
      setChatWarning(null);
    } catch {
      // ignore
    }
    e.target.value = "";
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if ((!trimmed && !pendingAttachment) || sendingMsg) return;

    const sender = activeAdmin;
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      senderId: sender ? sender.id : "guest",
      senderNameKk: sender ? sender.fullNameKk : "Әкімші (кірмеген)",
      senderNameRu: sender ? sender.fullNameRu : "Администратор (без входа)",
      senderLogin: sender ? sender.login : "admin",
      text:
        trimmed ||
        (pendingAttachment
          ? pendingAttachment.isImage
            ? kk
              ? "Сурет жіберілді"
              : "Отправлено изображение"
            : kk
            ? `Файл жіберілді: ${pendingAttachment.name}`
            : `Отправлен файл: ${pendingAttachment.name}`
          : ""),
      timeLabel: formatCurrentTime(),
      createdAt: Date.now(),
      replyTo: replyTarget
        ? {
            id: replyTarget.id,
            senderName: kk
              ? replyTarget.senderNameKk
              : replyTarget.senderNameRu,
            text: replyTarget.text,
          }
        : null,
      attachment: pendingAttachment ?? null,
      reactions: {},
    };

    setSendingMsg(true);
    setMessages((prev) => {
      if (prev.some((m) => m.id === newMsg.id)) return prev;
      return sortMessagesByTime([...prev, newMsg]);
    });
    setChatInput("");
    setReplyTarget(null);
    setPendingAttachment(null);

    const { error } = await supabase.from(CHAT_TABLE).insert({
      id: newMsg.id,
      sender_id: newMsg.senderId,
      sender_name_kk: newMsg.senderNameKk,
      sender_name_ru: newMsg.senderNameRu,
      sender_login: newMsg.senderLogin,
      text: newMsg.text,
      time_label: newMsg.timeLabel,
      created_at: newMsg.createdAt,
      reply_to: newMsg.replyTo,
      attachment: newMsg.attachment,
      reactions: newMsg.reactions,
    });

    if (error) {
      setDbConnected(false);
      setChatWarning(
        `Supabase қатесі: ${error.message} (${error.code ?? "no-code"})`
      );
    } else {
      setDbConnected(true);
      setChatWarning(null);
    }
    setSendingMsg(false);
  }

  async function handleToggleReaction(msgId: string, emoji: string) {
    const reactorKey = activeAdmin ? activeAdmin.id : "guest";
    let updatedReactions: Record<string, string[]> = {};

    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.id !== msgId) return msg;
        const current = msg.reactions ?? {};
        const list = current[emoji] ?? [];
        const exists = list.includes(reactorKey);
        const nextList = exists
          ? list.filter((x) => x !== reactorKey)
          : [...list, reactorKey];

        const nextReactions = { ...current };
        if (nextList.length === 0) {
          delete nextReactions[emoji];
        } else {
          nextReactions[emoji] = nextList;
        }
        updatedReactions = nextReactions;
        return { ...msg, reactions: nextReactions };
      })
    );
    setOpenEmojiForMsgId(null);

    await supabase
      .from(CHAT_TABLE)
      .update({ reactions: updatedReactions })
      .eq("id", msgId);
  }

  async function handleDeleteMessage(msgId: string) {
    setMessages((prev) => prev.filter((m) => m.id !== msgId));
    if (replyTarget?.id === msgId) {
      setReplyTarget(null);
    }
    await supabase.from(CHAT_TABLE).delete().eq("id", msgId);
  }

  async function handleClearAllMessages() {
    setMessages([]);
    setReplyTarget(null);
    setPendingAttachment(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(BACKUP_STORAGE_KEY);
    }
    await supabase.from(CHAT_TABLE).delete().neq("id", "");
  }

  const targetAdmin = ADMINS.find((a) => a.id === targetAdminId) ?? null;

  return (
    <AppShell
      title={kk ? "Әкімші профилі және ортақ чат" : "Профиль и общий чат"}
      subtitle={
        kk
          ? "Жеке аккаунт және нақты уақыттағы ортақ чат"
          : "Личный аккаунт и общий чат в реальном времени"
      }
    >
      <div className="space-y-6">
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="flex h-[600px] flex-col overflow-hidden rounded-3xl border border-[#E3DEEC] bg-white shadow-sm lg:col-span-7 xl:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAF6] bg-[#FAF8FD] px-5 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#57327F] text-white">
                  <MessageSquare size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#252033]">
                    {kk
                      ? "Әкімшілердің ортақ чаты"
                      : "Общий чат администраторов"}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
                    <span>
                      {kk
                        ? `${filteredMessages.length} хабарлама`
                        : `${filteredMessages.length} сообщений`}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <CloudCheck size={12} />
                      {dbConnected === false
                        ? kk
                          ? "Локалды сақтау"
                          : "Локальное сохранение"
                        : realtimeLive
                        ? kk
                          ? "Лезде байланыс (Live)"
                          : "Мгновенно (Live)"
                        : kk
                        ? "Бұлтта сақталады"
                        : "Сохраняется в базе"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRequestBrowserNotify}
                  title={
                    kk
                      ? "Шеткі / браузер хабарландыруын қосу"
                      : "Включить уведомления"
                  }
                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    browserNotifyGranted
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-[#E3DEEC] bg-white text-[#57327F] hover:bg-[#F4F0FA]"
                  }`}
                >
                  <Bell size={12} />
                  <span className="hidden sm:inline">
                    {browserNotifyGranted
                      ? kk
                        ? "Хабарландыру қосулы"
                        : "Уведомления вкл."
                      : kk
                      ? "Хабарландыру"
                      : "Уведомления"}
                  </span>
                </button>

                <div className="relative">
                  <Search
                    size={13}
                    className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={kk ? "Іздеу..." : "Поиск..."}
                    className="w-32 rounded-xl border border-[#E3DEEC] bg-white py-1.5 pl-8 pr-2.5 text-[11px] outline-none focus:border-[#57327F] sm:w-40"
                  />
                </div>

                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAllMessages}
                    title={kk ? "Чатты тазалау" : "Очистить чат"}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E3DEEC] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-gray-600 transition hover:bg-gray-50"
                  >
                    <RotateCcw size={12} />
                    <span className="hidden sm:inline">
                      {kk ? "Тазалау" : "Очистить"}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {chatWarning && (
              <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-[11px] text-amber-800">
                {chatWarning}
              </div>
            )}

            <div className="flex-1 space-y-3.5 overflow-y-auto bg-[#F7F5FB] p-4">
              {loadingChat ? (
                <div className="flex h-full items-center justify-center gap-2 text-xs text-gray-500">
                  <Loader2 size={16} className="animate-spin text-[#57327F]" />
                  <span>
                    {kk ? "Хабарламалар жүктелуде..." : "Загрузка сообщений..."}
                  </span>
                </div>
              ) : filteredMessages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-xs text-gray-400">
                  <MessageSquare size={28} className="mb-2 opacity-50" />
                  <p>
                    {kk
                      ? "Әзірге хабарлама жоқ. Бірінші болып жазыңыз!"
                      : "Пока нет сообщений. Напишите первым!"}
                  </p>
                </div>
              ) : (
                filteredMessages.map((msg) => {
                  const senderAdmin =
                    ADMINS.find((a) => a.id === msg.senderId) ?? null;
                  const isOwn = activeAdmin
                    ? msg.senderId === activeAdmin.id
                    : false;
                  const reactionEntries = Object.entries(msg.reactions ?? {});

                  return (
                    <div
                      key={msg.id}
                      className={`flex items-end gap-2.5 ${
                        isOwn ? "justify-end" : "justify-start"
                      }`}
                    >
                      {!isOwn && (
                        <div className="shrink-0">
                          {senderAdmin ? (
                            <SmartAdminPhoto
                              admin={senderAdmin}
                              onClick={() => setZoomedAdmin(senderAdmin)}
                              className="h-8 w-8 cursor-pointer rounded-full border border-[#E3DEEC] object-cover"
                              fallbackClassName="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#EDE5F8] text-[10px] font-bold text-[#57327F]"
                            />
                          ) : (
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E6E0F0] text-[10px] font-bold text-[#57327F]">
                              АДМ
                            </span>
                          )}
                        </div>
                      )}

                      <div
                        className={`relative max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs shadow-xs ${
                          isOwn
                            ? "rounded-br-sm bg-[#57327F] text-white"
                            : "rounded-bl-sm border border-[#E6E0F0] bg-white text-[#252033]"
                        }`}
                      >
                        {!isOwn && (
                          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-[#57327F]">
                            <span>
                              {kk ? msg.senderNameKk : msg.senderNameRu}
                            </span>
                            <span className="font-mono text-[10px] font-normal text-gray-400">
                              @{msg.senderLogin}
                            </span>
                          </div>
                        )}

                        {msg.replyTo && (
                          <div
                            className={`mb-2 rounded-xl border-l-2 px-2.5 py-1.5 text-[11px] ${
                              isOwn
                                ? "border-purple-200 bg-white/15 text-purple-50"
                                : "border-[#57327F] bg-[#FAF8FD] text-gray-600"
                            }`}
                          >
                            <div className="font-semibold">
                              {msg.replyTo.senderName}
                            </div>
                            <div className="line-clamp-2 opacity-90">
                              {msg.replyTo.text}
                            </div>
                          </div>
                        )}

                        {msg.attachment && (
                          <div className="mb-2">
                            {msg.attachment.isImage ? (
                              <img
                                src={msg.attachment.dataUrl}
                                alt={msg.attachment.name}
                                onClick={() =>
                                  setZoomedImageUrl({
                                    url: msg.attachment!.dataUrl,
                                    title: msg.attachment!.name,
                                  })
                                }
                                className="max-h-56 cursor-pointer rounded-xl object-cover transition hover:opacity-95"
                              />
                            ) : (
                              <a
                                href={msg.attachment.dataUrl}
                                download={msg.attachment.name}
                                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-[11px] font-medium ${
                                  isOwn
                                    ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
                                    : "border-[#E3DEEC] bg-[#FAF8FD] text-[#252033] hover:bg-[#F1ECF8]"
                                }`}
                              >
                                <FileText size={15} className="shrink-0" />
                                <div className="min-w-0 flex-1 truncate">
                                  <div className="truncate font-semibold">
                                    {msg.attachment.name}
                                  </div>
                                  <div className="text-[10px] opacity-75">
                                    {msg.attachment.sizeLabel} ·{" "}
                                    {kk ? "Жүктеп алу" : "Скачать"}
                                  </div>
                                </div>
                              </a>
                            )}
                          </div>
                        )}

                        <p className="whitespace-pre-wrap break-words leading-relaxed">
                          {msg.text}
                        </p>

                        {reactionEntries.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {reactionEntries.map(([emoji, users]) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() =>
                                  handleToggleReaction(msg.id, emoji)
                                }
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold transition ${
                                  isOwn
                                    ? "bg-white/20 text-white hover:bg-white/30"
                                    : "bg-[#F4F0FA] text-[#57327F] hover:bg-[#E9E1F6]"
                                }`}
                              >
                                <span>{emoji}</span>
                                <span>{users.length}</span>
                              </button>
                            ))}
                          </div>
                        )}

                        <div
                          className={`mt-1.5 flex items-center justify-between gap-3 text-[10px] ${
                            isOwn ? "text-purple-200" : "text-gray-400"
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenEmojiForMsgId((prev) =>
                                  prev === msg.id ? null : msg.id
                                )
                              }
                              title={kk ? "Реакция" : "Реакция"}
                              className="rounded p-0.5 transition hover:bg-black/10"
                            >
                              <SmilePlus size={12} />
                            </button>

                            <button
                              type="button"
                              onClick={() => setReplyTarget(msg)}
                              title={kk ? "Жауап беру" : "Ответить"}
                              className="rounded p-0.5 transition hover:bg-black/10"
                            >
                              <CornerUpLeft size={12} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteMessage(msg.id)}
                              title={kk ? "Өшіру" : "Удалить"}
                              className="rounded p-0.5 transition hover:bg-black/10 hover:text-red-400"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>

                          <span>{msg.timeLabel}</span>
                        </div>

                        {openEmojiForMsgId === msg.id && (
                          <div className="mt-1.5 inline-flex items-center gap-1 rounded-2xl border border-[#E3DEEC] bg-white px-2 py-1 shadow-md">
                            {QUICK_EMOJIS.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() =>
                                  handleToggleReaction(msg.id, emoji)
                                }
                                className="rounded-lg px-1.5 py-0.5 text-sm transition hover:bg-[#F4F0FA]"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {replyTarget && (
              <div className="flex items-center justify-between border-t border-[#EFEAF6] bg-[#FAF8FD] px-4 py-2 text-xs">
                <div className="min-w-0 flex-1 border-l-2 border-[#57327F] pl-2.5">
                  <div className="font-bold text-[#57327F]">
                    {kk ? "Жауап беру:" : "Ответ на:"}{" "}
                    {kk ? replyTarget.senderNameKk : replyTarget.senderNameRu}
                  </div>
                  <div className="truncate text-[11px] text-gray-600">
                    {replyTarget.text}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setReplyTarget(null)}
                  className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {pendingAttachment && (
              <div className="flex items-center justify-between border-t border-[#EFEAF6] bg-[#FAF8FD] px-4 py-2 text-xs">
                <div className="flex items-center gap-2.5 truncate">
                  {pendingAttachment.isImage ? (
                    <img
                      src={pendingAttachment.dataUrl}
                      alt={pendingAttachment.name}
                      className="h-10 w-10 rounded-lg object-cover"
                    />
                  ) : (
                    <FileText size={18} className="text-[#57327F]" />
                  )}
                  <div className="truncate">
                    <div className="truncate font-semibold text-[#252033]">
                      {pendingAttachment.name}
                    </div>
                    <div className="text-[10px] text-gray-500">
                      {pendingAttachment.sizeLabel}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingAttachment(null)}
                  className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            <form
              onSubmit={handleSendMessage}
              className="flex items-center gap-2 border-t border-[#EFEAF6] bg-white p-3"
            >
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => {
                  if (fileInputRef.current) {
                    fileInputRef.current.accept = "image/*";
                    fileInputRef.current.click();
                  }
                }}
                title={kk ? "Сурет жіберу" : "Отправить фото"}
                className="rounded-2xl border border-[#E3DEEC] bg-[#FAF8FD] p-2.5 text-[#57327F] transition hover:bg-[#EDE5F8]"
              >
                <ImagePlus size={16} />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (fileInputRef.current) {
                    fileInputRef.current.accept = "*/*";
                    fileInputRef.current.click();
                  }
                }}
                title={kk ? "Файл тіркеу" : "Прикрепить файл"}
                className="rounded-2xl border border-[#E3DEEC] bg-[#FAF8FD] p-2.5 text-[#57327F] transition hover:bg-[#EDE5F8]"
              >
                <Paperclip size={16} />
              </button>

              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={
                  kk
                    ? "Ортақ чатқа хабарлама жазыңыз..."
                    : "Напишите сообщение в общий чат..."
                }
                className="flex-1 rounded-2xl border border-[#E3DEEC] bg-[#FAF8FD] px-4 py-2.5 text-xs outline-none transition focus:border-[#57327F] focus:bg-white"
              />

              <button
                type="submit"
                disabled={sendingMsg}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-[#57327F] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#452566] disabled:opacity-60"
              >
                <Send size={14} />
                <span>{kk ? "Жіберу" : "Отправить"}</span>
              </button>
            </form>
          </div>

          <div className="flex flex-col items-end lg:col-span-5 xl:col-span-4">
            {activeAdmin ? (
              <div className="w-full rounded-3xl border border-[#E3DEEC] bg-white p-5 shadow-md">
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDE5F8] px-3 py-1 text-[11px] font-bold text-[#57327F]">
                    <UserCheck size={13} />
                    {kk ? "Менің профилім" : "Мой профиль"}
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-600 transition hover:bg-red-100"
                  >
                    <LogOut size={12} />
                    {kk ? "Шығу" : "Выйти"}
                  </button>
                </div>

                <div className="flex items-center gap-4">
                  <div className="group relative shrink-0">
                    <SmartAdminPhoto
                      admin={activeAdmin}
                      title={
                        kk
                          ? "Фотоны үлкейтіп ашу"
                          : "Открыть фото в большом размере"
                      }
                      onClick={() => setZoomedAdmin(activeAdmin)}
                      className="h-24 w-24 cursor-pointer rounded-2xl border-2 border-[#EDE5F8] object-cover shadow-sm transition hover:scale-[1.02]"
                      fallbackClassName="flex h-24 w-24 cursor-pointer items-center justify-center rounded-2xl bg-[#57327F] text-xl font-bold text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setZoomedAdmin(activeAdmin)}
                      title={kk ? "Үлкейту" : "Увеличить"}
                      className="absolute bottom-1.5 right-1.5 rounded-lg bg-black/65 p-1 text-white opacity-90 transition hover:bg-black"
                    >
                      <Maximize2 size={12} />
                    </button>
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="truncate text-base font-bold text-[#252033]">
                      {kk ? activeAdmin.fullNameKk : activeAdmin.fullNameRu}
                    </h3>
                    <p className="text-xs font-semibold text-[#57327F]">
                      {kk ? activeAdmin.roleKk : activeAdmin.roleRu}
                    </p>
                    <p className="text-xs text-gray-600">
                      <strong>{kk ? "Туған күні:" : "Дата рождения:"}</strong>{" "}
                      {activeAdmin.birthDate}
                    </p>
                    <p className="text-xs text-gray-600">
                      <strong>{kk ? "Логин:" : "Логин:"}</strong>{" "}
                      <span className="rounded bg-[#F6F3FA] px-1.5 py-0.5 font-mono text-[#252033]">
                        {activeAdmin.login}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl bg-[#FAF8FD] p-3 text-xs leading-relaxed text-gray-700">
                  <div className="mb-1 flex items-center gap-1.5 font-semibold text-[#252033]">
                    <Building2 size={13} className="text-[#57327F]" />
                    <span>
                      {kk
                        ? activeAdmin.departmentKk
                        : activeAdmin.departmentRu}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-600">
                    {kk ? activeAdmin.bioKk : activeAdmin.bioRu}
                  </p>
                </div>
              </div>
            ) : (
              <div className="w-full rounded-3xl border border-[#E3DEEC] bg-white p-5 shadow-md">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <KeyRound size={17} className="text-[#57327F]" />
                    <h3 className="text-sm font-bold text-[#252033]">
                      {targetAdmin
                        ? kk
                          ? `${targetAdmin.fullNameKk} профиліне кіру`
                          : `Вход в профиль: ${targetAdmin.fullNameRu}`
                        : kk
                        ? "Өз профиліңізге кіру"
                        : "Вход в свой профиль"}
                    </h3>
                  </div>
                  {targetAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setTargetAdminId("");
                        setErrorMsg(null);
                      }}
                      className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <p className="mb-3 rounded-2xl bg-[#FAF8FD] p-3 text-[11px] text-gray-600">
                  {kk
                    ? "Әр әкімші тек өз логині мен паролі арқылы өз профиліне кіреді. Басқа әкімшінің профиліне кіруге рұқсат жоқ."
                    : "Каждый администратор входит только со своим логином и паролем. Доступ к чужому профилю закрыт."}
                </p>

                <form onSubmit={handleLogin} className="space-y-2.5">
                  <input
                    type="text"
                    value={loginInput}
                    onChange={(e) => setLoginInput(e.target.value)}
                    placeholder={kk ? "Өз логиніңіз" : "Ваш логин"}
                    className="w-full rounded-xl border border-[#E3DEEC] px-3 py-2 text-xs outline-none focus:border-[#57327F]"
                    required
                  />
                  <input
                    type="password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder={kk ? "Өз пароліңіз" : "Ваш пароль"}
                    className="w-full rounded-xl border border-[#E3DEEC] px-3 py-2 text-xs outline-none focus:border-[#57327F]"
                    required
                  />

                  {errorMsg && (
                    <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-600">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#57327F] py-2 text-xs font-semibold text-white transition hover:bg-[#452566]"
                  >
                    {kk ? "Кіру" : "Войти"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-[#EEEAF3] bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#252033] sm:text-base">
                {kk ? "Әкімшілер профильдері" : "Профили администраторов"}
              </h3>
              <p className="text-xs text-gray-500">
                {kk
                  ? "Фотоны бассаңыз үлкейіп ашылады. Профильге кіру үшін сол админнің логині мен паролін енгізу қажет."
                  : "Нажмите на фото, чтобы открыть в большом размере. Для входа требуется логин и пароль этого администратора."}
              </p>
            </div>
            <ShieldCheck size={20} className="text-[#57327F]" />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {ADMINS.map((admin) => {
              const isMine = activeAdmin?.id === admin.id;
              return (
                <div
                  key={admin.id}
                  className={`rounded-2xl border p-4 transition ${
                    isMine
                      ? "border-[#57327F] bg-[#FAF8FD] shadow-sm"
                      : "border-[#ECE7F4] bg-white"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <SmartAdminPhoto
                      admin={admin}
                      title={
                        kk
                          ? "Фотоны үлкен етіп ашу"
                          : "Открыть фото в большом размере"
                      }
                      onClick={() => setZoomedAdmin(admin)}
                      className="h-20 w-20 shrink-0 cursor-pointer rounded-2xl border border-[#E3DEEC] object-cover transition hover:scale-[1.03]"
                      fallbackClassName="flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-[#EDE5F8] text-base font-bold text-[#57327F]"
                    />
                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-bold text-[#252033]">
                        {kk ? admin.fullNameKk : admin.fullNameRu}
                      </h4>
                      <p className="text-[11px] font-medium text-[#57327F]">
                        {kk ? admin.roleKk : admin.roleRu}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-gray-600">
                    <div className="flex items-center gap-1.5">
                      <Cake size={13} className="text-[#57327F]" />
                      <span>
                        <strong>{kk ? "Туған күні:" : "Дата рождения:"}</strong>{" "}
                        {admin.birthDate}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Lock size={13} className="text-[#57327F]" />
                      <span>
                        {kk
                          ? "Жеке логин/парольмен қорғалған"
                          : "Защищено личным логином и паролем"}
                      </span>
                    </div>
                  </div>

                  <p className="mt-2.5 text-[11px] leading-relaxed text-gray-500">
                    {kk ? admin.bioKk : admin.bioRu}
                  </p>

                  <div className="mt-3.5 flex items-center justify-between gap-2">
                    {isMine ? (
                      <span className="inline-flex rounded-xl bg-[#EDE5F8] px-3 py-1.5 text-xs font-bold text-[#57327F]">
                        {kk
                          ? "Сіздің белсенді профиліңіз"
                          : "Ваш активный профиль"}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openLoginForAdmin(admin)}
                        className="rounded-xl border border-[#E3DEEC] bg-[#FAF9FC] px-3 py-1.5 text-xs font-semibold text-[#252033] transition hover:bg-[#EDE5F8] hover:text-[#57327F]"
                      >
                        {kk ? "Логинмен кіру" : "Войти по логину"}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setZoomedAdmin(admin)}
                      className="rounded-xl border border-[#E3DEEC] px-2.5 py-1.5 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
                    >
                      {kk ? "Үлкен фото" : "Большое фото"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Сайттың оң жақ төменгі шетіндегі хабарландыру */}
      {edgeToast && (
        <div className="fixed bottom-5 right-5 z-50 w-[330px] max-w-[92vw] rounded-2xl border border-[#D8D0E8] bg-white p-3.5 shadow-xl">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#57327F] text-white">
                <Bell size={14} />
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-[#252033]">
                  {edgeToast.senderName}
                </div>
                <div className="text-[10px] text-gray-400">
                  @{edgeToast.senderLogin} · {edgeToast.timeLabel}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEdgeToast(null)}
              className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              aria-label="Close notification"
            >
              <X size={14} />
            </button>
          </div>
          <p className="mt-2 line-clamp-3 text-xs text-gray-700">
            {edgeToast.text}
          </p>
        </div>
      )}

      {zoomedAdmin && (
        <div
          onClick={() => setZoomedAdmin(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl border border-white/15 bg-white p-4 shadow-2xl sm:p-6"
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-[#252033] sm:text-base">
                  {kk ? zoomedAdmin.fullNameKk : zoomedAdmin.fullNameRu}
                </h4>
                <p className="text-xs text-gray-500">
                  {kk ? zoomedAdmin.roleKk : zoomedAdmin.roleRu} ·{" "}
                  {zoomedAdmin.birthDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZoomedAdmin(null)}
                className="rounded-xl border border-[#E3DEEC] p-2 text-gray-600 transition hover:bg-gray-100"
                aria-label="Close large photo"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex max-h-[72vh] items-center justify-center overflow-hidden rounded-2xl bg-[#F6F3FA]">
              <SmartAdminPhoto
                admin={zoomedAdmin}
                className="max-h-[70vh] w-full object-contain"
                fallbackClassName="flex h-64 w-full items-center justify-center text-4xl font-bold text-[#57327F]"
              />
            </div>
          </div>
        </div>
      )}

      {zoomedImageUrl && (
        <div
          onClick={() => setZoomedImageUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl border border-white/15 bg-white p-4 shadow-2xl sm:p-6"
          >
            <div className="mb-3 flex items-center justify-between">
              <h4 className="truncate text-sm font-bold text-[#252033]">
                {zoomedImageUrl.title}
              </h4>
              <button
                type="button"
                onClick={() => setZoomedImageUrl(null)}
                className="rounded-xl border border-[#E3DEEC] p-2 text-gray-600 transition hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex max-h-[75vh] items-center justify-center overflow-hidden rounded-2xl bg-[#F6F3FA]">
              <img
                src={zoomedImageUrl.url}
                alt={zoomedImageUrl.title}
                className="max-h-[72vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}