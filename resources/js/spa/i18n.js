import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import id from './locales/id.json';
import en from './locales/en.json';

const DEFAULT_LANG = 'id';
let initialized = false;

function getInitialLanguage() {
    const htmlLang = document?.documentElement?.getAttribute('lang');
    if (htmlLang && ['id', 'en'].includes(htmlLang)) return htmlLang;

    try {
        const stored = localStorage.getItem('lang');
        if (stored && ['id', 'en'].includes(stored)) return stored;
    } catch {
        // ignore storage access errors
    }

    return DEFAULT_LANG;
}

export async function initI18n() {
    if (initialized) return;
    initialized = true;

    await i18n.use(initReactI18next).init({
        resources: {
            id: { translation: id },
            en: { translation: en },
        },
        lng: getInitialLanguage(),
        fallbackLng: DEFAULT_LANG,
        interpolation: { escapeValue: false },
    });
}

export { i18n };
