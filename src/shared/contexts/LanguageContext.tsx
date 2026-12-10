import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { LanguageContext, type Language } from './language';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>('en');

  useEffect(() => {
    const saved = localStorage.getItem('kb-language') as Language;
    if (saved === 'en' || saved === 'vi') {
      setLangState(saved);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('kb-language', newLang);
  };

  const toggleLang = () => {
    setLangState((prev) => {
      const newLang = prev === 'en' ? 'vi' : 'en';
      localStorage.setItem('kb-language', newLang);
      return newLang;
    });
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}
