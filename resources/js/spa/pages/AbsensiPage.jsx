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

function getLastNDaysRange(days) {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);

    const fmt = (d) => {
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    };

    return { from: fmt(start), to: fmt(end) };
}

function getCoordsSafe() {
    return new Promise((resolve) => {
        if (!navigator?.geolocation) return resolve(null);
        navigator.geolocation.getCurrentPosition(
            (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
            () => resolve(null),
            { enableHighAccuracy: false, timeout: 5000 }
        );
    });
}

export function AbsensiPage() {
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

    const [method, setMethod] = useState('MANUAL');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [items, setItems] = useState([]);
    const [busy, setBusy] = useState(false);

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

    async function loadAbsensi(signal) {
        if (!token) return;
        if (!selectedUserId) return;

        setLoading(true);
        setError('');
        try {
            const { from, to } = getLastNDaysRange(30);
            const qs = new URLSearchParams({ userId: String(selectedUserId), from, to });
            const res = await apiRequest(`/api/absensi?${qs.toString()}`, { token, signal });
            setItems(res?.items ?? []);
        } catch (e) {
            setError(e?.message || 'Gagal memuat absensi');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const controller = new AbortController();
        loadAbsensi(controller.signal);
        return () => controller.abort();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token, selectedUserId]);

    const today = todayIso();
    const todayRecord = useMemo(() => items.find((x) => x.date === today), [items, today]);
    const canCheckIn = isPeserta && !todayRecord?.checkIn;
    const canCheckOut = isPeserta && !!todayRecord?.checkIn && !todayRecord?.checkOut;

    async function checkIn() {
        if (!token || !selectedUserId) return;
        setBusy(true);
        setError('');
        try {
            const coords = await getCoordsSafe();
            await apiRequest('/api/absensi/check-in', {
                method: 'POST',
                token,
                body: { method, ...(coords ?? {}) },
            });
            await loadAbsensi();
        } catch (e) {
            setError(e?.message || 'Gagal check-in');
        } finally {
            setBusy(false);
        }
    }

    async function checkOut() {
        if (!token || !selectedUserId) return;
        setBusy(true);
        setError('');
        try {
            const coords = await getCoordsSafe();
            await apiRequest('/api/absensi/check-out', {
                method: 'POST',
                token,
                body: { ...(coords ?? {}) },
            });
            await loadAbsensi();
        } catch (e) {
            setError(e?.message || 'Gagal check-out');
        } finally {
            setBusy(false);
        }
    }

    async function verify(date, decision) {
        if (!token || !selectedUserId) return;
        const comment = window.prompt('Komentar verifikasi (opsional):', '') ?? '';
        setBusy(true);
        setError('');
        try {
            await apiRequest('/api/absensi/verify', {
                method: 'POST',
                token,
                body: { userId: selectedUserId, date, decision, comment: comment.trim() || null },
            });
            await loadAbsensi();
        } catch (e) {
            setError(e?.message || 'Gagal verifikasi');
        } finally {
            setBusy(false);
        }
    }

    return (
        <div>
            <PageHeader
                title={t('nav.absensi')}
                description={
                    isPeserta
                        ? 'Isi absensi harian dan lihat riwayat pribadi.'
                        : 'Monitoring absensi peserta (berdasarkan peserta bimbingan).'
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
                        Akses dibatasi: pembimbing hanya peserta bimbingan.
                    </p>
                </Card>
            ) : null}

            {isPeserta ? (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <Card>
                        <h2 className="text-sm font-semibold">Absensi Hari Ini</h2>
                        <div className="mt-3 grid grid-cols-1 gap-3">
                            <label className="block">
                                <span className="text-sm">Metode</span>
                                <select
                                    className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] bg-white px-3 text-sm focus-ring"
                                    value={method}
                                    onChange={(e) => setMethod(e.target.value)}
                                >
                                    <option value="MANUAL">Manual</option>
                                    <option value="QR">QR</option>
                                    <option value="GEOFENCE">Geofence</option>
                                </select>
                            </label>

                            <div className="flex flex-wrap gap-2">
                                <Button variant="primary" disabled={busy || !canCheckIn} onClick={checkIn}>
                                    {busy ? 'Memproses…' : 'Check-in'}
                                </Button>
                                <Button variant="secondary" disabled={busy || !canCheckOut} onClick={checkOut}>
                                    {busy ? 'Memproses…' : 'Check-out'}
                                </Button>
                            </div>

                            <div className="text-sm text-[color:var(--color-text-muted)]">
                                Status: {todayRecord?.status || '—'}
                            </div>
                        </div>
                    </Card>

                    <Card>
                        <h2 className="text-sm font-semibold">Riwayat Absensi</h2>
                        <div className="mt-3 overflow-x-auto">
                            <table className="min-w-full text-sm" aria-label="Riwayat absensi">
                                <thead>
                                    <tr className="text-left text-[color:var(--color-text-muted)]">
                                        <th className="py-2 pr-4">Tanggal</th>
                                        <th className="py-2 pr-4">Masuk</th>
                                        <th className="py-2 pr-4">Pulang</th>
                                        <th className="py-2 pr-4">Metode</th>
                                        <th className="py-2 pr-4">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr className="border-t border-[color:var(--color-border)]">
                                            <td className="py-2 pr-4" colSpan={5}>
                                                Memuat…
                                            </td>
                                        </tr>
                                    ) : items.length ? (
                                        items.map((r) => (
                                            <tr key={r.date} className="border-t border-[color:var(--color-border)]">
                                                <td className="py-2 pr-4">{r.date}</td>
                                                <td className="py-2 pr-4">{r.checkIn || '—'}</td>
                                                <td className="py-2 pr-4">{r.checkOut || '—'}</td>
                                                <td className="py-2 pr-4">{r.method || '—'}</td>
                                                <td className="py-2 pr-4">{r.status || '—'}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr className="border-t border-[color:var(--color-border)]">
                                            <td className="py-2 pr-4" colSpan={5}>
                                                Belum ada data.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>
            ) : (
                <Card>
                    <h2 className="text-sm font-semibold">Rekap Absensi</h2>
                    <div className="mt-3 overflow-x-auto">
                        <table className="min-w-full text-sm" aria-label="Rekap absensi peserta">
                            <thead>
                                <tr className="text-left text-[color:var(--color-text-muted)]">
                                    <th className="py-2 pr-4">Tanggal</th>
                                    <th className="py-2 pr-4">Masuk</th>
                                    <th className="py-2 pr-4">Pulang</th>
                                    <th className="py-2 pr-4">Metode</th>
                                    <th className="py-2 pr-4">Status</th>
                                    {isAdmin ? <th className="py-2 pr-4">Verifikasi</th> : null}
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr className="border-t border-[color:var(--color-border)]">
                                        <td className="py-2 pr-4" colSpan={isAdmin ? 6 : 5}>
                                            Memuat…
                                        </td>
                                    </tr>
                                ) : items.length ? (
                                    items.map((r) => (
                                        <tr key={r.date} className="border-t border-[color:var(--color-border)]">
                                            <td className="py-2 pr-4">{r.date}</td>
                                            <td className="py-2 pr-4">{r.checkIn || '—'}</td>
                                            <td className="py-2 pr-4">{r.checkOut || '—'}</td>
                                            <td className="py-2 pr-4">{r.method || '—'}</td>
                                            <td className="py-2 pr-4">{r.status || '—'}</td>
                                            {isAdmin ? (
                                                <td className="py-2 pr-4">
                                                    {r.status === 'pending' ? (
                                                        <div className="flex gap-2">
                                                            <Button
                                                                variant="primary"
                                                                disabled={busy}
                                                                onClick={() => verify(r.date, 'verify')}
                                                            >
                                                                Verify
                                                            </Button>
                                                            <Button
                                                                variant="secondary"
                                                                disabled={busy}
                                                                onClick={() => verify(r.date, 'reject')}
                                                            >
                                                                Reject
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <span className="text-[color:var(--color-text-muted)]">—</span>
                                                    )}
                                                </td>
                                            ) : null}
                                        </tr>
                                    ))
                                ) : (
                                    <tr className="border-t border-[color:var(--color-border)]">
                                        <td className="py-2 pr-4" colSpan={isAdmin ? 6 : 5}>
                                            Belum ada data.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}
        </div>
    );
}
