"use client";

import React, { createContext, useContext, useState } from "react";

type Lang = "kk" | "ru";

interface LanguageContextType {
  lang: Lang;
  kk: boolean;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("kk");

  const toggleLang = () => {
    setLang((prev) => (prev === "kk" ? "ru" : "kk"));
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        kk: lang === "kk",
        setLang,
        toggleLang,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}