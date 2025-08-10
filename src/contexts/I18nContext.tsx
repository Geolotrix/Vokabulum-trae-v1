import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

// Import translations
import translationDE from '../assets/locales/de.json'
import translationEN from '../assets/locales/en.json'
import translationES from '../assets/locales/es.json'
import translationLA from '../assets/locales/la.json'

// Define available languages
export const languages = {
  de: { name: 'Deutsch', nativeName: 'Deutsch', flag: '🇩🇪' },
  en: { name: 'English', nativeName: 'English', flag: '🇬🇧' },
  es: { name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  la: { name: 'Latin', nativeName: 'Latina', flag: '🏛️' },
}

// Define language type
export type LanguageCode = keyof typeof languages

// Initialize i18next
i18n
  .use(initReactI18next)
  .init({
    resources: {
      de: { translation: translationDE },
      en: { translation: translationEN },
      es: { translation: translationES },
      la: { translation: translationLA },
    },
    lng: 'de', // Default language
    fallbackLng: 'de',
    interpolation: {
      escapeValue: false, // React already escapes values
    },
  })

interface I18nContextType {
  language: LanguageCode
  changeLanguage: (lang: LanguageCode) => void
  t: typeof i18n.t
  languages: typeof languages
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

export const useI18n = () => {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider')
  }
  return context
}

interface I18nProviderProps {
  children: ReactNode
}

export const I18nProvider = ({ children }: I18nProviderProps) => {
  // Get initial language from localStorage or browser
  const getInitialLanguage = (): LanguageCode => {
    const savedLanguage = localStorage.getItem('language') as LanguageCode | null
    
    if (savedLanguage && Object.keys(languages).includes(savedLanguage)) {
      return savedLanguage
    }
    
    // Check browser language
    const browserLang = navigator.language.split('-')[0] as LanguageCode
    if (Object.keys(languages).includes(browserLang)) {
      return browserLang
    }
    
    return 'de' // Default to German
  }
  
  const [language, setLanguage] = useState<LanguageCode>(getInitialLanguage)
  
  // Update i18n language when state changes
  useEffect(() => {
    i18n.changeLanguage(language)
    localStorage.setItem('language', language)
    // Update document language for accessibility
    document.documentElement.setAttribute('lang', language)
  }, [language])
  
  const changeLanguage = (lang: LanguageCode) => {
    setLanguage(lang)
  }
  
  const value = {
    language,
    changeLanguage,
    t: i18n.t,
    languages,
  }
  
  return (
    <I18nContext.Provider value={value}>
      {children}
    </I18nContext.Provider>
  )
}