import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';

import { PageHeader } from '../ui/PageHeader.jsx';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';
import { apiRequest } from '../api/http.js';
import { useAuth } from '../auth/AuthContext.jsx';

function todayIso() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

export function LogbookPage() {
    const { t } = useTranslation();
    const [params, setParams] = useSearchParams();
    const { token, user } = useAuth();

    const isAdmin = user?.role === 'admin';
    const isPembimbing = user?.role === 'pembimbing';
    const isPeserta = user?.role === 'peserta';

    const [participants, setParticipants] = useState([]);
    const selectedUserId = useMemo(() => {
        const q = params.get('userId');
        if (q) return Number(q);
        if (isPeserta) return user?.id;
        const first = participants?.[0]?.participant?.id;
        return first ? Number(first) : null;
    }, [isPeserta, participants, params, user?.id]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [items, setItems] = useState([]);
    const [busy, setBusy] = useState(false);

    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({
        date: todayIso(),
        start: '',
        end: '',
        activity: '',
        attachments: [],
    });

    async function uploadPhoto(file) {
        const fd = new FormData();
        fd.append('file', file);

        const res = await fetch('/api/logbook/upload', {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: fd,
        });

        const text = await res.text();
        let payload = null;
        if (text) {
            try {
                payload = JSON.parse(text);
            } catch {
                payload = null;
            }
        }
        if (!res.ok) {
            const message = payload?.message || 'Gagal upload lampiran';
            throw new Error(message);
        }
        return payload;
    }

    useEffect(() => {
        if (!token) return;
        if (!(isAdmin || isPembimbing)) return;
        const controller = new AbortController();

        async function loadParticipants() {
            try {
                const res = await apiRequest('/api/supervision/participants', { token, signal: controller.signal });
                setParticipants(res?.items ?? []);
            } catch {
                setParticipants([]);
            }
        }

        loadParticipants();
        return () => controller.abort();
    }, [token, isAdmin, isPembimbing]);

    async function loadLogbook(signal) {
        if (!token || !selectedUserId) return;
        setLoading(true);
        setError('');
        try {
            const qs = new URLSearchParams({ userId: String(selectedUserId) });
            const res = await apiRequest(`/api/logbook?${qs.toString()}`, { token, signal });
            setItems(res?.items ?? []);
        } catch (e) {
            setError(e?.message || 'Gagal memuat logbook');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const controller = new AbortController();
        loadLogbook(controller.signal);
        return () => controller.abort();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token, selectedUserId]);

    function resetForm() {
        setEditingId(null);
        setForm({
            date: todayIso(),
            start: '',
            end: '',
            activity: '',
            attachments: [],
        });
    }

    function beginEdit(entry) {
        setEditingId(entry.id);
        setForm({
            date: entry.date || todayIso(),
            start: entry.start || '',
            end: entry.end || '',
            activity: entry.activity || '',
            attachments: entry.attachments || [],
        });
    }

    async function saveDraft() {
        if (!token || !selectedUserId) return;
        setBusy(true);
        setError('');
        try {
            const attachments = Array.isArray(form.attachments) ? form.attachments : [];

            if (editingId) {
                await apiRequest(`/api/logbook/${editingId}`, {
                    method: 'PATCH',
                    token,
                    body: {
                        date: form.date,
                        start: form.start || null,
                        end: form.end || null,
                        activity: form.activity,
                        attachments,
                    },
                });
            } else {
                const created = await apiRequest('/api/logbook', {
                    method: 'POST',
                    token,
                    body: {
                        userId: selectedUserId,
                        date: form.date,
                        start: form.start || null,
                        end: form.end || null,
                        activity: form.activity,
                        attachments,
                        status: 'draft',
                    },
                });
                setEditingId(created?.id ?? null);
            }

            await loadLogbook();
        } catch (e) {
            setError(e?.message || 'Gagal menyimpan draft');
        } finally {
            setBusy(false);
        }
    }

    async function onSelectPhotos(e) {
        const files = Array.from(e.target.files || []);
        e.target.value = '';
        if (!files.length) return;

        setBusy(true);
        setError('');
        try {
            for (const f of files) {
                const uploaded = await uploadPhoto(f);
                if (uploaded?.url) {
                    setForm((prev) => ({
                        ...prev,
                        attachments: [...(prev.attachments || []), uploaded.url],
                    }));
                }
            }
        } catch (err) {
            setError(err?.message || 'Gagal upload lampiran');
        } finally {
            setBusy(false);
        }
    }

    function removeAttachment(url) {
        setForm((prev) => ({
            ...prev,
            attachments: (prev.attachments || []).filter((u) => u !== url),
        }));
    }

    async function submit() {
        if (!token) return;
        setBusy(true);
        setError('');
        try {
            if (!editingId) {
                await saveDraft();
            }
            if (editingId) {
                await apiRequest(`/api/logbook/${editingId}/submit`, { method: 'POST', token });
                resetForm();
                await loadLogbook();
            }
        } catch (e) {
            setError(e?.message || 'Gagal submit');
        } finally {
            setBusy(false);
        }
    }

    async function review(entryId, decision) {
        if (!token) return;
        const comment = window.prompt('Catatan (opsional):', '') ?? '';
        setBusy(true);
        setError('');
        try {
            await apiRequest(`/api/logbook/${entryId}/review`, {
                method: 'POST',
                token,
                body: { decision, comment: comment.trim() || null },
            });
            await loadLogbook();
        } catch (e) {
            setError(e?.message || 'Gagal review');
        } finally {
            setBusy(false);
        }
    }

    return (
        <div>
            <PageHeader
                title={t('nav.logbook')}
                description={
                    isPeserta
                        ? 'Input/edit logbook harian, lalu submit untuk validasi.'
                        : 'Monitoring logbook peserta dan lakukan approve/reject.'
                }
                actions={
                    isPeserta ? (
                        <div className="flex gap-2">
                            <Button variant="secondary" disabled={busy || !form.activity} onClick={saveDraft}>
                                {busy ? 'Memproses…' : 'Simpan Draft'}
                            </Button>
                            <Button variant="primary" disabled={busy || !form.activity} onClick={submit}>
                                {busy ? 'Memproses…' : 'Submit'}
                            </Button>
                        </div>
                    ) : null
                }
            />

            {error ? (
                <div
                    className="mb-4 rounded border border-[color:var(--color-border)] bg-[color:var(--color-surface-2)] p-3 text-sm"
                    role="alert"
                >
                    {error}
                </div>
            ) : null}

            {(isAdmin || isPembimbing) ? (
                <Card className="mb-4">
                    <h2 className="text-sm font-semibold">Pilih Peserta</h2>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className="block">
                            <span className="text-sm">Peserta</span>
                            <select
                                className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] bg-white px-3 text-sm focus-ring"
                                value={selectedUserId ?? ''}
                                onChange={(e) => {
                                    const v = e.target.value;
                                    if (!v) return;
                                    setParams((prev) => {
                                        const next = new URLSearchParams(prev);
                                        next.set('userId', v);
                                        return next;
                                    });
                                }}
                            >
                                {participants.map((p) => (
                                    <option key={p.participant.id} value={p.participant.id}>
                                        {p.participant.name} ({p.participant.nrp || p.participant.email})
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                    <p className="mt-2 text-xs text-[color:var(--color-text-muted)]">
                        Tip: filter entri yang berstatus submitted untuk direview.
                    </p>
                </Card>
            ) : null}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {isPeserta ? (
                    <Card>
                        <h2 className="text-sm font-semibold">Form Logbook</h2>
                        <form className="mt-3 grid grid-cols-1 gap-3" aria-label="Form logbook" onSubmit={(e) => e.preventDefault()}>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="text-sm font-medium" htmlFor="date">Tanggal</label>
                                    <input
                                        id="date"
                                        type="date"
                                        className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring"
                                        value={form.date}
                                        onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-sm font-medium" htmlFor="start">Mulai</label>
                                        <input
                                            id="start"
                                            type="time"
                                            className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring"
                                            value={form.start}
                                            onChange={(e) => setForm((f) => ({ ...f, start: e.target.value }))}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium" htmlFor="end">Selesai</label>
                                        <input
                                            id="end"
                                            type="time"
                                            className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring"
                                            value={form.end}
                                            onChange={(e) => setForm((f) => ({ ...f, end: e.target.value }))}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium" htmlFor="activity">Kegiatan</label>
                                <textarea
                                    id="activity"
                                    rows={6}
                                    className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                    placeholder="Contoh: Membuat modul autentikasi"
                                    value={form.activity}
                                    onChange={(e) => setForm((f) => ({ ...f, activity: e.target.value }))}
                                />
                                <p className="mt-1 text-xs text-[color:var(--color-text-muted)]">
                                    Simpan sebagai draft, lalu submit untuk menunggu validasi.
                                </p>
                            </div>

                            <div>
                                <label className="text-sm font-medium" htmlFor="photo">Lampiran Bukti Foto (opsional)</label>
                                <input
                                    id="photo"
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    className="mt-1 block w-full rounded border border-[color:var(--color-border)] bg-white px-3 py-2 text-sm focus-ring"
                                    onChange={onSelectPhotos}
                                    disabled={busy}
                                />
                                <p className="mt-1 text-xs text-[color:var(--color-text-muted)]">
                                    Format: JPG/PNG/WEBP, max 5MB per file.
                                </p>

                                {(form.attachments || []).length ? (
                                    <div className="mt-2 grid grid-cols-2 gap-2">
                                        {form.attachments.map((url) => (
                                            <div key={url} className="rounded border border-[color:var(--color-border)] p-2">
                                                <img
                                                    src={url}
                                                    alt="Lampiran logbook"
                                                    className="h-28 w-full rounded object-cover"
                                                    loading="lazy"
                                                />
                                                <div className="mt-2 flex items-center justify-between gap-2">
                                                    <a
                                                        href={url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="truncate text-xs underline underline-offset-4 focus-ring"
                                                    >
                                                        Lihat
                                                    </a>
                                                    <button
                                                        type="button"
                                                        className="text-xs underline underline-offset-4 focus-ring"
                                                        onClick={() => removeAttachment(url)}
                                                    >
                                                        Hapus
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : null}
                            </div>

                            {editingId ? (
                                <div className="text-xs text-[color:var(--color-text-muted)]">
                                    Mengedit draft ID: {editingId}{' '}
                                    <button type="button" className="underline underline-offset-4 focus-ring" onClick={resetForm}>
                                        (Batal)
                                    </button>
                                </div>
                            ) : null}
                        </form>
                    </Card>
                ) : (
                    <Card>
                        <h2 className="text-sm font-semibold">Petunjuk Review</h2>
                        <p className="mt-2 text-sm text-[color:var(--color-text-muted)]">
                            Entri berstatus <strong>submitted</strong> dapat di-approve/reject. Tambahkan catatan jika perlu.
                        </p>
                    </Card>
                )}

                <Card>
                    <h2 className="text-sm font-semibold">Daftar Entri</h2>
                    <div className="mt-3 space-y-2">
                        {loading ? (
                            <div className="text-sm text-[color:var(--color-text-muted)]">Memuat…</div>
                        ) : items.length ? (
                            items.map((e) => (
                                <div key={e.id} className="rounded border border-[color:var(--color-border)] p-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="font-medium">{e.date}</div>
                                        <span className="rounded bg-[color:var(--color-surface-2)] px-2 py-1 text-xs">
                                            {e.status}
                                        </span>
                                    </div>
                                    <div className="mt-1 text-sm text-[color:var(--color-text-muted)]">{e.activity}</div>

                                    {(e.attachments || []).length ? (
                                        <div className="mt-2">
                                            <div className="text-sm font-medium">Lampiran</div>
                                            <div className="mt-1 grid grid-cols-2 gap-2">
                                                {e.attachments.map((url) => (
                                                    <a
                                                        key={url}
                                                        href={url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="block rounded border border-[color:var(--color-border)] p-2 focus-ring"
                                                    >
                                                        <img
                                                            src={url}
                                                            alt="Lampiran logbook"
                                                            className="h-24 w-full rounded object-cover"
                                                            loading="lazy"
                                                        />
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    ) : null}
                                    <div className="mt-2 text-sm">
                                        <div className="font-medium">Komentar Supervisor</div>
                                        <div className="text-[color:var(--color-text-muted)]">{e.supervisorComment || '—'}</div>
                                    </div>

                                    {isPeserta && e.status === 'draft' ? (
                                        <div className="mt-3 flex gap-2">
                                            <Button variant="secondary" disabled={busy} onClick={() => beginEdit(e)}>
                                                Edit
                                            </Button>
                                            <Button
                                                variant="primary"
                                                disabled={busy}
                                                onClick={async () => {
                                                    setBusy(true);
                                                    setError('');
                                                    try {
                                                        await apiRequest(`/api/logbook/${e.id}/submit`, { method: 'POST', token });
                                                        await loadLogbook();
                                                    } catch (err) {
                                                        setError(err?.message || 'Gagal submit');
                                                    } finally {
                                                        setBusy(false);
                                                    }
                                                }}
                                            >
                                                Submit
                                            </Button>
                                        </div>
                                    ) : null}

                                    {(isAdmin || isPembimbing) && e.status === 'submitted' ? (
                                        <div className="mt-3 flex gap-2">
                                            <Button variant="primary" disabled={busy} onClick={() => review(e.id, 'approve')}>
                                                Approve
                                            </Button>
                                            <Button variant="secondary" disabled={busy} onClick={() => review(e.id, 'reject')}>
                                                Reject
                                            </Button>
                                        </div>
                                    ) : null}
                                </div>
                            ))
                        ) : (
                            <div className="text-sm text-[color:var(--color-text-muted)]">Belum ada entri.</div>
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
}
