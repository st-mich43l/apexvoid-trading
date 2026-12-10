import { createContext } from 'react';

export type Language = 'en' | 'vi';
export interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
}
export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);
