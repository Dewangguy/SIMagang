import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { PageHeader } from '../ui/PageHeader.jsx';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';
import { apiRequest } from '../api/http.js';
import { useAuth } from '../auth/AuthContext.jsx';

export function PesertaBimbinganPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { token } = useAuth();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [items, setItems] = useState([]);

    useEffect(() => {
        if (!token) return;
        const controller = new AbortController();

        async function load() {
            setLoading(true);
            setError('');
            try {
                const res = await apiRequest('/api/supervision/participants', { token, signal: controller.signal });
                setItems(res?.items ?? []);
            } catch (e) {
                setError(e?.message || 'Gagal memuat peserta bimbingan');
            } finally {
                setLoading(false);
            }
        }

        load();
        return () => controller.abort();
    }, [token]);

    return (
        <div>
            <PageHeader title={t('nav.pesertaBimbingan')} description="Monitoring peserta bimbingan (absensi, logbook, tugas)." />

            {error ? (
                <div
                    className="mb-4 rounded border border-[color:var(--color-border)] bg-[color:var(--color-surface-2)] p-3 text-sm"
                    role="alert"
                >
                    {error}
                </div>
            ) : null}

            <Card>
                <h2 className="text-sm font-semibold">Daftar Peserta</h2>
                <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full text-sm" aria-label="Daftar peserta bimbingan">
                        <thead>
                            <tr className="text-left text-[color:var(--color-text-muted)]">
                                <th className="py-2 pr-4">Nama</th>
                                <th className="py-2 pr-4">NRP</th>
                                <th className="py-2 pr-4">Asal Kampus</th>
                                <th className="py-2 pr-4">Penempatan</th>
                                <th className="py-2 pr-4">Aksi</th>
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
                                items.map((row) => (
                                    <tr
                                        key={row?.internship?.id ?? `${row?.participant?.id}`}
                                        className="border-t border-[color:var(--color-border)]"
                                    >
                                        <td className="py-2 pr-4">{row?.participant?.name || '—'}</td>
                                        <td className="py-2 pr-4">{row?.participant?.nrp || '—'}</td>
                                        <td className="py-2 pr-4">{row?.internship?.institution || '—'}</td>
                                        <td className="py-2 pr-4">{row?.internship?.company || '—'}</td>
                                        <td className="py-2 pr-4">
                                            <div className="flex flex-wrap gap-2">
                                                <Button
                                                    variant="secondary"
                                                    onClick={() =>
                                                        navigate(`/absensi?userId=${row?.participant?.id}`)
                                                    }
                                                >
                                                    Absensi
                                                </Button>
                                                <Button
                                                    variant="secondary"
                                                    onClick={() =>
                                                        navigate(`/logbook?userId=${row?.participant?.id}`)
                                                    }
                                                >
                                                    Logbook
                                                </Button>
                                                <Button
                                                    variant="secondary"
                                                    onClick={() =>
                                                        navigate(`/tugas?internshipId=${row?.internship?.id}`)
                                                    }
                                                >
                                                    Tugas
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr className="border-t border-[color:var(--color-border)]">
                                    <td className="py-2 pr-4" colSpan={5}>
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
