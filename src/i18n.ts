import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import Backend from 'i18next-http-backend';

// Import translations
import enTranslation from './assets/locales/en.json';
import deTranslation from './assets/locales/de.json';
import esTranslation from './assets/locales/es.json';
import laTranslation from './assets/locales/la.json';

// Configure i18next
i18n
  // Load translations from HTTP backend
  .use(Backend)
  // Detect user language
  .use(LanguageDetector)
  // Pass the i18n instance to react-i18next
  .use(initReactI18next)
  // Initialize i18next
  .init({
    // Default language
    fallbackLng: 'de',
    // Debug mode in development
    debug: process.env.NODE_ENV === 'development',
    // Detect and cache language on client
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
    // Namespace for translations
    ns: ['translations'],
    defaultNS: 'translations',
    // Preload translations
    resources: {
      en: {
        translations: enTranslation,
      },
      de: {
        translations: deTranslation,
      },
      es: {
        translations: esTranslation,
      },
      la: {
        translations: laTranslation,
      },
    },
    // Interpolation options
    interpolation: {
      escapeValue: false, // React already escapes values
    },
    // React options
    react: {
      useSuspense: true,
    },
  });

export default i18n;