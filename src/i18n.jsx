import { createContext, useContext, useEffect, useState } from 'react';

const Lang = createContext(null);

/* Строки пишутся рядом с разметкой: t('по-русски', 'o‘zbekcha'). */
export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('kinderin-lang') || 'ru');
  useEffect(() => { localStorage.setItem('kinderin-lang', lang); document.documentElement.lang = lang; }, [lang]);
  const t = (ru, uz) => (lang === 'uz' ? uz : ru);
  return <Lang.Provider value={{ lang, setLang, t }}>{children}</Lang.Provider>;
}

export const useLang = () => useContext(Lang);
