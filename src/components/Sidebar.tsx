"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  ChartNoAxesCombined,
  Settings,
  X,
  ChevronRight,
  CalendarCheck,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export default function Sidebar({ mobileOpen, setMobileOpen }: SidebarProps) {
  const { kk } = useLanguage();
  const pathname = usePathname();

  const menu = [
    { icon: LayoutDashboard, label: kk ? "Басты бет" : "Главная", href: "/" },
    { icon: Users, label: kk ? "Оқытушылар базасы" : "База преподавателей", href: "/teachers" },
    { icon: FileText, label: kk ? "Құжаттар" : "Документы", href: "/documents" },
    { icon: CalendarDays, label: kk ? "Кезекшілік кестесі" : "График дежурств", href: "/duty" },
    { icon: ClipboardList, label: kk ? "Тапсырмалар" : "Задачи", href: "/tasks" },
    { icon: GraduationCap, label: kk ? "Ғылыми жұмыстар" : "Научные работы", href: "/science" },
    { icon: CalendarCheck, label: kk ? "Іс-шаралар" : "Мероприятия", href: "/events" },
    { icon: ChartNoAxesCombined, label: kk ? "Статистика" : "Статистика", href: "/statistics" },
  ];

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-[#39205E] text-white transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[82px] items-center justify-between border-b border-white/10 px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <GraduationCap size={26} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-wide">DEPARTMENT</h1>
              <p className="text-xs tracking-[3px] text-purple-200">HUB SYSTEM</p>
            </div>
          </Link>
          <button onClick={() => setMobileOpen(false)} className="lg:hidden">
            <X size={22} />
          </button>
        </div>

        <div className="px-5 pt-8">
          <p className="mb-4 px-3 text-[10px] font-semibold tracking-[2px] text-purple-300">
            {kk ? "НЕГІЗГІ МӘЗІР" : "ГЛАВНОЕ МЕНЮ"}
          </p>

          <nav className="space-y-1">
            {menu.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                    isActive
                      ? "bg-white font-semibold text-[#4B267D] shadow-lg"
                      : "text-purple-100/80 hover:bg-white/10"
                  }`}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                  {isActive && <ChevronRight size={16} className="ml-auto" />}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-5">
          <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
            <div className="mb-2 flex items-center gap-2">
              <Settings size={17} className="text-purple-200" />
              <span className="text-sm font-medium">
                {kk ? "Жүйе параметрлері" : "Настройки системы"}
              </span>
            </div>
            <p className="text-xs leading-5 text-purple-200">
              {kk
                ? "Кафедра жұмысын бір жүйеден басқару."
                : "Управление работой кафедры в одной системе."}
            </p>
          </div>
          <p className="mt-5 text-center text-[10px] text-purple-300/60">
            DEPARTMENT HUB © 2026
          </p>
        </div>
      </aside>
    </>
  );
}