"use client";

import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { useLanguage } from "@/context/LanguageContext";

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export default function AppShell({ children, title, subtitle }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { kk } = useLanguage();

  return (
    <div className="min-h-screen bg-[#F7F6FA] text-[#252033]">
      <div className="flex min-h-screen">
        <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

        <main className="min-w-0 flex-1">
          <Header
            onOpenMobileMenu={() => setMobileOpen(true)}
            title={title}
            subtitle={subtitle}
          />

          <div className="mx-auto max-w-[1500px] p-5 sm:p-8">
            {children}

            <footer className="mt-10 border-t border-[#EDEAF2] py-5 text-center text-xs text-gray-400">
              Department Hub © 2026 ·{" "}
              {kk ? "Кафедраның жұмыс жүйесі" : "Рабочая система кафедры"}
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}