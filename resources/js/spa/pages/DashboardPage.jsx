import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PageHeader } from '../ui/PageHeader.jsx';
import { Card } from '../ui/Card.jsx';
import { apiRequest } from '../api/http.js';
import { useAuth } from '../auth/AuthContext.jsx';

export function DashboardPage() {
    const { t } = useTranslation();

    const { token } = useAuth();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [summary, setSummary] = useState(null);
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            if (!token) return;
            setLoading(true);
            setError('');
            try {
                const [s, n] = await Promise.all([
                    apiRequest('/api/dashboard/summary', { token, signal: controller.signal }),
                    apiRequest('/api/notifications', { token, signal: controller.signal }),
                ]);
                setSummary(s);
                setNotifications(n?.items ?? []);
            } catch (e) {
                setError(e?.message || 'Gagal memuat dashboard');
            } finally {
                setLoading(false);
            }
        }

        load();
        return () => controller.abort();
    }, [token]);

    const counts = summary?.counts ?? {};
    const notifUnreadCount = notifications.filter((x) => !x.read_at).length;

    return (
        <div>
            <PageHeader
                title={t('nav.dashboard')}
                description="Ringkasan absensi, tugas tertunda, perkembangan logbook, grafik rekap, dan notifikasi."
            />

            {error ? (
                <div
                    className="mb-4 rounded border border-[color:var(--color-border)] bg-[color:var(--color-surface-2)] p-3 text-sm"
                    role="alert"
                >
                    {error}
                </div>
            ) : null}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                <Card>
                    <div className="text-sm text-[color:var(--color-text-muted)]">Absensi bulan ini</div>
                    <div className="mt-1 text-2xl font-semibold">{loading ? '…' : counts.absensiThisMonth ?? 0}</div>
                </Card>
                <Card>
                    <div className="text-sm text-[color:var(--color-text-muted)]">Tugas tertunda</div>
                    <div className="mt-1 text-2xl font-semibold">{loading ? '…' : counts.tasksOpen ?? 0}</div>
                </Card>
                <Card>
                    <div className="text-sm text-[color:var(--color-text-muted)]">Logbook draft</div>
                    <div className="mt-1 text-2xl font-semibold">{loading ? '…' : counts.logbookDraft ?? 0}</div>
                </Card>
                <Card>
                    <div className="text-sm text-[color:var(--color-text-muted)]">Notifikasi</div>
                    <div className="mt-1 text-2xl font-semibold">{loading ? '…' : notifUnreadCount}</div>
                </Card>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card>
                    <h2 className="text-sm font-semibold">Rekap Mingguan/Bulanan</h2>
                    <p className="mt-1 text-sm text-[color:var(--color-text-muted)]">Placeholder grafik (akan diisi chart library).</p>
                    <div className="mt-3 h-40 rounded bg-[color:var(--color-surface-2)]" role="img" aria-label="Grafik rekap" />
                </Card>
                <Card>
                    <h2 className="text-sm font-semibold">Aktivitas & Notifikasi</h2>
                    <p className="mt-1 text-sm text-[color:var(--color-text-muted)]">Menampilkan data dari backend.</p>
                    <ul className="mt-3 space-y-2 text-sm">
                        {loading ? (
                            <li className="rounded border border-[color:var(--color-border)] p-3">Memuat…</li>
                        ) : notifications.length ? (
                            notifications.slice(0, 3).map((n) => (
                                <li key={n.id} className="rounded border border-[color:var(--color-border)] p-3">
                                    <div className="font-medium">{n.title}</div>
                                    {n.body ? (
                                        <div className="mt-1 text-[color:var(--color-text-muted)]">{n.body}</div>
                                    ) : null}
                                </li>
                            ))
                        ) : (
                            <li className="rounded border border-[color:var(--color-border)] p-3">Belum ada notifikasi.</li>
                        )}
                    </ul>
                </Card>
            </div>
        </div>
    );
}
