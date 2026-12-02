"use client";

import AppShell from "@/components/AppShell";
import { useLanguage } from "@/context/LanguageContext";
import { Construction } from "lucide-react";

interface ModulePlaceholderProps {
  titleKk: string;
  titleRu: string;
  subtitleKk?: string;
  subtitleRu?: string;
}

export default function ModulePlaceholder({
  titleKk,
  titleRu,
  subtitleKk = "Кафедра модулі",
  subtitleRu = "Модуль кафедры",
}: ModulePlaceholderProps) {
  const { kk } = useLanguage();

  return (
    <AppShell
      title={kk ? titleKk : titleRu}
      subtitle={kk ? subtitleKk : subtitleRu}
    >
      <div className="rounded-3xl border border-[#EEEAF3] bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0EAF8] text-[#593585]">
          <Construction size={28} />
        </div>
        <h3 className="text-xl font-bold">{kk ? titleKk : titleRu}</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
          {kk
            ? "Бұл бөлімнің құрылымы дайын. Келесі кезеңде дерекқор мен негізгі функциялары қосылады."
            : "Структура этого раздела готова. На следующем этапе будут подключены база данных и основные функции."}
        </p>
      </div>
    </AppShell>
  );
}