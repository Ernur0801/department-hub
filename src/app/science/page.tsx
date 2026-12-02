"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { useLanguage } from "@/context/LanguageContext";
import { supabase } from "@/lib/supabase";
import {
  FlaskConical,
  Trash2,
  User,
  BookOpen,
  Calendar,
  ExternalLink,
} from "lucide-react";

interface ScienceWork {
  id: string;
  title: string;
  author: string | null;
  work_type: string | null;
  year: string | null;
  link: string | null;
  created_at: string;
}

export default function SciencePage() {
  const { kk } = useLanguage();

  const [works, setWorks] = useState<ScienceWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [workType, setWorkType] = useState("");
  const [year, setYear] = useState("");
  const [link, setLink] = useState("");

  async function fetchWorks() {
    setLoading(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from("science_works")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMsg(error.message);
    } else {
      setWorks(data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchWorks();
  }, []);

  async function handleAddWork(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from("science_works")
      .insert([
        {
          title: title.trim(),
          author: author.trim() || null,
          work_type: workType.trim() || null,
          year: year.trim() || null,
          link: link.trim() || null,
        },
      ])
      .select()
      .single();

    if (error) {
      setErrorMsg(error.message);
    } else if (data) {
      setWorks((prev) => [data, ...prev]);
      setTitle("");
      setAuthor("");
      setWorkType("");
      setYear("");
      setLink("");
    }

    setSubmitting(false);
  }

  async function handleDeleteWork(id: string) {
    setErrorMsg(null);

    const { error } = await supabase.from("science_works").delete().eq("id", id);

    if (error) {
      setErrorMsg(error.message);
    } else {
      setWorks((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <AppShell
      title={kk ? "Ғылыми жұмыстар" : "Научные работы"}
      subtitle={
        kk
          ? "Кафедраның ғылыми мақалалары, жобалары мен жарияланымдары"
          : "Научные статьи, проекты и публикации кафедры"
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Жаңа ғылыми жұмыс қосу формасы */}
        <div className="rounded-3xl border border-[#EEEAF3] bg-white p-6 shadow-sm lg:col-span-1">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0EAF8] text-[#593585]">
              <FlaskConical size={20} />
            </div>
            <h3 className="text-base font-bold">
              {kk ? "Жұмыс қосу" : "Добавить работу"}
            </h3>
          </div>

          <form onSubmit={handleAddWork} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">
                {kk ? "Тақырыбы / Атауы *" : "Название работы *"}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  kk
                    ? "Мысалы: Мәліметтерді талдау әдістері"
                    : "Например: Методы анализа данных"
                }
                className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm outline-none focus:border-[#593585]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">
                {kk ? "Автор / Зерттеуші" : "Автор / Исследователь"}
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder={
                  kk ? "Мысалы: Ахметов А.С." : "Например: Ахметов А.С."
                }
                className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm outline-none focus:border-[#593585]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">
                {kk ? "Жұмыс түрі" : "Тип работы"}
              </label>
              <input
                type="text"
                value={workType}
                onChange={(e) => setWorkType(e.target.value)}
                placeholder={
                  kk ? "Мысалы: Scopus мақала, Грант, Конференция" : "Например: Статья, Грант"
                }
                className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm outline-none focus:border-[#593585]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">
                {kk ? "Жылы" : "Год"}
              </label>
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2026"
                className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm outline-none focus:border-[#593585]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">
                {kk ? "Сілтеме (DOI / URL)" : "Ссылка (DOI / URL)"}
              </label>
              <input
                type="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://..."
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

        {/* Ғылыми жұмыстар тізімі */}
        <div className="rounded-3xl border border-[#EEEAF3] bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold">
              {kk
                ? `Ғылыми жұмыстар тізімі (${works.length})`
                : `Список научных работ (${works.length})`}
            </h3>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-gray-500">
              {kk ? "Деректер жүктелуде..." : "Загрузка данных..."}
            </p>
          ) : works.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E3DEEC] p-8 text-center text-sm text-gray-500">
              {kk
                ? "Ғылыми жұмыстар тізімі бос. Сол жақтағы форма арқылы жаңа жазба қосыңыз."
                : "Список научных работ пока пуст. Добавьте запись через форму слева."}
            </div>
          ) : (
            <div className="space-y-3">
              {works.map((work) => (
                <div
                  key={work.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[#EFEBF5] bg-[#FAF9FC] p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="font-bold text-[#252033]">{work.title}</div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                      {work.author && (
                        <span className="inline-flex items-center gap-1">
                          <User size={13} className="text-[#593585]" />
                          {work.author}
                        </span>
                      )}
                      {work.work_type && (
                        <span className="inline-flex items-center gap-1">
                          <BookOpen size={13} className="text-[#593585]" />
                          {work.work_type}
                        </span>
                      )}
                      {work.year && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={13} className="text-[#593585]" />
                          {work.year}
                        </span>
                      )}
                      {work.link && (
                        <a
                          href={work.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[#593585] hover:underline"
                        >
                          <ExternalLink size={13} />
                          {kk ? "Сілтемені ашу" : "Открыть ссылку"}
                        </a>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteWork(work.id)}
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