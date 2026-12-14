const prefix = 'travel-companion.i18n.bundle.';
export const localizationCache = {
  read: language => { try { return JSON.parse(localStorage.getItem(prefix + language) || 'null'); } catch { return null; } },
  write: (language, bundle) => localStorage.setItem(prefix + language, JSON.stringify(bundle)),
  language: () => localStorage.getItem('travel-companion.i18n.language') || 'ar',
  setLanguage: language => localStorage.setItem('travel-companion.i18n.language', language)
};
