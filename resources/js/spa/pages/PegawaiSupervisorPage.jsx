import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PageHeader } from '../ui/PageHeader.jsx';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';
import { apiRequest } from '../api/http.js';
import { useAuth } from '../auth/AuthContext.jsx';

const emptySupervisorForm = {
    name: '',
    email: '',
    nrp: '',
    password: '',
};

export function PegawaiSupervisorPage() {
    const { t } = useTranslation();
    const { token, user } = useAuth();

    const isAdmin = user?.role === 'admin';

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [supervisors, setSupervisors] = useState([]);
    const [participants, setParticipants] = useState([]);
    const [internships, setInternships] = useState([]);

    const [showCreate, setShowCreate] = useState(false);
    const [createLoading, setCreateLoading] = useState(false);
    const [form, setForm] = useState(emptySupervisorForm);

    const [editing, setEditing] = useState(null);
    const [editLoading, setEditLoading] = useState(false);

    const [assignLoadingId, setAssignLoadingId] = useState(null);

    const canUse = useMemo(() => isAdmin && !!token, [isAdmin, token]);

    const loadAll = useCallback(
        async (signal) => {
            if (!token || !isAdmin) return;
            setLoading(true);
            setError('');
            try {
                const [supervisorsRes, participantsRes, internshipsRes] = await Promise.all([
                    apiRequest('/api/users?role=pembimbing', { token, signal }),
                    apiRequest('/api/users?role=peserta', { token, signal }),
                    apiRequest('/api/internships', { token, signal }),
                ]);
                setSupervisors(supervisorsRes?.items ?? []);
                setParticipants(participantsRes?.items ?? []);
                setInternships(internshipsRes?.items ?? []);
            } catch (e) {
                setError(e?.message || 'Gagal memuat data');
            } finally {
                setLoading(false);
            }
        },
        [token, isAdmin]
    );

    useEffect(() => {
        const controller = new AbortController();
        loadAll(controller.signal);
        return () => controller.abort();
    }, [loadAll]);

    const supervisorById = useMemo(() => {
        const map = new Map();
        for (const s of supervisors) map.set(s.id, s);
        return map;
    }, [supervisors]);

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

    const participantRows = useMemo(() => {
        return (participants ?? []).map((p) => {
            const it = internshipByParticipantId.get(p.id) || null;
            const sup = it?.supervisorId ? supervisorById.get(it.supervisorId) : null;
            return {
                participant: p,
                internship: it,
                supervisor: sup,
            };
        });
    }, [participants, internshipByParticipantId, supervisorById]);

    async function handleCreateSupervisor(e) {
        e.preventDefault();
        if (!canUse) return;

        setCreateLoading(true);
        setError('');
        try {
            await apiRequest('/api/users', {
                method: 'POST',
                token,
                body: {
                    name: form.name.trim(),
                    email: form.email.trim(),
                    nrp: form.nrp.trim() || null,
                    role: 'pembimbing',
                    password: form.password,
                },
            });
            setForm(emptySupervisorForm);
            setShowCreate(false);
            await loadAll();
        } catch (e2) {
            setError(e2?.message || 'Gagal membuat pegawai supervisor');
        } finally {
            setCreateLoading(false);
        }
    }

    function openEditSupervisor(s) {
        setEditing({ id: s.id });
        setForm({
            name: s.name ?? '',
            email: s.email ?? '',
            nrp: s.nrp ?? '',
            password: '',
        });
        setShowCreate(false);
        setError('');
    }

    function closeEditSupervisor() {
        setEditing(null);
        setEditLoading(false);
        setForm(emptySupervisorForm);
    }

    async function handleEditSupervisor(e) {
        e.preventDefault();
        if (!canUse || !editing?.id) return;

        setEditLoading(true);
        setError('');
        try {
            await apiRequest(`/api/users/${editing.id}`, {
                method: 'PATCH',
                token,
                body: {
                    name: form.name.trim(),
                    email: form.email.trim(),
                    nrp: form.nrp.trim() || null,
                    ...(form.password ? { password: form.password } : null),
                },
            });
            await loadAll();
            closeEditSupervisor();
        } catch (e2) {
            setError(e2?.message || 'Gagal menyimpan perubahan');
        } finally {
            setEditLoading(false);
        }
    }

    async function handleDeleteSupervisor(s) {
        if (!canUse) return;
        const ok = window.confirm(`Hapus supervisor "${s.name}"?`);
        if (!ok) return;

        setError('');
        try {
            await apiRequest(`/api/users/${s.id}`, {
                method: 'DELETE',
                token,
            });
            await loadAll();
        } catch (e) {
            setError(e?.message || 'Gagal menghapus supervisor');
        }
    }

    async function assignSupervisor(participantId, supervisorId) {
        if (!canUse) return;
        setAssignLoadingId(participantId);
        setError('');
        try {
            const it = internshipByParticipantId.get(participantId) || null;
            if (it?.id) {
                await apiRequest(`/api/internships/${it.id}`, {
                    method: 'PATCH',
                    token,
                    body: {
                        supervisorId: supervisorId || null,
                    },
                });
            } else {
                await apiRequest('/api/internships', {
                    method: 'POST',
                    token,
                    body: {
                        participantId,
                        supervisorId: supervisorId || null,
                        status: 'active',
                    },
                });
            }
            await loadAll();
        } catch (e) {
            setError(e?.message || 'Gagal meng-assign supervisor');
        } finally {
            setAssignLoadingId(null);
        }
    }

    return (
        <div>
            <PageHeader
                title={t('nav.supervisor')}
                description="CRUD pegawai supervisor dan assign peserta magang."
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
                <div className="flex items-center justify-between gap-2">
                    <div>
                        <h2 className="text-sm font-semibold">Pegawai Supervisor</h2>
                        <p className="mt-1 text-sm text-[color:var(--color-text-muted)]">
                            Data ini menggunakan role <span className="font-mono">pembimbing</span>.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="primary"
                            disabled={!canUse}
                            onClick={() => {
                                setShowCreate((v) => !v);
                                closeEditSupervisor();
                            }}
                        >
                            Tambah Pegawai
                        </Button>
                    </div>
                </div>

                {showCreate ? (
                    <form
                        onSubmit={handleCreateSupervisor}
                        className="mt-4 rounded border border-[color:var(--color-border)] p-3"
                    >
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
                                <span className="text-sm">NIP/ID Pegawai (opsional)</span>
                                <input
                                    className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                    value={form.nrp}
                                    onChange={(e) => setForm((f) => ({ ...f, nrp: e.target.value }))}
                                />
                            </label>
                            <label className="block">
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
                                    setForm(emptySupervisorForm);
                                }}
                            >
                                Batal
                            </Button>
                        </div>
                    </form>
                ) : null}

                {editing ? (
                    <form
                        onSubmit={handleEditSupervisor}
                        className="mt-4 rounded border border-[color:var(--color-border)] p-3"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <div className="text-sm font-semibold">Edit Pegawai</div>
                            <Button variant="secondary" type="button" disabled={editLoading} onClick={closeEditSupervisor}>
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
                                <span className="text-sm">NIP/ID Pegawai (opsional)</span>
                                <input
                                    className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                    value={form.nrp}
                                    onChange={(e) => setForm((f) => ({ ...f, nrp: e.target.value }))}
                                />
                            </label>
                            <label className="block">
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
                            <Button variant="secondary" type="button" disabled={editLoading} onClick={closeEditSupervisor}>
                                Batal
                            </Button>
                        </div>
                    </form>
                ) : null}

                <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full text-sm" aria-label="Tabel pegawai supervisor">
                        <thead>
                            <tr className="text-left text-[color:var(--color-text-muted)]">
                                <th className="py-2 pr-4">Nama</th>
                                <th className="py-2 pr-4">Email</th>
                                <th className="py-2 pr-4">ID</th>
                                <th className="py-2 pr-4">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr className="border-t border-[color:var(--color-border)]">
                                    <td className="py-2 pr-4" colSpan={4}>
                                        Memuat…
                                    </td>
                                </tr>
                            ) : supervisors.length ? (
                                supervisors.map((s) => (
                                    <tr key={s.id} className="border-t border-[color:var(--color-border)]">
                                        <td className="py-2 pr-4">{s.name}</td>
                                        <td className="py-2 pr-4">{s.email}</td>
                                        <td className="py-2 pr-4">{s.nrp || '—'}</td>
                                        <td className="py-2 pr-4">
                                            <div className="flex gap-2">
                                                <Button variant="secondary" onClick={() => openEditSupervisor(s)}>
                                                    Edit
                                                </Button>
                                                <Button variant="danger" onClick={() => handleDeleteSupervisor(s)}>
                                                    Hapus
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr className="border-t border-[color:var(--color-border)]">
                                    <td className="py-2 pr-4" colSpan={4}>
                                        Belum ada pegawai.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Card className="mt-4">
                <h2 className="text-sm font-semibold">Assign Peserta ke Supervisor</h2>
                <p className="mt-1 text-sm text-[color:var(--color-text-muted)]">
                    Pilih supervisor untuk setiap peserta. Sistem akan mengisi field <span className="font-mono">internships.supervisor_id</span>.
                </p>

                <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full text-sm" aria-label="Tabel assignment peserta">
                        <thead>
                            <tr className="text-left text-[color:var(--color-text-muted)]">
                                <th className="py-2 pr-4">Peserta</th>
                                <th className="py-2 pr-4">Email</th>
                                <th className="py-2 pr-4">Supervisor</th>
                                <th className="py-2 pr-4">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr className="border-t border-[color:var(--color-border)]">
                                    <td className="py-2 pr-4" colSpan={4}>
                                        Memuat…
                                    </td>
                                </tr>
                            ) : participantRows.length ? (
                                participantRows.map((row) => {
                                    const p = row.participant;
                                    const currentSupervisorId = row.internship?.supervisorId ?? '';
                                    const busy = assignLoadingId === p.id;
                                    return (
                                        <tr key={p.id} className="border-t border-[color:var(--color-border)]">
                                            <td className="py-2 pr-4">{p.name}</td>
                                            <td className="py-2 pr-4">{p.email}</td>
                                            <td className="py-2 pr-4">
                                                <select
                                                    className="w-64 rounded border border-[color:var(--color-border)] bg-transparent px-3 py-2 text-sm focus-ring"
                                                    value={currentSupervisorId}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        assignSupervisor(p.id, val ? Number(val) : null);
                                                    }}
                                                    disabled={!canUse || busy}
                                                    aria-label={`Pilih supervisor untuk ${p.name}`}
                                                >
                                                    <option value="">— (Belum di-assign)</option>
                                                    {supervisors.map((s) => (
                                                        <option key={s.id} value={s.id}>
                                                            {s.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td className="py-2 pr-4">
                                                <Button
                                                    variant="secondary"
                                                    disabled={!canUse || busy || !currentSupervisorId}
                                                    onClick={() => assignSupervisor(p.id, null)}
                                                >
                                                    {busy ? 'Menyimpan…' : 'Unassign'}
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr className="border-t border-[color:var(--color-border)]">
                                    <td className="py-2 pr-4" colSpan={4}>
                                        Belum ada peserta.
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
