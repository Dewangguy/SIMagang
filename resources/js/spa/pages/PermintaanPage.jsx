import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PageHeader } from '../ui/PageHeader.jsx';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';
import { apiRequest } from '../api/http.js';
import { useAuth } from '../auth/AuthContext.jsx';

export function PermintaanPage() {
    const { t } = useTranslation();
    const { token, user } = useAuth();

    const isAdmin = user?.role === 'admin';
    const isPeserta = user?.role === 'peserta';

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [items, setItems] = useState([]);

    const [create, setCreate] = useState({ desiredCompany: '', desiredPosition: '', note: '' });
    const [saving, setSaving] = useState(false);

    async function load(signal) {
        if (!token) return;
        setLoading(true);
        setError('');
        try {
            const url = isAdmin ? '/api/requests?status=pending' : '/api/requests?mine=1';
            const res = await apiRequest(url, { token, signal });
            setItems(res?.items ?? []);
        } catch (e) {
            setError(e?.message || 'Gagal memuat permintaan');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const controller = new AbortController();
        load(controller.signal);
        return () => controller.abort();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token, isAdmin]);

    const canCreate = useMemo(() => isPeserta && !!token, [isPeserta, token]);

    async function submitRequest(e) {
        e.preventDefault();
        if (!canCreate) return;
        setSaving(true);
        setError('');
        try {
            await apiRequest('/api/requests', {
                method: 'POST',
                token,
                body: {
                    desiredCompany: create.desiredCompany.trim() || null,
                    desiredPosition: create.desiredPosition.trim() || null,
                    note: create.note.trim() || null,
                },
            });
            setCreate({ desiredCompany: '', desiredPosition: '', note: '' });
            await load();
        } catch (e2) {
            setError(e2?.message || 'Gagal membuat permintaan');
        } finally {
            setSaving(false);
        }
    }

    async function approve(id) {
        setError('');
        try {
            await apiRequest(`/api/requests/${id}/approve`, { method: 'POST', token, body: {} });
            await load();
        } catch (e) {
            setError(e?.message || 'Gagal approve');
        }
    }

    async function reject(id) {
        setError('');
        try {
            await apiRequest(`/api/requests/${id}/reject`, { method: 'POST', token, body: {} });
            await load();
        } catch (e) {
            setError(e?.message || 'Gagal reject');
        }
    }

    return (
        <div>
            <PageHeader
                title={t('nav.permintaan')}
                description={isAdmin ? 'Admin: accept/reject request peserta.' : 'Peserta: ajukan permintaan/pendaftaran magang.'}
            />

            {error ? (
                <div
                    className="mb-4 rounded border border-[color:var(--color-border)] bg-[color:var(--color-surface-2)] p-3 text-sm"
                    role="alert"
                >
                    {error}
                </div>
            ) : null}

            {isPeserta ? (
                <Card>
                    <h2 className="text-sm font-semibold">Ajukan Permintaan</h2>
                    <form onSubmit={submitRequest} className="mt-3 grid grid-cols-1 gap-3">
                        <label className="block">
                            <span className="text-sm">Perusahaan (opsional)</span>
                            <input
                                className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring"
                                value={create.desiredCompany}
                                onChange={(e) => setCreate((s) => ({ ...s, desiredCompany: e.target.value }))}
                            />
                        </label>
                        <label className="block">
                            <span className="text-sm">Posisi (opsional)</span>
                            <input
                                className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring"
                                value={create.desiredPosition}
                                onChange={(e) => setCreate((s) => ({ ...s, desiredPosition: e.target.value }))}
                            />
                        </label>
                        <label className="block">
                            <span className="text-sm">Catatan</span>
                            <textarea
                                className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                rows={3}
                                value={create.note}
                                onChange={(e) => setCreate((s) => ({ ...s, note: e.target.value }))}
                            />
                        </label>
                        <div>
                            <Button variant="primary" disabled={saving || !canCreate}>
                                {saving ? 'Mengirim…' : 'Kirim'}
                            </Button>
                        </div>
                    </form>
                </Card>
            ) : null}

            <Card className={isPeserta ? 'mt-4' : ''}>
                <h2 className="text-sm font-semibold">Daftar Permintaan</h2>
                <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full text-sm" aria-label="Daftar permintaan">
                        <thead>
                            <tr className="text-left text-[color:var(--color-text-muted)]">
                                <th className="py-2 pr-4">ID</th>
                                <th className="py-2 pr-4">Perusahaan</th>
                                <th className="py-2 pr-4">Posisi</th>
                                <th className="py-2 pr-4">Status</th>
                                {isAdmin ? <th className="py-2 pr-4">Aksi</th> : null}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr className="border-t border-[color:var(--color-border)]">
                                    <td className="py-2 pr-4" colSpan={isAdmin ? 5 : 4}>
                                        Memuat…
                                    </td>
                                </tr>
                            ) : items.length ? (
                                items.map((r) => (
                                    <tr key={r.id} className="border-t border-[color:var(--color-border)]">
                                        <td className="py-2 pr-4">{r.id}</td>
                                        <td className="py-2 pr-4">{r.desiredCompany || '—'}</td>
                                        <td className="py-2 pr-4">{r.desiredPosition || '—'}</td>
                                        <td className="py-2 pr-4">{r.status}</td>
                                        {isAdmin ? (
                                            <td className="py-2 pr-4">
                                                <div className="flex gap-2">
                                                    <Button variant="primary" onClick={() => approve(r.id)}>
                                                        Approve
                                                    </Button>
                                                    <Button variant="secondary" onClick={() => reject(r.id)}>
                                                        Reject
                                                    </Button>
                                                </div>
                                            </td>
                                        ) : null}
                                    </tr>
                                ))
                            ) : (
                                <tr className="border-t border-[color:var(--color-border)]">
                                    <td className="py-2 pr-4" colSpan={isAdmin ? 5 : 4}>
                                        Belum ada permintaan.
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
