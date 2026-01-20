import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PageHeader } from '../ui/PageHeader.jsx';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';
import { apiRequest } from '../api/http.js';
import { useAuth } from '../auth/AuthContext.jsx';

export function DataMagangPage() {
    const { t } = useTranslation();
    const { token, user } = useAuth();

    const isAdmin = user?.role === 'admin';

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [participants, setParticipants] = useState([]);
    const [internships, setInternships] = useState([]);

    const [showCreate, setShowCreate] = useState(false);
    const [createLoading, setCreateLoading] = useState(false);
    const [editing, setEditing] = useState(null);
    const [editLoading, setEditLoading] = useState(false);

    const emptyForm = {
        name: '',
        email: '',
        nim: '',
        asalKampus: '',
        penempatan: '',
        startDate: '',
        endDate: '',
        status: 'active',
        password: '',
    };
    const [form, setForm] = useState(emptyForm);

    const canCreate = useMemo(() => isAdmin && !!token, [isAdmin, token]);

    const loadAll = useCallback(async (signal) => {
        if (!token) return;
        setLoading(true);
        setError('');
        try {
            if (isAdmin) {
                const [usersRes, internshipsRes] = await Promise.all([
                    apiRequest('/api/users?role=peserta', { token, signal }),
                    apiRequest('/api/internships', { token, signal }),
                ]);
                setParticipants(usersRes?.items ?? []);
                setInternships(internshipsRes?.items ?? []);
            } else {
                const internshipsRes = await apiRequest('/api/internships', { token, signal });
                setParticipants([]);
                setInternships(internshipsRes?.items ?? []);
            }
        } catch (e) {
            setError(e?.message || 'Gagal memuat data');
        } finally {
            setLoading(false);
        }
    }, [token, isAdmin]);

    const internshipByParticipantId = useMemo(() => {
        const map = new Map();
        for (const it of internships) {
            const prev = map.get(it.participantId);
            if (!prev || (it.id ?? 0) > (prev.id ?? 0)) {
                map.set(it.participantId, it);
            }
        }
        return map;
    }, [internships]);

    const adminRows = useMemo(() => {
        if (!isAdmin) return [];
        return (participants ?? []).map((p) => {
            const it = internshipByParticipantId.get(p.id) || null;
            return {
                participant: p,
                internship: it,
            };
        });
    }, [isAdmin, participants, internshipByParticipantId]);

    useEffect(() => {
        const controller = new AbortController();
        loadAll(controller.signal);
        return () => controller.abort();
    }, [loadAll]);

    async function handleCreate(e) {
        e.preventDefault();
        if (!canCreate) return;

        setCreateLoading(true);
        setError('');
        try {
            const created = await apiRequest('/api/users', {
                method: 'POST',
                token,
                body: {
                    name: form.name.trim(),
                    email: form.email.trim(),
                    nrp: form.nim.trim() || null,
                    role: 'peserta',
                    password: form.password,
                },
            });

            await apiRequest('/api/internships', {
                method: 'POST',
                token,
                body: {
                    participantId: created.id,
                    institution: form.asalKampus.trim() || null,
                    company: form.penempatan.trim() || null,
                    startDate: form.startDate || null,
                    endDate: form.endDate || null,
                    status: form.status || 'active',
                },
            });

            setForm(emptyForm);
            setShowCreate(false);
            await loadAll();
        } catch (e2) {
            setError(e2?.message || 'Gagal membuat peserta');
        } finally {
            setCreateLoading(false);
        }
    }

    function openEdit(row) {
        const p = row.participant;
        const it = row.internship;
        setEditing({ participantId: p.id, internshipId: it?.id ?? null });
        setForm({
            ...emptyForm,
            name: p.name ?? '',
            email: p.email ?? '',
            nim: p.nrp ?? '',
            asalKampus: it?.institution ?? '',
            penempatan: it?.company ?? '',
            startDate: it?.startDate ?? '',
            endDate: it?.endDate ?? '',
            status: it?.status ?? 'active',
            password: '',
        });
        setShowCreate(false);
        setError('');
    }

    function closeEdit() {
        setEditing(null);
        setEditLoading(false);
        setForm(emptyForm);
    }

    async function handleEdit(e) {
        e.preventDefault();
        if (!editing || !canCreate) return;

        setEditLoading(true);
        setError('');
        try {
            await apiRequest(`/api/users/${editing.participantId}`, {
                method: 'PATCH',
                token,
                body: {
                    name: form.name.trim(),
                    email: form.email.trim(),
                    nrp: form.nim.trim() || null,
                    ...(form.password ? { password: form.password } : null),
                },
            });

            if (editing.internshipId) {
                await apiRequest(`/api/internships/${editing.internshipId}`, {
                    method: 'PATCH',
                    token,
                    body: {
                        institution: form.asalKampus.trim() || null,
                        company: form.penempatan.trim() || null,
                        startDate: form.startDate || null,
                        endDate: form.endDate || null,
                        status: form.status || 'active',
                    },
                });
            } else {
                await apiRequest('/api/internships', {
                    method: 'POST',
                    token,
                    body: {
                        participantId: editing.participantId,
                        institution: form.asalKampus.trim() || null,
                        company: form.penempatan.trim() || null,
                        startDate: form.startDate || null,
                        endDate: form.endDate || null,
                        status: form.status || 'active',
                    },
                });
            }

            await loadAll();
            closeEdit();
        } catch (e2) {
            setError(e2?.message || 'Gagal menyimpan perubahan');
        } finally {
            setEditLoading(false);
        }
    }

    async function handleDelete(row) {
        if (!canCreate) return;
        const p = row.participant;
        const ok = window.confirm(`Hapus peserta "${p.name}"? Ini juga akan menghapus data magangnya.`);
        if (!ok) return;

        setError('');
        try {
            await apiRequest(`/api/users/${p.id}`, {
                method: 'DELETE',
                token,
            });
            await loadAll();
        } catch (e) {
            setError(e?.message || 'Gagal menghapus peserta');
        }
    }

    return (
        <div>
            <PageHeader
                title={t('nav.dataMagang')}
                description="Manajemen data peserta magang (CRUD)."
                actions={
                    <div className="flex gap-2">
                        <Button variant="secondary" disabled>
                            Impor CSV/Excel
                        </Button>
                        <Button
                            variant="primary"
                            disabled={!canCreate}
                            onClick={() => setShowCreate((v) => !v)}
                        >
                            Tambah Peserta
                        </Button>
                    </div>
                }
            />

            {isAdmin ? (
                <Card>
                    <h2 className="text-sm font-semibold">Data Peserta Magang</h2>
                    

                    {error ? (
                        <div
                            className="mt-3 rounded border border-[color:var(--color-border)] bg-[color:var(--color-surface-2)] p-3 text-sm"
                            role="alert"
                        >
                            {error}
                        </div>
                    ) : null}

                    {showCreate ? (
                        <form onSubmit={handleCreate} className="mt-4 rounded border border-[color:var(--color-border)] p-3">
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                <label className="block">
                                    <span className="text-sm">Nama</span>
                                    <input
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                        value={form.name}
                                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                        required
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-sm">Email</span>
                                    <input
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                        value={form.email}
                                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                                        type="email"
                                        required
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-sm">NIM</span>
                                    <input
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                        value={form.nim}
                                        onChange={(e) => setForm((f) => ({ ...f, nim: e.target.value }))}
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-sm">Asal Kampus</span>
                                    <input
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                        value={form.asalKampus}
                                        onChange={(e) => setForm((f) => ({ ...f, asalKampus: e.target.value }))}
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-sm">Penempatan</span>
                                    <input
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                        value={form.penempatan}
                                        onChange={(e) => setForm((f) => ({ ...f, penempatan: e.target.value }))}
                                        placeholder="Contoh: PT ABC / Divisi IT"
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-sm">Status</span>
                                    <select
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] bg-transparent px-3 py-2 text-sm focus-ring"
                                        value={form.status}
                                        onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                                    >
                                        <option value="active">active</option>
                                        <option value="completed">completed</option>
                                        <option value="paused">paused</option>
                                        <option value="cancelled">cancelled</option>
                                    </select>
                                </label>
                                <label className="block">
                                    <span className="text-sm">Periode Mulai</span>
                                    <input
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                        value={form.startDate}
                                        onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                                        type="date"
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-sm">Periode Selesai</span>
                                    <input
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                        value={form.endDate}
                                        onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                                        type="date"
                                    />
                                </label>
                                <label className="block md:col-span-2">
                                    <span className="text-sm">Password</span>
                                    <input
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                        value={form.password}
                                        onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                                        type="password"
                                        required
                                        minLength={6}
                                    />
                                </label>
                            </div>
                            <div className="mt-3 flex gap-2">
                                <Button variant="primary" disabled={createLoading} type="submit">
                                    {createLoading ? 'Menyimpan…' : 'Simpan'}
                                </Button>
                                <Button
                                    variant="secondary"
                                    type="button"
                                    disabled={createLoading}
                                    onClick={() => {
                                        setShowCreate(false);
                                        setForm(emptyForm);
                                    }}
                                >
                                    Batal
                                </Button>
                            </div>
                        </form>
                    ) : null}

                    {editing ? (
                        <form onSubmit={handleEdit} className="mt-4 rounded border border-[color:var(--color-border)] p-3">
                            <div className="flex items-center justify-between gap-2">
                                <div className="text-sm font-semibold">Edit Peserta</div>
                                <Button variant="secondary" type="button" disabled={editLoading} onClick={closeEdit}>
                                    Tutup
                                </Button>
                            </div>
                            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                                <label className="block">
                                    <span className="text-sm">Nama</span>
                                    <input
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                        value={form.name}
                                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                        required
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-sm">Email</span>
                                    <input
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                        value={form.email}
                                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                                        type="email"
                                        required
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-sm">NIM</span>
                                    <input
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                        value={form.nim}
                                        onChange={(e) => setForm((f) => ({ ...f, nim: e.target.value }))}
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-sm">Asal Kampus</span>
                                    <input
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                        value={form.asalKampus}
                                        onChange={(e) => setForm((f) => ({ ...f, asalKampus: e.target.value }))}
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-sm">Penempatan</span>
                                    <input
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                        value={form.penempatan}
                                        onChange={(e) => setForm((f) => ({ ...f, penempatan: e.target.value }))}
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-sm">Status</span>
                                    <select
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] bg-transparent px-3 py-2 text-sm focus-ring"
                                        value={form.status}
                                        onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                                    >
                                        <option value="active">active</option>
                                        <option value="completed">completed</option>
                                        <option value="paused">paused</option>
                                        <option value="cancelled">cancelled</option>
                                    </select>
                                </label>
                                <label className="block">
                                    <span className="text-sm">Periode Mulai</span>
                                    <input
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                        value={form.startDate}
                                        onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                                        type="date"
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-sm">Periode Selesai</span>
                                    <input
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                        value={form.endDate}
                                        onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                                        type="date"
                                    />
                                </label>
                                <label className="block md:col-span-2">
                                    <span className="text-sm">Password Baru (opsional)</span>
                                    <input
                                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                        value={form.password}
                                        onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                                        type="password"
                                        minLength={6}
                                        placeholder="Isi jika ingin mengganti password"
                                    />
                                </label>
                            </div>
                            <div className="mt-3 flex gap-2">
                                <Button variant="primary" disabled={editLoading} type="submit">
                                    {editLoading ? 'Menyimpan…' : 'Simpan Perubahan'}
                                </Button>
                                <Button variant="secondary" type="button" disabled={editLoading} onClick={closeEdit}>
                                    Batal
                                </Button>
                            </div>
                        </form>
                    ) : null}

                    <div className="mt-3 overflow-x-auto">
                        <table className="min-w-full text-sm" aria-label="Tabel peserta magang">
                            <thead>
                                <tr className="text-left text-[color:var(--color-text-muted)]">
                                    <th className="py-2 pr-4">Nama</th>
                                    <th className="py-2 pr-4">NIM</th>
                                    <th className="py-2 pr-4">Asal Kampus</th>
                                    <th className="py-2 pr-4">Penempatan</th>
                                    <th className="py-2 pr-4">Email</th>
                                    <th className="py-2 pr-4">Periode</th>
                                    <th className="py-2 pr-4">Status</th>
                                    <th className="py-2 pr-4">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr className="border-t border-[color:var(--color-border)]">
                                        <td className="py-2 pr-4" colSpan={8}>
                                            Memuat…
                                        </td>
                                    </tr>
                                ) : adminRows.length ? (
                                    adminRows.map((row) => {
                                        const p = row.participant;
                                        const it = row.internship;
                                        const periode = `${it?.startDate || '—'} — ${it?.endDate || '—'}`;
                                        return (
                                            <tr key={p.id} className="border-t border-[color:var(--color-border)]">
                                                <td className="py-2 pr-4">{p.name}</td>
                                                <td className="py-2 pr-4">{p.nrp || '—'}</td>
                                                <td className="py-2 pr-4">{it?.institution || '—'}</td>
                                                <td className="py-2 pr-4">{it?.company || '—'}</td>
                                                <td className="py-2 pr-4">{p.email}</td>
                                                <td className="py-2 pr-4">{periode}</td>
                                                <td className="py-2 pr-4">{it?.status || '—'}</td>
                                                <td className="py-2 pr-4">
                                                    <div className="flex gap-2">
                                                        <Button variant="secondary" onClick={() => openEdit(row)}>
                                                            Edit
                                                        </Button>
                                                        <Button variant="danger" onClick={() => handleDelete(row)}>
                                                            Hapus
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr className="border-t border-[color:var(--color-border)]">
                                        <td className="py-2 pr-4" colSpan={8}>
                                            Belum ada peserta.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            ) : null}
        </div>
    );
}
