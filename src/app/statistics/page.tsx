"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { useLanguage } from "@/context/LanguageContext";
import { supabase } from "@/lib/supabase";
import {
  Users,
  ClipboardList,
  FileText,
  CalendarClock,
  FlaskConical,
  CalendarDays,
  BarChart3,
  RefreshCw,
} from "lucide-react";

interface StatsData {
  teachers: number;
  tasksTotal: number;
  tasksDone: number;
  documents: number;
  duties: number;
  scienceWorks: number;
  events: number;
}

export default function StatisticsPage() {
  const { kk } = useLanguage();

  const [stats, setStats] = useState<StatsData>({
    teachers: 0,
    tasksTotal: 0,
    tasksDone: 0,
    documents: 0,
    duties: 0,
    scienceWorks: 0,
    events: 0,
  });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function fetchAllStats() {
    setLoading(true);
    setErrorMsg(null);

    try {
      const [
        teachersRes,
        tasksRes,
        documentsRes,
        dutiesRes,
        scienceRes,
        eventsRes,
      ] = await Promise.all([
        supabase.from("teachers").select("id", { count: "exact", head: true }),
        supabase.from("tasks").select("id, status"),
        supabase.from("documents").select("id", { count: "exact", head: true }),
        supabase
          .from("duty_schedule")
          .select("id", { count: "exact", head: true }),
        supabase
          .from("science_works")
          .select("id", { count: "exact", head: true }),
        supabase.from("events").select("id", { count: "exact", head: true }),
      ]);

      const firstError =
        teachersRes.error ||
        tasksRes.error ||
        documentsRes.error ||
        dutiesRes.error ||
        scienceRes.error ||
        eventsRes.error;

      if (firstError) {
        setErrorMsg(firstError.message);
      } else {
        const taskList = tasksRes.data ?? [];
        const doneCount = taskList.filter((t) => t.status === "done").length;

        setStats({
          teachers: teachersRes.count ?? 0,
          tasksTotal: taskList.length,
          tasksDone: doneCount,
          documents: documentsRes.count ?? 0,
          duties: dutiesRes.count ?? 0,
          scienceWorks: scienceRes.count ?? 0,
          events: eventsRes.count ?? 0,
        });
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error loading stats");
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchAllStats();
  }, []);

  const completionPercent =
    stats.tasksTotal > 0
      ? Math.round((stats.tasksDone / stats.tasksTotal) * 100)
      : 0;

  const cards = [
    {
      label: kk ? "Оқытушылар" : "Преподаватели",
      value: stats.teachers,
      icon: Users,
    },
    {
      label: kk ? "Тапсырмалар" : "Задачи",
      value: stats.tasksTotal,
      icon: ClipboardList,
    },
    {
      label: kk ? "Құжаттар" : "Документы",
      value: stats.documents,
      icon: FileText,
    },
    {
      label: kk ? "Кезекшіліктер" : "Дежурства",
      value: stats.duties,
      icon: CalendarClock,
    },
    {
      label: kk ? "Ғылыми жұмыстар" : "Научные работы",
      value: stats.scienceWorks,
      icon: FlaskConical,
    },
    {
      label: kk ? "Іс-шаралар" : "Мероприятия",
      value: stats.events,
      icon: CalendarDays,
    },
  ];

  const totalRecords =
    stats.teachers +
    stats.tasksTotal +
    stats.documents +
    stats.duties +
    stats.scienceWorks +
    stats.events;

  return (
    <AppShell
      title={kk ? "Статистика" : "Статистика"}
      subtitle={
        kk
          ? "Кафедра модулдері бойынша жиынтық көрсеткіштер"
          : "Сводные показатели по модулям кафедры"
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#252033]">
            <BarChart3 size={18} className="text-[#593585]" />
            <span>
              {kk
                ? `Барлық тіркелген жазбалар: ${totalRecords}`
                : `Всего записей в системе: ${totalRecords}`}
            </span>
          </div>

          <button
            type="button"
            onClick={fetchAllStats}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E3DEEC] bg-white px-3.5 py-2 text-xs font-semibold text-[#593585] transition hover:bg-[#F6F4FA]"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            {kk ? "Жаңарту" : "Обновить"}
          </button>
        </div>

        {errorMsg && (
          <p className="rounded-xl bg-red-50 p-3 text-xs text-red-600">
            {errorMsg}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="flex items-center justify-between rounded-3xl border border-[#EEEAF3] bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="text-xs font-medium text-gray-500">
                    {card.label}
                  </div>
                  <div className="mt-1 text-2xl font-bold text-[#252033]">
                    {loading ? "..." : card.value}
                  </div>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F0EAF8] text-[#593585]">
                  <Icon size={20} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Тапсырмалардың орындалу деңгейі */}
        <div className="rounded-3xl border border-[#EEEAF3] bg-white p-6 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-bold text-[#252033]">
              {kk
                ? "Тапсырмалардың орындалу көрсеткіші"
                : "Прогресс выполнения задач"}
            </span>
            <span className="font-bold text-[#593585]">
              {stats.tasksDone} / {stats.tasksTotal} ({completionPercent}%)
            </span>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-[#F0EAF8]">
            <div
              className="h-full rounded-full bg-[#593585] transition-all duration-300"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
        </div>
      </div>
    </AppShell>
  );
}