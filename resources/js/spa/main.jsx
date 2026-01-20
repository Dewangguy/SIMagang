import React from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App.jsx';
import { initI18n } from './i18n.js';
import { ErrorBoundary } from './ui/ErrorBoundary.jsx';

const rootEl = document.getElementById('app');

if (rootEl) {
    void (async () => {
        try {
            await initI18n();
            createRoot(rootEl).render(
                <React.StrictMode>
                    <ErrorBoundary>
                        <App />
                    </ErrorBoundary>
                </React.StrictMode>
            );
        } catch (err) {
            // Fallback if React cannot render at all
            // eslint-disable-next-line no-console
            console.error('Bootstrap failed:', err);
            rootEl.innerHTML =
                '<div style="padding:16px;font-family:ui-sans-serif,system-ui;color:#0f172a">'
                + '<h1 style="font-size:18px;font-weight:700">Aplikasi gagal dimuat</h1>'
                + '<p style="margin-top:8px">Buka DevTools (F12) → Console untuk detail.</p>'
                + `<pre style="margin-top:12px;white-space:pre-wrap;color:#b91c1c">${String(err?.message ?? err)}</pre>`
                + '</div>';
        }
    })();
}

