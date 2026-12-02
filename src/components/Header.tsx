"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Languages,
  Menu,
  X,
  CalendarCheck,
  Cake,
  CheckCheck,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export interface AdminProfile {
  id: string;
  login: string;
  password: string;
  initials: string;
  photoCandidates: string[];
  fullNameKk: string;
  fullNameRu: string;
  birthDate: string;
  roleKk: string;
  roleRu: string;
  departmentKk: string;
  departmentRu: string;
  bioKk: string;
  bioRu: string;
}

export const ADMINS: AdminProfile[] = [
  {
    id: "ernur",
    login: "ernur",
    password: "123",
    initials: "БЕ",
    photoCandidates: [
      "/photo.1",
      "/photo.1.jpg",
      "/photo.1.jpeg",
      "/photo.1.png",
    ],
    fullNameKk: "Берік Ернұр Берікұлы",
    fullNameRu: "Берик Ернур Берикулы",
    birthDate: "08.01.2005",
    roleKk: "Кафедра маманы",
    roleRu: "Специалист кафедры",
    departmentKk: "Орыс филологиясы және әлемдік әдебиет кафедрасы",
    departmentRu: "Кафедра русской филологии и мировой литературы",
    bioKk:
      "Кафедра порталының жұмысын, кестелерді және деректер базасын басқарады.",
    bioRu: "Управляет порталом кафедры, графиками и базой данных.",
  },
  {
    id: "akerke",
    login: "akerke",
    password: "123",
    initials: "ЖА",
    photoCandidates: [
      "/photo.2",
      "/photo.2.png",
      "/photo.2.jpg",
      "/photo.2.jpeg",
    ],
    fullNameKk: "Жолдасбаева Ақерке Жарқынбайқызы",
    fullNameRu: "Жолдасбаева Акерке Жаркынбайкызы",
    birthDate: "27.04.2004",
    roleKk: "Кафедра маманы",
    roleRu: "Специалист кафедры",
    departmentKk: "Орыс филологиясы және әлемдік әдебиет кафедрасы",
    departmentRu: "Кафедра русской филологии и мировой литературы",
    bioKk:
      "Оқытушылар мен докторанттар кестелерін және құжаттарды қадағалайды.",
    bioRu:
      "Курирует графики преподавателей и докторантов, а также документы.",
  },
  {
    id: "aisara",
    login: "aisara",
    password: "123",
    initials: "МА",
    photoCandidates: [
      "/photo.3",
      "/photo.3.png",
      "/photo.3.jpg",
      "/photo.3.jpeg",
    ],
    fullNameKk: "Мұрат Айсара Мұратқызы",
    fullNameRu: "Мурат Айсара Муратовна",
    birthDate: "18.10.2005",
    roleKk: "Кафедра маманы",
    roleRu: "Специалист кафедры",
    departmentKk: "Орыс филологиясы және әлемдік әдебиет кафедрасы",
    departmentRu: "Кафедра русской филологии и мировой литературы",
    bioKk:
      "МООК деректерін, кезекшілік есептерін және іс-шараларды бақылайды.",
    bioRu: "Контролирует данные МООК, отчёты дежурств и мероприятия.",
  },
];

export function SmartAdminPhoto({
  admin,
  className,
  fallbackClassName,
  onClick,
  title,
}: {
  admin: AdminProfile;
  className?: string;
  fallbackClassName?: string;
  onClick?: () => void;
  title?: string;
}) {
  const [candidateIdx, setCandidateIdx] = useState(0);

  useEffect(() => {
    setCandidateIdx(0);
  }, [admin.id]);

  if (candidateIdx >= admin.photoCandidates.length) {
    return (
      <span onClick={onClick} title={title} className={fallbackClassName}>
        {admin.initials}
      </span>
    );
  }

  return (
    <img
      src={admin.photoCandidates[candidateIdx]}
      alt={admin.fullNameKk}
      title={title}
      onClick={onClick}
      onError={() => setCandidateIdx((prev) => prev + 1)}
      className={className}
    />
  );
}

const TODAY_DUTY_BY_WEEKDAY: Record<
  number,
  { dayKk: string; dayRu: string; shift1: string[]; shift2: string[] }
> = {
  1: {
    dayKk: "Дүйсенбі",
    dayRu: "Понедельник",
    shift1: [
      "Әбдір Алина Алибекқызы (МООК)",
      "Итжанова Назым Байгазиевна",
      "Тажибаева Уасима Маратовна",
    ],
    shift2: ["Тлепбергенова Айман Абылкасымовна"],
  },
  2: {
    dayKk: "Сейсенбі",
    dayRu: "Вторник",
    shift1: ["Сабыржанова Мереке Сабыржановна"],
    shift2: [
      "Әбділда Дамир Мырзахметұлы (МООК)",
      "Сулейменова Эльвира Айткеновна",
      "Таттимбетова Жибек Омирлановна",
    ],
  },
  3: {
    dayKk: "Сәрсенбі",
    dayRu: "Среда",
    shift1: ["Әбділда Дамир Мырзахметұлы (МООК)"],
    shift2: ["Тілеубай Гүлбану Қашқынбайқызы", "Джаламова Жанна Борисовна"],
  },
  4: {
    dayKk: "Бейсенбі",
    dayRu: "Четверг",
    shift1: [
      "Дюсембекова Жансая Аканкызы",
      "Имамбек Нурлы Куатбекқызы (МООК)",
    ],
    shift2: [
      "Маукеева Айгуль Орынбасарқызы",
      "Ибраева Данара Сабыровна",
      "Спанбек Арайлым Нұрланқызы (МООК)",
      "Қайырбек Меруерт Нұрланқызы (МООК)",
      "Кикбаева Айнұр Теміржанқызы",
    ],
  },
  5: {
    dayKk: "Жұма",
    dayRu: "Пятница",
    shift1: ["Темиркулова Гульзада Камысбековна", "Сагинтаев Эмиль Борисович"],
    shift2: [
      "Гунина Екатерина Евгеньевна",
      "Имамбек Нурлы Куатбекқызы (МООК)",
      "Мырзабек Изаура Мухтаровна",
      "Қайырбек Меруерт Нұрланқызы (МООК)",
    ],
  },
  6: {
    dayKk: "Сенбі",
    dayRu: "Суббота",
    shift1: [
      "Карканова Айгуль Жолдубаевна",
      "Саяхмет Салика Санатовна",
      "Сайлауова Асем Саятқызы (МООК)",
    ],
    shift2: ["Койлыбаева Салтанат Сакпановна"],
  },
  0: {
    dayKk: "Жексенбі",
    dayRu: "Воскресенье",
    shift1: [],
    shift2: [],
  },
};

interface HeaderProps {
  onOpenMobileMenu: () => void;
  title?: string;
  subtitle?: string;
}

export default function Header({
  onOpenMobileMenu,
  title,
  subtitle,
}: HeaderProps) {
  const { kk, toggleLang } = useLanguage();
  const router = useRouter();

  const [activeAdmin, setActiveAdmin] = useState<AdminProfile | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadDot, setUnreadDot] = useState(true);

  useEffect(() => {
    const syncAdmin = () => {
      const savedId =
        typeof window !== "undefined"
          ? window.localStorage.getItem("kafedra_active_admin_id")
          : null;
      if (!savedId) {
        setActiveAdmin(null);
        return;
      }
      const found = ADMINS.find((a) => a.id === savedId) ?? null;
      setActiveAdmin(found);
    };

    syncAdmin();
    window.addEventListener("storage", syncAdmin);
    window.addEventListener("kafedra-admin-change", syncAdmin);
    return () => {
      window.removeEventListener("storage", syncAdmin);
      window.removeEventListener("kafedra-admin-change", syncAdmin);
    };
  }, []);

  const todayDuty = useMemo(() => {
    const dayIdx = new Date().getDay();
    return TODAY_DUTY_BY_WEEKDAY[dayIdx] ?? TODAY_DUTY_BY_WEEKDAY[1];
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-[#EDEAF2] bg-white/95 px-5 backdrop-blur-md sm:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="text-[#4B267D] lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={24} />
        </button>
        <div>
          <p className="text-xs text-gray-400">
            {subtitle ?? (kk ? "Басқару панелі" : "Панель управления")}
          </p>
          <h2 className="text-lg font-bold">
            {title ?? (kk ? "Кафедра жүйесі" : "Система кафедры")}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <button
          onClick={toggleLang}
          className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
        >
          <Languages size={16} />
          {kk ? "ҚАЗ" : "РУС"}
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setUnreadDot(false);
            }}
            className="relative rounded-xl p-2 text-gray-500 transition hover:bg-gray-100"
            aria-label="Notifications"
          >
            <Bell size={21} />
            {unreadDot && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
            )}
          </button>

          {showNotifications && (
            <div className="fixed right-4 top-[88px] z-50 w-[340px] max-w-[92vw] rounded-3xl border border-[#E3DEEC] bg-white p-4 shadow-xl sm:absolute sm:right-0 sm:top-12">
              <div className="mb-3 flex items-center justify-between border-b border-[#F1ECF8] pb-2.5">
                <span className="text-xs font-bold text-[#252033]">
                  {kk ? "Еске салулар мен кезекшілік" : "Напоминания и дежурство"}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setUnreadDot(false)}
                    title={kk ? "Оқылды" : "Прочитано"}
                    className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-[#57327F]"
                  >
                    <CheckCheck size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNotifications(false)}
                    className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="rounded-2xl bg-[#FAF8FD] p-3">
                  <div className="mb-1.5 flex items-center gap-1.5 font-bold text-[#57327F]">
                    <CalendarCheck size={14} />
                    <span>
                      {kk
                        ? `Бүгінгі кезекшілер (${todayDuty.dayKk})`
                        : `Дежурные сегодня (${todayDuty.dayRu})`}
                    </span>
                  </div>

                  {todayDuty.shift1.length === 0 &&
                  todayDuty.shift2.length === 0 ? (
                    <p className="text-[11px] text-gray-500">
                      {kk ? "Бүгін демалыс күні." : "Сегодня выходной день."}
                    </p>
                  ) : (
                    <div className="space-y-1.5 text-[11px] text-gray-700">
                      <div>
                        <span className="font-semibold text-[#252033]">
                          {kk ? "1-см (08:00–13:00): " : "1 см (08:00–13:00): "}
                        </span>
                        {todayDuty.shift1.length > 0
                          ? todayDuty.shift1.join(", ")
                          : "—"}
                      </div>
                      <div>
                        <span className="font-semibold text-[#252033]">
                          {kk ? "2-см (13:00–18:00): " : "2 см (13:00–18:00): "}
                        </span>
                        {todayDuty.shift2.length > 0
                          ? todayDuty.shift2.join(", ")
                          : "—"}
                      </div>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-[#F1ECF8] p-3">
                  <div className="mb-1 flex items-center gap-1.5 font-semibold text-[#252033]">
                    <Cake size={14} className="text-[#57327F]" />
                    <span>
                      {kk
                        ? "Туған күн ескертпесі"
                        : "Напоминание о днях рождения"}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-600">
                    {kk
                      ? "Әкімшілер: Берік Ернұр (08.01.2005), Жолдасбаева Ақерке (27.04.2004), Мұрат Айсара (18.10.2005)."
                      : "Администраторы: Берик Ернур (08.01.2005), Жолдасбаева Акерке (27.04.2004), Мурат Айсара (18.10.2005)."}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {activeAdmin ? (
          <button
            type="button"
            onClick={() => router.push("/profile")}
            title={kk ? activeAdmin.fullNameKk : activeAdmin.fullNameRu}
            className="flex h-10 items-center gap-2 rounded-full border border-[#E3DEEC] bg-[#FAF8FD] pl-1 pr-3 text-[#57327F] transition hover:bg-[#EDE5F8]"
          >
            <SmartAdminPhoto
              admin={activeAdmin}
              className="h-8 w-8 rounded-full object-cover"
              fallbackClassName="flex h-8 w-8 items-center justify-center rounded-full bg-[#57327F] text-xs font-bold text-white"
            />
            <span className="hidden text-xs font-bold sm:inline">
              {activeAdmin.login}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => router.push("/profile")}
            title={kk ? "Профиль бетіне өту" : "Перейти на страницу профиля"}
            className="flex h-10 items-center justify-center rounded-full bg-[#EDE5F8] px-3.5 text-xs font-bold text-[#57327F] transition hover:bg-[#E1D4F4]"
          >
            {kk ? "Профиль" : "Профиль"}
          </button>
        )}
      </div>
    </header>
  );
}