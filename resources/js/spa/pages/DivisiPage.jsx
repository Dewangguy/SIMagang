import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PageHeader } from '../ui/PageHeader.jsx';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';
import { apiRequest } from '../api/http.js';
import { useAuth } from '../auth/AuthContext.jsx';

export function DivisiPage() {
    const { t } = useTranslation();
    const { token, user } = useAuth();

    const isAdmin = user?.role === 'admin';

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [items, setItems] = useState([]);
    const [form, setForm] = useState({ code: '', name: '' });
    const [saving, setSaving] = useState(false);

    async function load(signal) {
        if (!token) return;
        setLoading(true);
        setError('');
        try {
            const res = await apiRequest('/api/divisions', { token, signal });
            setItems(res?.items ?? []);
        } catch (e) {
            setError(e?.message || 'Gagal memuat divisi');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const controller = new AbortController();
        load(controller.signal);
        return () => controller.abort();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    const canAdd = useMemo(() => isAdmin && !!token, [isAdmin, token]);

    async function onAdd(e) {
        e.preventDefault();
        if (!canAdd) return;
        setSaving(true);
        setError('');
        try {
            await apiRequest('/api/divisions', {
                method: 'POST',
                token,
                body: { code: form.code.trim(), name: form.name.trim(), isActive: true },
            });
            setForm({ code: '', name: '' });
            await load();
        } catch (e2) {
            setError(e2?.message || 'Gagal menambah divisi');
        } finally {
            setSaving(false);
        }
    }

    return (
        <div>
            <PageHeader title={t('nav.divisi')} description="Manajemen divisi (admin)." />

            {error ? (
                <div
                    className="mb-4 rounded border border-[color:var(--color-border)] bg-[color:var(--color-surface-2)] p-3 text-sm"
                    role="alert"
                >
                    {error}
                </div>
            ) : null}

            {isAdmin ? (
                <Card>
                    <h2 className="text-sm font-semibold">Tambah Divisi</h2>
                    <form onSubmit={onAdd} className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                        <label className="block">
                            <span className="text-sm">Kode</span>
                            <input
                                className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring"
                                value={form.code}
                                onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                                required
                            />
                        </label>
                        <label className="block md:col-span-2">
                            <span className="text-sm">Nama</span>
                            <input
                                className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring"
                                value={form.name}
                                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                required
                            />
                        </label>
                        <div className="md:col-span-3">
                            <Button variant="primary" disabled={saving}>
                                {saving ? 'Menyimpan…' : 'Tambah'}
                            </Button>
                        </div>
                    </form>
                </Card>
            ) : null}

            <Card className={isAdmin ? 'mt-4' : ''}>
                <h2 className="text-sm font-semibold">Daftar Divisi</h2>
                <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full text-sm" aria-label="Daftar divisi">
                        <thead>
                            <tr className="text-left text-[color:var(--color-text-muted)]">
                                <th className="py-2 pr-4">Kode</th>
                                <th className="py-2 pr-4">Nama</th>
                                <th className="py-2 pr-4">Aktif</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr className="border-t border-[color:var(--color-border)]">
                                    <td className="py-2 pr-4" colSpan={3}>
                                        Memuat…
                                    </td>
                                </tr>
                            ) : items.length ? (
                                items.map((d) => (
                                    <tr key={d.id} className="border-t border-[color:var(--color-border)]">
                                        <td className="py-2 pr-4">{d.code}</td>
                                        <td className="py-2 pr-4">{d.name}</td>
                                        <td className="py-2 pr-4">{d.isActive ? 'Ya' : 'Tidak'}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr className="border-t border-[color:var(--color-border)]">
                                    <td className="py-2 pr-4" colSpan={3}>
                                        Belum ada divisi.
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
