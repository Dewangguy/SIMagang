import React, { useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { LanguageSwitcher } from '../ui/LanguageSwitcher.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

const NAV_DEFS = [
    { to: '/dashboard', key: 'dashboard', roles: ['admin', 'pembimbing', 'peserta'] },
    { to: '/absensi', key: 'absensi', roles: ['admin', 'pembimbing', 'peserta'] },
    { to: '/logbook', key: 'logbook', roles: ['admin', 'pembimbing', 'peserta'] },
    { to: '/tugas', key: 'tugas', roles: ['admin', 'pembimbing', 'peserta'] },
    { to: '/data-magang', key: 'dataMagang', roles: ['admin'] },
    { to: '/supervisor', key: 'supervisor', roles: ['admin'] },
    { to: '/peserta-bimbingan', key: 'pesertaBimbingan', roles: ['admin', 'pembimbing'] },
    { to: '/laporan', key: 'laporan', roles: ['admin', 'pembimbing', 'peserta'] },
    { to: '/evaluasi', key: 'evaluasi', roles: ['admin', 'pembimbing', 'peserta'] },
    { to: '/notifikasi', key: 'notifikasi', roles: ['admin', 'pembimbing', 'peserta'] },
    { to: '/permintaan', key: 'permintaan', roles: ['admin', 'peserta'] },
    { to: '/divisi', key: 'divisi', roles: ['admin'] },
    { to: '/pengaturan', key: 'pengaturan', roles: ['admin'] },
    { to: '/audit', key: 'audit', roles: ['admin'] },
    { to: '/profil', key: 'profil', roles: ['admin', 'pembimbing', 'peserta'] },
    { to: '/bantuan', key: 'bantuan', roles: ['admin', 'pembimbing', 'peserta'] },
];

function cx(...parts) {
    return parts.filter(Boolean).join(' ');
}

function Breadcrumbs({ navItems }) {
    const { t } = useTranslation();
    const location = useLocation();

    const current = useMemo(() => {
        const match = navItems.find((i) => i.to === location.pathname);
        return match ? t(`nav.${match.key}`) : '';
    }, [location.pathname, navItems, t]);

    return (
        <nav aria-label="Breadcrumb" className="text-sm text-[color:var(--color-text-muted)]">
            <ol className="flex items-center gap-2">
                <li>
                    <a href="/dashboard" className="underline underline-offset-4 focus-ring">
                        {t('nav.dashboard')}
                    </a>
                </li>
                {current ? <li aria-hidden="true">/</li> : null}
                {current ? <li aria-current="page" className="text-[color:var(--color-text)]">{current}</li> : null}
            </ol>
        </nav>
    );
}

export function AppLayout() {
    const { t } = useTranslation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navigate = useNavigate();
    const { logout, user } = useAuth();

    const role = user?.role;
    const navItems = useMemo(() => {
        if (!role) return NAV_DEFS.filter((i) => i.to === '/dashboard');
        return NAV_DEFS.filter((i) => (i.roles?.length ? i.roles.includes(role) : true));
    }, [role]);

    return (
        <div className="min-h-screen bg-[color:var(--color-bg)] text-[color:var(--color-text)]">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus-rounded focus-ring bg-white px-3 py-2"
            >
                {t('app.skipToContent')}
            </a>

            <div className="flex">
                <aside
                    className={cx(
                        'border-r border-[color:var(--color-border)] bg-white',
                        'w-72 shrink-0',
                        'fixed inset-y-0 left-0 z-40 md:static',
                        sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
                        'transition-transform'
                    )}
                    aria-label="Sidebar"
                >
                    <div className="h-16 px-4 flex items-center justify-between border-b border-[color:var(--color-border)]">
                        <div className="font-semibold leading-tight">
                            <div className="text-sm text-[color:var(--color-text-muted)]">{t('app.name')}</div>
                        </div>
                        <button
                            type="button"
                            className="md:hidden focus-ring rounded px-2 py-1 text-sm"
                            aria-label="Tutup sidebar"
                            onClick={() => setSidebarOpen(false)}
                        >
                            ✕
                        </button>
                    </div>

                    <nav className="p-2" aria-label="Primary">
                        <ul className="space-y-1">
                            {navItems.map((item) => (
                                <li key={item.to}>
                                    <NavLink
                                        to={item.to}
                                        className={({ isActive }) =>
                                            cx(
                                                'block rounded px-3 py-2 text-sm',
                                                'hover:bg-[color:var(--color-surface-2)]',
                                                'focus-ring',
                                                isActive
                                                    ? 'bg-[color:var(--color-surface-2)] font-medium'
                                                    : 'text-[color:var(--color-text)]'
                                            )
                                        }
                                        onClick={() => setSidebarOpen(false)}
                                    >
                                        {t(`nav.${item.key}`)}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </aside>

                <div className="flex-1 md:pl-0 pl-0">
                    <header className="sticky top-0 z-30 bg-white border-b border-[color:var(--color-border)]">
                        <div className="h-16 px-4 flex items-center gap-3">
                            <button
                                type="button"
                                className="md:hidden focus-ring rounded px-2 py-1 text-sm"
                                aria-label="Buka sidebar"
                                onClick={() => setSidebarOpen(true)}
                            >
                                ☰
                            </button>

                            <div className="flex-1 min-w-0">
                                <Breadcrumbs navItems={navItems} />
                            </div>

                            <label className="hidden sm:flex items-center gap-2" aria-label={t('common.search')}>
                                <span className="sr-only">{t('common.search')}</span>
                                <input
                                    type="search"
                                    className="h-9 w-56 rounded border border-[color:var(--color-border)] bg-white px-3 text-sm focus-ring"
                                    placeholder={t('common.search')}
                                />
                            </label>

                            <LanguageSwitcher />

                            <button
                                type="button"
                                className="focus-ring rounded border border-[color:var(--color-border)] bg-white px-3 py-2 text-sm"
                                onClick={async () => {
                                    await logout();
                                    navigate('/login');
                                }}
                            >
                                {t('common.logout')}
                            </button>
                        </div>
                    </header>

                    <main id="main" className="p-4 md:p-6">
                        <Outlet />
                    </main>
                </div>
            </div>

            {sidebarOpen ? (
                <button
                    type="button"
                    className="fixed inset-0 z-30 bg-black/30 md:hidden"
                    aria-label="Tutup overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            ) : null}
        </div>
    );
}
