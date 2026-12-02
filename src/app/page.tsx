"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { useLanguage } from "@/context/LanguageContext";
import { supabase } from "@/lib/supabase";
import {
  Users,
  ClipboardList,
  FileText,
  CalendarDays,
  CalendarClock,
  FlaskConical,
  BarChart3,
  ArrowUpRight,
} from "lucide-react";

interface RecentTask {
  id: string;
  title: string;
  status: string;
  due_date: string | null;
}

interface RecentEvent {
  id: string;
  title: string;
  event_date: string | null;
  location: string | null;
}

export default function HomePage() {
  const { kk } = useLanguage();

  const [counts, setCounts] = useState({
    teachers: 0,
    tasksActive: 0,
    documents: 0,
    events: 0,
  });
  const [recentTasks, setRecentTasks] = useState<RecentTask[]>([]);
  const [recentEvents, setRecentEvents] = useState<RecentEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);

      const [
        teachersRes,
        tasksRes,
        documentsRes,
        eventsCountRes,
        recentTasksRes,
        recentEventsRes,
      ] = await Promise.all([
        supabase.from("teachers").select("id", { count: "exact", head: true }),
        supabase.from("tasks").select("id, status"),
        supabase.from("documents").select("id", { count: "exact", head: true }),
        supabase.from("events").select("id", { count: "exact", head: true }),
        supabase
          .from("tasks")
          .select("id, title, status, due_date")
          .order("created_at", { ascending: false })
          .limit(4),
        supabase
          .from("events")
          .select("id, title, event_date, location")
          .order("created_at", { ascending: false })
          .limit(4),
      ]);

      const activeTasksCount = (tasksRes.data ?? []).filter(
        (t) => t.status !== "done"
      ).length;

      setCounts({
        teachers: teachersRes.count ?? 0,
        tasksActive: activeTasksCount,
        documents: documentsRes.count ?? 0,
        events: eventsCountRes.count ?? 0,
      });

      setRecentTasks(recentTasksRes.data ?? []);
      setRecentEvents(recentEventsRes.data ?? []);
      setLoading(false);
    }

    loadDashboard();
  }, []);

  const summaryCards = [
    {
      href: "/teachers",
      label: kk ? "Оқытушылар" : "Преподаватели",
      value: counts.teachers,
      icon: Users,
    },
    {
      href: "/tasks",
      label: kk ? "Орындалудағы тапсырмалар" : "Задач в работе",
      value: counts.tasksActive,
      icon: ClipboardList,
    },
    {
      href: "/documents",
      label: kk ? "Құжаттар" : "Документы",
      value: counts.documents,
      icon: FileText,
    },
    {
      href: "/events",
      label: kk ? "Іс-шаралар" : "Мероприятия",
      value: counts.events,
      icon: CalendarDays,
    },
  ];

  const quickModules = [
    {
      href: "/teachers",
      title: kk ? "Оқытушылар базасы" : "База преподавателей",
      desc: kk ? "ПОҚ тізімі мен байланыстары" : "Список и контакты ППС",
      icon: Users,
    },
    {
      href: "/documents",
      title: kk ? "Құжаттар" : "Документы",
      desc: kk ? "Хаттамалар, бұйрықтар мен есептер" : "Протоколы, приказы и отчеты",
      icon: FileText,
    },
    {
      href: "/duty",
      title: kk ? "Кезекшілік кестесі" : "График дежурств",
      desc: kk ? "Кезекшілік күндері мен ауысымдар" : "Даты и смены дежурств",
      icon: CalendarClock,
    },
    {
      href: "/tasks",
      title: kk ? "Тапсырмалар" : "Задачи",
      desc: kk ? "Тапсырмаларды бөлу және бақылау" : "Постановка и контроль задач",
      icon: ClipboardList,
    },
    {
      href: "/science",
      title: kk ? "Ғылыми жұмыстар" : "Научные работы",
      desc: kk ? "Мақалалар, гранттар мен баяндамалар" : "Статьи, гранты и доклады",
      icon: FlaskConical,
    },
    {
      href: "/events",
      title: kk ? "Іс-шаралар" : "Мероприятия",
      desc: kk ? "Семинарлар мен конференциялар" : "Семинары и конференции",
      icon: CalendarDays,
    },
    {
      href: "/statistics",
      title: kk ? "Статистика" : "Статистика",
      desc: kk ? "Жиынтық есеп және орындалу пайызы" : "Сводка и прогресс задач",
      icon: BarChart3,
    },
  ];

  return (
    <AppShell
      title={kk ? "Басты бет" : "Главная"}
      subtitle={
        kk
          ? "Кафедра жұмысын үйлестіру және басқару орталығы"
          : "Центр управления и координации работы кафедры"
      }
    >
      <div className="space-y-6">
        {/* Негізгі көрсеткіштер */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between rounded-3xl border border-[#EEEAF3] bg-white p-5 shadow-sm transition hover:border-[#593585]/40"
              >
                <div>
                  <div className="text-xs font-medium text-gray-500">
                    {item.label}
                  </div>
                  <div className="mt-1 text-2xl font-bold text-[#252033]">
                    {loading ? "..." : item.value}
                  </div>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F0EAF8] text-[#593585]">
                  <Icon size={20} />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Соңғы тапсырмалар мен іс-шаралар */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-[#EEEAF3] bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#252033]">
                {kk ? "Соңғы тапсырмалар" : "Последние задачи"}
              </h3>
              <Link
                href="/tasks"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#593585] hover:underline"
              >
                {kk ? "Барлығы" : "Все"}
                <ArrowUpRight size={14} />
              </Link>
            </div>

            {loading ? (
              <p className="py-4 text-sm text-gray-500">
                {kk ? "Жүктелуде..." : "Загрузка..."}
              </p>
            ) : recentTasks.length === 0 ? (
              <p className="py-4 text-sm text-gray-500">
                {kk ? "Әзірге тапсырмалар жоқ." : "Задач пока нет."}
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between rounded-2xl border border-[#EFEBF5] bg-[#FAF9FC] px-4 py-3 text-sm"
                  >
                    <span className="font-medium text-[#252033]">
                      {task.title}
                    </span>
                    <span
                      className={`rounded-lg px-2.5 py-0.5 text-xs font-medium ${
                        task.status === "done"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {task.status === "done"
                        ? kk
                          ? "Орындалды"
                          : "Выполнено"
                        : kk
                        ? "Орындалуда"
                        : "В работе"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#EEEAF3] bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#252033]">
                {kk ? "Соңғы іс-шаралар" : "Последние мероприятия"}
              </h3>
              <Link
                href="/events"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#593585] hover:underline"
              >
                {kk ? "Барлығы" : "Все"}
                <ArrowUpRight size={14} />
              </Link>
            </div>

            {loading ? (
              <p className="py-4 text-sm text-gray-500">
                {kk ? "Жүктелуде..." : "Загрузка..."}
              </p>
            ) : recentEvents.length === 0 ? (
              <p className="py-4 text-sm text-gray-500">
                {kk ? "Әзірге іс-шаралар жоқ." : "Мероприятий пока нет."}
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between rounded-2xl border border-[#EFEBF5] bg-[#FAF9FC] px-4 py-3 text-sm"
                  >
                    <span className="font-medium text-[#252033]">
                      {ev.title}
                    </span>
                    <span className="text-xs text-gray-500">
                      {ev.event_date || ev.location || ""}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Бөлімдерге жылдам өту */}
        <div className="rounded-3xl border border-[#EEEAF3] bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-base font-bold text-[#252033]">
            {kk ? "Жүйе бөлімдері" : "Разделы системы"}
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {quickModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.href}
                  href={mod.href}
                  className="group flex items-start gap-3 rounded-2xl border border-[#EFEBF5] bg-[#FAF9FC] p-4 transition hover:border-[#593585]/40 hover:bg-[#F6F3FA]"
                >
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0EAF8] text-[#593585]">
                    <Icon size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-sm font-bold text-[#252033] group-hover:text-[#593585]">
                      <span>{mod.title}</span>
                      <ArrowUpRight size={14} className="opacity-70" />
                    </div>
                    <p className="mt-0.5 text-xs text-gray-500">{mod.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}