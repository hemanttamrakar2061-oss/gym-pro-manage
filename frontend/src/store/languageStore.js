import { create } from 'zustand'
import i18n from '../i18n'

export const useLanguageStore = create((set) => ({
  language: localStorage.getItem('language') || 'en',
  setLanguage: (lang) => {
    localStorage.setItem('language', lang)
    i18n.changeLanguage(lang)
    set({ language: lang })
  },
}))
