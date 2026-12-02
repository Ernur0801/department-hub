"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { useLanguage } from "@/context/LanguageContext";
import { supabase } from "@/lib/supabase";
import {
  CalendarDays,
  Trash2,
  MapPin,
  User,
  Calendar,
} from "lucide-react";

interface EventItem {
  id: string;
  title: string;
  event_date: string | null;
  location: string | null;
  organizer: string | null;
  created_at: string;
}

export default function EventsPage() {
  const { kk } = useLanguage();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [organizer, setOrganizer] = useState("");

  async function fetchEvents() {
    setLoading(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from("events")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMsg(error.message);
    } else {
      setEvents(data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchEvents();
  }, []);

  async function handleAddEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from("events")
      .insert([
        {
          title: title.trim(),
          event_date: eventDate || null,
          location: location.trim() || null,
          organizer: organizer.trim() || null,
        },
      ])
      .select()
      .single();

    if (error) {
      setErrorMsg(error.message);
    } else if (data) {
      setEvents((prev) => [data, ...prev]);
      setTitle("");
      setEventDate("");
      setLocation("");
      setOrganizer("");
    }

    setSubmitting(false);
  }

  async function handleDeleteEvent(id: string) {
    setErrorMsg(null);

    const { error } = await supabase.from("events").delete().eq("id", id);

    if (error) {
      setErrorMsg(error.message);
    } else {
      setEvents((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <AppShell
      title={kk ? "Іс-шаралар" : "Мероприятия"}
      subtitle={
        kk
          ? "Кафедра семинарлары, конференциялары және іс-шаралар күнтізбесі"
          : "Календарь семинаров, конференций и мероприятий кафедры"
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Жаңа іс-шара қосу формасы */}
        <div className="rounded-3xl border border-[#EEEAF3] bg-white p-6 shadow-sm lg:col-span-1">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0EAF8] text-[#593585]">
              <CalendarDays size={20} />
            </div>
            <h3 className="text-base font-bold">
              {kk ? "Іс-шара қосу" : "Добавить мероприятие"}
            </h3>
          </div>

          <form onSubmit={handleAddEvent} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">
                {kk ? "Іс-шара атауы *" : "Название мероприятия *"}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  kk
                    ? "Мысалы: Әдістемелік семинар"
                    : "Например: Методический семинар"
                }
                className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm outline-none focus:border-[#593585]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">
                {kk ? "Өтетін күні" : "Дата проведения"}
              </label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm outline-none focus:border-[#593585]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">
                {kk ? "Өтетін орны" : "Место проведения"}
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={
                  kk ? "Мысалы: Акт залы / 205 каб." : "Например: Актовый зал / ауд. 205"
                }
                className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm outline-none focus:border-[#593585]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">
                {kk ? "Жауапты / Ұйымдастырушы" : "Ответственный / Организатор"}
              </label>
              <input
                type="text"
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                placeholder={
                  kk ? "Мысалы: Ахметов А.С." : "Например: Ахметов А.С."
                }
                className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm outline-none focus:border-[#593585]"
              />
            </div>

            {errorMsg && (
              <p className="rounded-xl bg-red-50 p-2.5 text-xs text-red-600">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#593585] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#47296B] disabled:opacity-60"
            >
              {submitting
                ? kk
                  ? "Сақталуда..."
                  : "Сохранение..."
                : kk
                ? "Сақтау"
                : "Сохранить"}
            </button>
          </form>
        </div>

        {/* Іс-шаралар тізімі */}
        <div className="rounded-3xl border border-[#EEEAF3] bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold">
              {kk
                ? `Іс-шаралар тізімі (${events.length})`
                : `Список мероприятий (${events.length})`}
            </h3>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-gray-500">
              {kk ? "Деректер жүктелуде..." : "Загрузка данных..."}
            </p>
          ) : events.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E3DEEC] p-8 text-center text-sm text-gray-500">
              {kk
                ? "Іс-шаралар тізімі бос. Сол жақтағы форма арқылы жаңа іс-шара қосыңыз."
                : "Список мероприятий пока пуст. Добавьте запись через форму слева."}
            </div>
          ) : (
            <div className="space-y-3">
              {events.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[#EFEBF5] bg-[#FAF9FC] p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="font-bold text-[#252033]">{item.title}</div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                      {item.event_date && (
                        <span className="inline-flex items-center gap-1 font-medium text-[#593585]">
                          <Calendar size={13} />
                          {item.event_date}
                        </span>
                      )}
                      {item.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} className="text-[#593585]" />
                          {item.location}
                        </span>
                      )}
                      {item.organizer && (
                        <span className="inline-flex items-center gap-1">
                          <User size={13} className="text-[#593585]" />
                          {item.organizer}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(item.id)}
                    title={kk ? "Өшіру" : "Удалить"}
                    className="inline-flex items-center gap-1 self-end rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 sm:self-center"
                  >
                    <Trash2 size={14} />
                    {kk ? "Өшіру" : "Удалить"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}