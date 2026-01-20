import React from 'react';
import { useTranslation } from 'react-i18next';

export function LanguageSwitcher() {
    const { t, i18n } = useTranslation();

    function setLang(lang) {
        void i18n.changeLanguage(lang);
        try {
            localStorage.setItem('lang', lang);
        } catch {
            // ignore storage access errors
        }
        document.documentElement.setAttribute('lang', lang);
    }

    return (
        <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="lang">
                {t('app.language')}
            </label>
            <select
                id="lang"
                className="h-9 rounded border border-[color:var(--color-border)] bg-white px-2 text-sm focus-ring"
                value={i18n.language}
                onChange={(e) => setLang(e.target.value)}
            >
                <option value="id">{t('app.indonesian')}</option>
                <option value="en">{t('app.english')}</option>
            </select>
        </div>
    );
}
