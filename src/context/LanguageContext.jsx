import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { readJSON, writeJSON } from '../utils/storage';
import { createTranslator } from '../i18n/translations';

const LanguageContext = createContext(null);
const LANG_KEY = 'medicare_lang';

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const stored = readJSON(LANG_KEY, null);
    return stored === 'en' || stored === 'ar' ? stored : 'ar';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title =
      lang === 'ar' ? 'MediCare — حجز المواعيد الطبية' : 'MediCare — Medical Appointment Booking';
    writeJSON(LANG_KEY, lang);
  }, [lang]);

  const setLang = useCallback((next) => {
    if (next === 'ar' || next === 'en') setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'ar' ? 'en' : 'ar'));
  }, []);

  const t = useCallback((key, vars) => createTranslator(lang)(key, vars), [lang]);

  const value = useMemo(() => ({ lang, setLang, toggleLang, t }), [lang, setLang, toggleLang, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
