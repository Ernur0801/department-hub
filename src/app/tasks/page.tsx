"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { useLanguage } from "@/context/LanguageContext";
import { supabase } from "@/lib/supabase";
import {
  CheckCircle2,
  Circle,
  ClipboardList,
  Trash2,
  Calendar,
  User,
} from "lucide-react";

interface TaskItem {
  id: string;
  title: string;
  assignee: string | null;
  due_date: string | null;
  status: "in_progress" | "done" | string;
  created_at: string;
}

export default function TasksPage() {
  const { kk } = useLanguage();

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "in_progress" | "done">("all");

  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");
  const [dueDate, setDueDate] = useState("");

  async function fetchTasks() {
    setLoading(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMsg(error.message);
    } else {
      setTasks(data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from("tasks")
      .insert([
        {
          title: title.trim(),
          assignee: assignee.trim() || null,
          due_date: dueDate || null,
          status: "in_progress",
        },
      ])
      .select()
      .single();

    if (error) {
      setErrorMsg(error.message);
    } else if (data) {
      setTasks((prev) => [data, ...prev]);
      setTitle("");
      setAssignee("");
      setDueDate("");
    }

    setSubmitting(false);
  }

  async function handleToggleStatus(task: TaskItem) {
    setErrorMsg(null);
    const nextStatus = task.status === "done" ? "in_progress" : "done";

    const { data, error } = await supabase
      .from("tasks")
      .update({ status: nextStatus })
      .eq("id", task.id)
      .select()
      .single();

    if (error) {
      setErrorMsg(error.message);
    } else if (data) {
      setTasks((prev) => prev.map((item) => (item.id === task.id ? data : item)));
    }
  }

  async function handleDeleteTask(id: string) {
    setErrorMsg(null);

    const { error } = await supabase.from("tasks").delete().eq("id", id);

    if (error) {
      setErrorMsg(error.message);
    } else {
      setTasks((prev) => prev.filter((item) => item.id !== id));
    }
  }

  const filteredTasks = tasks.filter((item) => {
    if (filter === "all") return true;
    return item.status === filter;
  });

  return (
    <AppShell
      title={kk ? "Тапсырмалар" : "Задачи"}
      subtitle={
        kk
          ? "Кафедра тапсырмаларын беру және орындалуын бақылау"
          : "Постановка задач кафедры и контроль исполнения"
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Жаңа тапсырма қосу формасы */}
        <div className="rounded-3xl border border-[#EEEAF3] bg-white p-6 shadow-sm lg:col-span-1">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0EAF8] text-[#593585]">
              <ClipboardList size={20} />
            </div>
            <h3 className="text-base font-bold">
              {kk ? "Жаңа тапсырма" : "Новая задача"}
            </h3>
          </div>

          <form onSubmit={handleAddTask} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">
                {kk ? "Тапсырма атауы *" : "Название задачи *"}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  kk
                    ? "Мысалы: Жылдық есепті дайындау"
                    : "Например: Подготовить годовой отчет"
                }
                className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm outline-none focus:border-[#593585]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">
                {kk ? "Жауапты оқытушы" : "Ответственный"}
              </label>
              <input
                type="text"
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                placeholder={
                  kk ? "Мысалы: Ахметов А.С." : "Например: Ахметов А.С."
                }
                className="w-full rounded-xl border border-[#E3DEEC] px-3.5 py-2 text-sm outline-none focus:border-[#593585]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">
                {kk ? "Орындау мерзімі" : "Срок выполнения"}
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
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
                ? "Тапсырма қосу"
                : "Добавить задачу"}
            </button>
          </form>
        </div>

        {/* Тапсырмалар тізімі */}
        <div className="rounded-3xl border border-[#EEEAF3] bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold">
              {kk
                ? `Тапсырмалар тізімі (${filteredTasks.length})`
                : `Список задач (${filteredTasks.length})`}
            </h3>

            <div className="flex gap-1.5 rounded-xl bg-[#F6F4FA] p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`rounded-lg px-2.5 py-1 transition ${
                  filter === "all"
                    ? "bg-[#593585] text-white"
                    : "text-gray-600 hover:text-[#252033]"
                }`}
              >
                {kk ? "Барлығы" : "Все"}
              </button>
              <button
                type="button"
                onClick={() => setFilter("in_progress")}
                className={`rounded-lg px-2.5 py-1 transition ${
                  filter === "in_progress"
                    ? "bg-[#593585] text-white"
                    : "text-gray-600 hover:text-[#252033]"
                }`}
              >
                {kk ? "Орындалуда" : "В работе"}
              </button>
              <button
                type="button"
                onClick={() => setFilter("done")}
                className={`rounded-lg px-2.5 py-1 transition ${
                  filter === "done"
                    ? "bg-[#593585] text-white"
                    : "text-gray-600 hover:text-[#252033]"
                }`}
              >
                {kk ? "Орындалды" : "Выполнено"}
              </button>
            </div>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-gray-500">
              {kk ? "Деректер жүктелуде..." : "Загрузка данных..."}
            </p>
          ) : filteredTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E3DEEC] p-8 text-center text-sm text-gray-500">
              {kk
                ? "Тапсырмалар табылмады. Жаңа тапсырма қосып көріңіз."
                : "Задачи не найдены. Добавьте новую задачу."}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map((task) => {
                const isDone = task.status === "done";
                return (
                  <div
                    key={task.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-[#EFEBF5] bg-[#FAF9FC] p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(task)}
                        title={
                          isDone
                            ? kk
                              ? "Қайта орындалуға қайтару"
                              : "Вернуть в работу"
                            : kk
                            ? "Орындалды деп белгілеу"
                            : "Отметить выполненной"
                        }
                        className="mt-0.5 text-[#593585] transition hover:opacity-80"
                      >
                        {isDone ? (
                          <CheckCircle2 size={20} className="text-emerald-600" />
                        ) : (
                          <Circle size={20} />
                        )}
                      </button>

                      <div className="space-y-1">
                        <div
                          className={`text-sm font-bold ${
                            isDone
                              ? "text-gray-400 line-through"
                              : "text-[#252033]"
                          }`}
                        >
                          {task.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                          {task.assignee && (
                            <span className="inline-flex items-center gap-1">
                              <User size={13} className="text-[#593585]" />
                              {task.assignee}
                            </span>
                          )}
                          {task.due_date && (
                            <span className="inline-flex items-center gap-1">
                              <Calendar size={13} className="text-[#593585]" />
                              {task.due_date}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(task)}
                        className={`rounded-xl px-2.5 py-1 text-xs font-medium transition ${
                          isDone
                            ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                            : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                        }`}
                      >
                        {isDone
                          ? kk
                            ? "Орындалды"
                            : "Выполнено"
                          : kk
                          ? "Орындалуда"
                          : "В работе"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteTask(task.id)}
                        title={kk ? "Өшіру" : "Удалить"}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 size={14} />
                        {kk ? "Өшіру" : "Удалить"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}