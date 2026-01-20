import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';

import { PageHeader } from '../ui/PageHeader.jsx';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';
import { apiRequest } from '../api/http.js';
import { useAuth } from '../auth/AuthContext.jsx';

export function TugasPage() {
    const { t } = useTranslation();
    const [params, setParams] = useSearchParams();
    const { token, user } = useAuth();

    const isAdmin = user?.role === 'admin';
    const isPembimbing = user?.role === 'pembimbing';
    const isPeserta = user?.role === 'peserta';

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const [internships, setInternships] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [mySubmissions, setMySubmissions] = useState({});

    const [expandedTaskId, setExpandedTaskId] = useState(null);
    const [submissionsByTask, setSubmissionsByTask] = useState({});

    const selectedInternshipId = useMemo(() => {
        const q = params.get('internshipId');
        if (q) return Number(q);
        const first = internships?.[0]?.internship?.id ?? internships?.[0]?.id;
        return first ? Number(first) : null;
    }, [internships, params]);

    const [create, setCreate] = useState({
        title: '',
        description: '',
        dueDate: '',
        priority: 'normal',
    });

    useEffect(() => {
        if (!token) return;
        const controller = new AbortController();

        async function loadInternships() {
            setError('');
            try {
                if (isAdmin || isPembimbing) {
                    const res = await apiRequest('/api/supervision/participants', { token, signal: controller.signal });
                    setInternships(res?.items ?? []);
                } else {
                    const res = await apiRequest('/api/internships', { token, signal: controller.signal });
                    setInternships(res?.items ?? []);
                }
            } catch (e) {
                setError(e?.message || 'Gagal memuat data magang');
                setInternships([]);
            }
        }

        loadInternships();
        return () => controller.abort();
    }, [token, isAdmin, isPembimbing]);

    async function loadTasks(signal) {
        if (!token || !selectedInternshipId) return;
        setLoading(true);
        setError('');
        try {
            const qs = new URLSearchParams({ internshipId: String(selectedInternshipId) });
            const res = await apiRequest(`/api/tasks?${qs.toString()}`, { token, signal });
            const list = res?.items ?? [];
            setTasks(list);

            if (isPeserta) {
                const pairs = await Promise.all(
                    list.map(async (task) => {
                        const mine = await apiRequest(`/api/tasks/${task.id}/submission`, { token, signal });
                        return [task.id, mine?.item ?? null];
                    })
                );
                const map = {};
                for (const [taskId, sub] of pairs) map[taskId] = sub;
                setMySubmissions(map);
            } else {
                setMySubmissions({});
            }
        } catch (e) {
            setError(e?.message || 'Gagal memuat tugas');
            setTasks([]);
            setMySubmissions({});
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const controller = new AbortController();
        loadTasks(controller.signal);
        return () => controller.abort();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token, selectedInternshipId, isPeserta]);

    async function createTask(e) {
        e.preventDefault();
        if (!token || !selectedInternshipId) return;
        setBusy(true);
        setError('');
        try {
            await apiRequest('/api/tasks', {
                method: 'POST',
                token,
                body: {
                    internshipId: selectedInternshipId,
                    title: create.title.trim(),
                    description: create.description.trim() || null,
                    dueDate: create.dueDate || null,
                    priority: create.priority,
                },
            });
            setCreate({ title: '', description: '', dueDate: '', priority: 'normal' });
            await loadTasks();
        } catch (e2) {
            setError(e2?.message || 'Gagal membuat tugas');
        } finally {
            setBusy(false);
        }
    }

    async function submitMy(taskId, note, attachmentsText) {
        if (!token) return;
        setBusy(true);
        setError('');
        try {
            const attachments = (attachmentsText || '')
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);

            const res = await apiRequest(`/api/tasks/${taskId}/submission`, {
                method: 'PATCH',
                token,
                body: { note: note.trim() || null, attachments },
            });

            setMySubmissions((prev) => ({ ...prev, [taskId]: res?.item ?? prev[taskId] }));
        } catch (e) {
            setError(e?.message || 'Gagal submit');
        } finally {
            setBusy(false);
        }
    }

    async function toggleSubmissions(taskId) {
        if (expandedTaskId === taskId) {
            setExpandedTaskId(null);
            return;
        }
        setExpandedTaskId(taskId);
        if (submissionsByTask[taskId]) return;

        setBusy(true);
        setError('');
        try {
            const res = await apiRequest(`/api/tasks/${taskId}/submissions`, { token });
            setSubmissionsByTask((prev) => ({ ...prev, [taskId]: res?.items ?? [] }));
        } catch (e) {
            setError(e?.message || 'Gagal memuat submissions');
        } finally {
            setBusy(false);
        }
    }

    async function review(taskId, submissionId, payload) {
        setBusy(true);
        setError('');
        try {
            await apiRequest(`/api/tasks/${taskId}/submissions/${submissionId}/review`, {
                method: 'POST',
                token,
                body: payload,
            });
            const res = await apiRequest(`/api/tasks/${taskId}/submissions`, { token });
            setSubmissionsByTask((prev) => ({ ...prev, [taskId]: res?.items ?? [] }));
        } catch (e) {
            setError(e?.message || 'Gagal review');
        } finally {
            setBusy(false);
        }
    }

    const internshipOptions = useMemo(() => {
        if (isAdmin || isPembimbing) {
            return internships.map((row) => ({
                id: row?.internship?.id,
                label: `${row?.participant?.name || 'Peserta'} — ${row?.internship?.company || '—'} (${row?.internship?.id})`,
            }));
        }

        return internships.map((i) => ({
            id: i.id,
            label: `${i.company || '—'} — ${i.position || '—'} (${i.id})`,
        }));
    }, [internships, isAdmin, isPembimbing]);

    return (
        <div>
            <PageHeader
                title={t('nav.tugas')}
                description={
                    isPeserta
                        ? 'Lihat daftar tugas dan upload/update pengumpulan.'
                        : 'Kelola tugas peserta dan berikan feedback & penilaian.'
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

            <Card className="mb-4">
                <h2 className="text-sm font-semibold">Pilih Magang</h2>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block">
                        <span className="text-sm">Internship</span>
                        <select
                            className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] bg-white px-3 text-sm focus-ring"
                            value={selectedInternshipId ?? ''}
                            onChange={(e) => {
                                const v = e.target.value;
                                if (!v) return;
                                setParams((prev) => {
                                    const next = new URLSearchParams(prev);
                                    next.set('internshipId', v);
                                    return next;
                                });
                            }}
                        >
                            {internshipOptions.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
            </Card>

            {(isAdmin || isPembimbing) ? (
                <Card className="mb-4">
                    <h2 className="text-sm font-semibold">Buat Tugas</h2>
                    <form onSubmit={createTask} className="mt-3 grid grid-cols-1 gap-3">
                        <label className="block">
                            <span className="text-sm">Judul</span>
                            <input
                                className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring"
                                value={create.title}
                                onChange={(e) => setCreate((s) => ({ ...s, title: e.target.value }))}
                                required
                            />
                        </label>
                        <label className="block">
                            <span className="text-sm">Deskripsi</span>
                            <textarea
                                className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                rows={3}
                                value={create.description}
                                onChange={(e) => setCreate((s) => ({ ...s, description: e.target.value }))}
                            />
                        </label>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="block">
                                <span className="text-sm">Deadline</span>
                                <input
                                    type="date"
                                    className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring"
                                    value={create.dueDate}
                                    onChange={(e) => setCreate((s) => ({ ...s, dueDate: e.target.value }))}
                                />
                            </label>
                            <label className="block">
                                <span className="text-sm">Prioritas</span>
                                <select
                                    className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] bg-white px-3 text-sm focus-ring"
                                    value={create.priority}
                                    onChange={(e) => setCreate((s) => ({ ...s, priority: e.target.value }))}
                                >
                                    <option value="low">Low</option>
                                    <option value="normal">Normal</option>
                                    <option value="high">High</option>
                                </select>
                            </label>
                        </div>
                        <div>
                            <Button variant="primary" disabled={busy}>
                                {busy ? 'Memproses…' : 'Tambah Tugas'}
                            </Button>
                        </div>
                    </form>
                </Card>
            ) : null}

            <Card>
                <h2 className="text-sm font-semibold">Daftar Tugas</h2>
                <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full text-sm" aria-label="Daftar tugas">
                        <thead>
                            <tr className="text-left text-[color:var(--color-text-muted)]">
                                <th className="py-2 pr-4">Judul</th>
                                <th className="py-2 pr-4">Status</th>
                                <th className="py-2 pr-4">Prioritas</th>
                                <th className="py-2 pr-4">Deadline</th>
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
                            ) : tasks.length ? (
                                tasks.map((task) => (
                                    <React.Fragment key={task.id}>
                                        <tr className="border-t border-[color:var(--color-border)]">
                                            <td className="py-2 pr-4">{task.title}</td>
                                            <td className="py-2 pr-4">{task.status}</td>
                                            <td className="py-2 pr-4">{task.priority}</td>
                                            <td className="py-2 pr-4">{task.dueDate || '—'}</td>
                                            <td className="py-2 pr-4">
                                                {isPeserta ? (
                                                    <span className="text-[color:var(--color-text-muted)]">
                                                        {mySubmissions[task.id]?.reviewed_at
                                                            ? `Reviewed (${mySubmissions[task.id]?.status})`
                                                            : mySubmissions[task.id]
                                                              ? 'Submitted'
                                                              : '—'}
                                                    </span>
                                                ) : (
                                                    <Button
                                                        variant="secondary"
                                                        disabled={busy}
                                                        onClick={() => toggleSubmissions(task.id)}
                                                    >
                                                        {expandedTaskId === task.id ? 'Tutup' : 'Submissions'}
                                                    </Button>
                                                )}
                                            </td>
                                        </tr>

                                        {isPeserta ? (
                                            <tr className="border-t border-[color:var(--color-border)]">
                                                <td className="py-3" colSpan={5}>
                                                    <div className="grid grid-cols-1 gap-3">
                                                        <div className="text-sm font-medium">Pengumpulan</div>
                                                        <label className="block">
                                                            <span className="text-sm">Catatan</span>
                                                            <textarea
                                                                className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                                                                rows={3}
                                                                value={mySubmissions[task.id]?.note || ''}
                                                                onChange={(e) => {
                                                                    const note = e.target.value;
                                                                    setMySubmissions((prev) => ({
                                                                        ...prev,
                                                                        [task.id]: { ...(prev[task.id] || {}), note },
                                                                    }));
                                                                }}
                                                            />
                                                        </label>
                                                        <label className="block">
                                                            <span className="text-sm">Lampiran (koma)</span>
                                                            <input
                                                                className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring"
                                                                value={(mySubmissions[task.id]?.attachments || []).join(', ')}
                                                                onChange={(e) => {
                                                                    const attachmentsText = e.target.value;
                                                                    const attachments = attachmentsText
                                                                        .split(',')
                                                                        .map((s) => s.trim())
                                                                        .filter(Boolean);
                                                                    setMySubmissions((prev) => ({
                                                                        ...prev,
                                                                        [task.id]: { ...(prev[task.id] || {}), attachments },
                                                                    }));
                                                                }}
                                                                placeholder="https://..., file.pdf"
                                                            />
                                                        </label>
                                                        <div className="flex gap-2">
                                                            <Button
                                                                variant="primary"
                                                                disabled={busy}
                                                                onClick={() =>
                                                                    submitMy(
                                                                        task.id,
                                                                        mySubmissions[task.id]?.note || '',
                                                                        (mySubmissions[task.id]?.attachments || []).join(', ')
                                                                    )
                                                                }
                                                            >
                                                                {busy ? 'Memproses…' : 'Upload/Update'}
                                                            </Button>
                                                            <span className="text-sm text-[color:var(--color-text-muted)]">
                                                                Status: {mySubmissions[task.id]?.reviewed_at ? mySubmissions[task.id]?.status : mySubmissions[task.id] ? 'submitted' : '—'}
                                                                {mySubmissions[task.id]?.score !== null && mySubmissions[task.id]?.score !== undefined
                                                                    ? ` | Score: ${mySubmissions[task.id]?.score}`
                                                                    : ''}
                                                            </span>
                                                        </div>
                                                        {mySubmissions[task.id]?.review_comment ? (
                                                            <div className="text-sm">
                                                                <div className="font-medium">Feedback</div>
                                                                <div className="text-[color:var(--color-text-muted)]">{mySubmissions[task.id]?.review_comment}</div>
                                                            </div>
                                                        ) : null}
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : null}

                                        {(isAdmin || isPembimbing) && expandedTaskId === task.id ? (
                                            <tr className="border-t border-[color:var(--color-border)]">
                                                <td className="py-3" colSpan={5}>
                                                    <div className="text-sm font-medium">Daftar Submission</div>
                                                    <div className="mt-2 space-y-2">
                                                        {(submissionsByTask[task.id] || []).length ? (
                                                            (submissionsByTask[task.id] || []).map((s) => (
                                                                <SubmissionReviewRow
                                                                    key={s.id}
                                                                    submission={s}
                                                                    busy={busy}
                                                                    onReview={(payload) => review(task.id, s.id, payload)}
                                                                />
                                                            ))
                                                        ) : (
                                                            <div className="text-sm text-[color:var(--color-text-muted)]">Belum ada submission.</div>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : null}
                                    </React.Fragment>
                                ))
                            ) : (
                                <tr className="border-t border-[color:var(--color-border)]">
                                    <td className="py-2 pr-4" colSpan={5}>
                                        Belum ada tugas.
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

function SubmissionReviewRow({ submission, busy, onReview }) {
    const [status, setStatus] = useState('accepted');
    const [score, setScore] = useState('');
    const [comment, setComment] = useState('');

    return (
        <div className="rounded border border-[color:var(--color-border)] p-3">
            <div className="flex items-center justify-between gap-3">
                <div className="text-sm font-medium">Submission #{submission.id}</div>
                <div className="text-xs text-[color:var(--color-text-muted)]">{submission.status}</div>
            </div>

            {submission.note ? <div className="mt-1 text-sm text-[color:var(--color-text-muted)]">{submission.note}</div> : null}

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="block">
                    <span className="text-sm">Keputusan</span>
                    <select
                        className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] bg-white px-3 text-sm focus-ring"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                    >
                        <option value="accepted">Accepted</option>
                        <option value="rejected">Rejected</option>
                    </select>
                </label>

                <label className="block">
                    <span className="text-sm">Score (0-100)</span>
                    <input
                        className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring"
                        value={score}
                        onChange={(e) => setScore(e.target.value)}
                        inputMode="numeric"
                        placeholder="(opsional)"
                    />
                </label>

                <label className="block sm:col-span-3">
                    <span className="text-sm">Feedback</span>
                    <textarea
                        className="mt-1 w-full rounded border border-[color:var(--color-border)] px-3 py-2 text-sm focus-ring"
                        rows={2}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="(opsional)"
                    />
                </label>
            </div>

            <div className="mt-3">
                <Button
                    variant="primary"
                    disabled={busy}
                    onClick={() =>
                        onReview({
                            status,
                            score: score.trim() ? Number(score) : null,
                            comment: comment.trim() || null,
                        })
                    }
                >
                    {busy ? 'Memproses…' : 'Simpan Review'}
                </Button>
            </div>
        </div>
    );
}
