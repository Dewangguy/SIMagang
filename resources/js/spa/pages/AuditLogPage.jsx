import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PageHeader } from '../ui/PageHeader.jsx';
import { Card } from '../ui/Card.jsx';
import { apiRequest } from '../api/http.js';
import { useAuth } from '../auth/AuthContext.jsx';

export function AuditLogPage() {
    const { t } = useTranslation();
    const { token, user } = useAuth();

    const isAdmin = user?.role === 'admin';

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [items, setItems] = useState([]);

    const rows = useMemo(() => {
        return (items ?? []).map((e) => ({
            id: e.id,
            at: e.created_at || e.createdAt || '',
            actor: e.user_id ?? e.userId ?? '—',
            action: e.action || '—',
            subject: e.subject_type ? `${e.subject_type}${e.subject_id ? `#${e.subject_id}` : ''}` : '—',
        }));
    }, [items]);

    useEffect(() => {
        if (!token) return;
        const controller = new AbortController();

        async function load() {
            setLoading(true);
            setError('');
            try {
                const res = await apiRequest('/api/audit', { token, signal: controller.signal });
                setItems(res?.items ?? []);
            } catch (e) {
                setError(e?.message || 'Gagal memuat audit log');
            } finally {
                setLoading(false);
            }
        }

        load();
        return () => controller.abort();
    }, [token]);

    return (
        <div>
            <PageHeader
                title={t('nav.audit')}
                description={isAdmin ? 'Audit seluruh sistem.' : 'Audit aktivitas akun Anda.'}
            />

            {error ? (
                <div
                    className="mb-4 rounded border border-[color:var(--color-border)] bg-[color:var(--color-surface-2)] p-3 text-sm"
                    role="alert"
                >
                    {error}
                </div>
            ) : null}

            <Card>
                <h2 className="text-sm font-semibold">Audit Trail</h2>
                <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full text-sm" aria-label="Audit log">
                        <thead>
                            <tr className="text-left text-[color:var(--color-text-muted)]">
                                <th className="py-2 pr-4">Waktu</th>
                                <th className="py-2 pr-4">Aktor</th>
                                <th className="py-2 pr-4">Aksi</th>
                                <th className="py-2 pr-4">Objek</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr className="border-t border-[color:var(--color-border)]">
                                    <td className="py-2 pr-4" colSpan={4}>
                                        Memuat…
                                    </td>
                                </tr>
                            ) : rows.length ? (
                                rows.map((r) => (
                                    <tr key={r.id} className="border-t border-[color:var(--color-border)]">
                                        <td className="py-2 pr-4">{r.at || '—'}</td>
                                        <td className="py-2 pr-4">{String(r.actor)}</td>
                                        <td className="py-2 pr-4">{r.action}</td>
                                        <td className="py-2 pr-4">{r.subject}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr className="border-t border-[color:var(--color-border)]">
                                    <td className="py-2 pr-4" colSpan={4}>
                                        Belum ada audit event.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}
