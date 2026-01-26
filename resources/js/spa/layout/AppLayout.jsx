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
    { to: '/permintaan', key: 'permintaan', roles: ['admin'] },
    { to: '/divisi', key: 'divisi', roles: ['admin'] },
    { to: '/audit', key: 'audit', roles: ['admin', 'pembimbing', 'peserta'] },
    { to: '/profil', key: 'profil', roles: ['admin', 'pembimbing', 'peserta'] },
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
                    <a href="/dashboard" className="hover:underline underline-offset-4 focus-ring rounded">
                        Home
                    </a>
                </li>
                {current ? <li aria-hidden="true">/</li> : null}
                {current ? <li aria-current="page" className="text-[color:var(--color-text)]">{current}</li> : null}
            </ol>
        </nav>
    );
}

function Avatar({ name }) {
    const initial = (name || '?').trim().slice(0, 1).toUpperCase();
    return (
        <div
            className="h-8 w-8 shrink-0 rounded-full bg-[color:var(--color-surface-2)] text-[color:var(--color-text)] flex items-center justify-center text-sm font-semibold"
            aria-hidden="true"
        >
            {initial}
        </div>
    );
}

function NavIcon({ name, className }) {
    const base = 'h-5 w-5';
    const common = {
        className: cx(base, className),
        viewBox: '0 0 24 24',
        fill: 'none',
        xmlns: 'http://www.w3.org/2000/svg',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
    };

    switch (name) {
        case 'dashboard':
            return (
                <svg {...common}>
                    <path d="M3 10.5 12 3l9 7.5" />
                    <path d="M5 10v10h14V10" />
                </svg>
            );
        case 'absensi':
            return (
                <svg {...common}>
                    <path d="M9 11l2 2 4-4" />
                    <path d="M7 3h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
                    <path d="M9 3v4h6V3" />
                </svg>
            );
        case 'logbook':
            return (
                <svg {...common}>
                    <path d="M7 4h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
                    <path d="M7 8h12" />
                    <path d="M7 12h12" />
                </svg>
            );
        case 'tugas':
            return (
                <svg {...common}>
                    <path d="M9 6h10" />
                    <path d="M9 12h10" />
                    <path d="M9 18h10" />
                    <path d="M5 6h.01" />
                    <path d="M5 12h.01" />
                    <path d="M5 18h.01" />
                </svg>
            );
        case 'dataMagang':
            return (
                <svg {...common}>
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                    <path d="M20 8v6" />
                    <path d="M23 11h-6" />
                </svg>
            );
        case 'supervisor':
            return (
                <svg {...common}>
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                    <path d="M17 11.5l1.5 1.5 3.5-3.5" />
                </svg>
            );
        case 'pesertaBimbingan':
            return (
                <svg {...common}>
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
            );
        case 'permintaan':
            return (
                <svg {...common}>
                    <path d="M4 4h16v12H4z" />
                    <path d="M22 6l-10 7L2 6" />
                    <path d="M4 20h16" />
                </svg>
            );
        case 'divisi':
            return (
                <svg {...common}>
                    <path d="M4 6h16" />
                    <path d="M4 12h16" />
                    <path d="M4 18h16" />
                    <path d="M8 6v12" />
                    <path d="M16 6v12" />
                </svg>
            );
        case 'audit':
            return (
                <svg {...common}>
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6" />
                    <path d="M9 13h6" />
                    <path d="M9 17h6" />
                </svg>
            );
        case 'profil':
            return (
                <svg {...common}>
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <path d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                </svg>
            );
        default:
            return (
                <svg {...common}>
                    <path d="M12 3v18" />
                    <path d="M3 12h18" />
                </svg>
            );
    }
}

export function AppLayout() {
    const { t } = useTranslation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navigate = useNavigate();
    const { logout, user } = useAuth();

    const location = useLocation();

    const role = user?.role;
    const navItems = useMemo(() => {
        if (!role) return NAV_DEFS.filter((i) => i.to === '/dashboard');
        return NAV_DEFS.filter((i) => (i.roles?.length ? i.roles.includes(role) : true));
    }, [role]);

    const currentTitle = useMemo(() => {
        const match = navItems.find((i) => i.to === location.pathname);
        return match ? t(`nav.${match.key}`) : '';
    }, [location.pathname, navItems, t]);

    return (
        <div className="h-screen overflow-hidden bg-[color:var(--color-bg)] text-[color:var(--color-text)]">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus-rounded focus-ring bg-white px-3 py-2"
            >
                {t('app.skipToContent')}
            </a>

            <div className="flex h-screen">
                <aside
                    className={cx(
                        'border-r border-[color:var(--color-border)] bg-white',
                        'w-72 shrink-0',
                        'fixed inset-y-0 left-0 z-40 md:static',
                        sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
                        'transition-transform',
                        'h-screen flex flex-col overflow-hidden'
                    )}
                    aria-label="Sidebar"
                >
                    <div className="h-16 px-5 flex items-center justify-between border-b border-[color:var(--color-border)]">
                        <div className="min-w-0 flex flex-col justify-center">
                            <div className="text-base font-semibold leading-tight truncate">SIMagang</div>
                            <div className="text-xs text-[color:var(--color-text-muted)] truncate">{role || '—'}</div>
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

                    <div className="px-5 py-4 border-b border-[color:var(--color-border)]">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-[color:var(--color-surface-2)] flex items-center justify-center">
                                <Avatar name={user?.name} />
                            </div>
                            <div className="min-w-0">
                                <div className="text-sm font-medium truncate">{user?.name || 'User'}</div>
                                <div className="text-xs text-[color:var(--color-text-muted)] truncate">{user?.email || ''}</div>
                            </div>
                        </div>
                    </div>

                    <nav className="px-3 py-3 flex-1 overflow-y-auto" aria-label="Primary">
                        <ul className="space-y-1">
                            {navItems.map((item) => (
                                <li key={item.to}>
                                    <NavLink
                                        to={item.to}
                                        className={({ isActive }) =>
                                            cx(
                                                'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium',
                                                'hover:bg-[color:var(--color-surface-2)]',
                                                'focus-ring',
                                                isActive
                                                    ? 'bg-[color:var(--color-surface-2)] text-[color:var(--color-text)] shadow-sm border border-[color:var(--color-border)]'
                                                    : 'text-[color:var(--color-text)]'
                                            )
                                        }
                                        onClick={() => setSidebarOpen(false)}
                                    >
                                        {({ isActive }) => (
                                            <>
                                                <span
                                                    className={cx(
                                                        'h-9 w-9 rounded-xl flex items-center justify-center shrink-0',
                                                        isActive
                                                            ? 'bg-[color:var(--color-primary)] text-white'
                                                            : 'bg-[color:var(--color-surface-2)] text-[color:var(--color-text-muted)] group-hover:text-[color:var(--color-text)]'
                                                    )}
                                                >
                                                    <NavIcon name={item.key} />
                                                </span>
                                                <span className="truncate">{t(`nav.${item.key}`)}</span>
                                            </>
                                        )}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div className="p-3 border-t border-[color:var(--color-border)]">
                        <div className="rounded-xl border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-3">
                            <div className="text-[11px] text-[color:var(--color-text-muted)]">Last visit</div>
                            <div className="mt-1 text-sm font-medium truncate">{currentTitle || t('nav.dashboard')}</div>
                        </div>
                    </div>
                </aside>

                <div className="flex-1 md:pl-0 pl-0 h-screen flex flex-col min-w-0">
                    <header className="z-30 bg-white border-b border-[color:var(--color-border)] shrink-0">
                        <div className="h-16 px-4 md:px-6 flex items-center gap-4">
                            <button
                                type="button"
                                className="md:hidden focus-ring rounded px-2 py-1 text-sm"
                                aria-label="Buka sidebar"
                                onClick={() => setSidebarOpen(true)}
                            >
                                ☰
                            </button>

                            <div className="min-w-0">
                                <div className="text-lg font-semibold leading-tight truncate">{currentTitle || t('nav.dashboard')}</div>
                                <Breadcrumbs navItems={navItems} />
                            </div>

                            <label className="hidden sm:flex items-center gap-2" aria-label={t('common.search')}>
                                <span className="sr-only">{t('common.search')}</span>
                                <div className="relative">
                                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--color-text-muted)]">
                                        <svg
                                            className="h-4 w-4"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            aria-hidden="true"
                                        >
                                            <circle cx="11" cy="11" r="7" />
                                            <path d="M21 21l-4.3-4.3" />
                                        </svg>
                                    </span>
                                    <input
                                        type="search"
                                        className="h-10 w-[360px] rounded-xl border border-[color:var(--color-border)] bg-[color:var(--color-surface-2)] pl-10 pr-3 text-sm focus-ring"
                                        placeholder={t('common.search')}
                                    />
                                </div>
                            </label>

                            <LanguageSwitcher />

                            <button
                                type="button"
                                className="focus-ring rounded-lg border border-[color:var(--color-border)] bg-white px-3 py-2 text-sm"
                                onClick={async () => {
                                    await logout();
                                    navigate('/login');
                                }}
                            >
                                {t('common.logout')}
                            </button>
                        </div>
                    </header>

                    <main id="main" className="flex-1 overflow-y-auto p-4 md:p-6">
                        <div className="mx-auto w-full max-w-7xl">
                            <Outlet />
                        </div>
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
