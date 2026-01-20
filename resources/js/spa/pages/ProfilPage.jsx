import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PageHeader } from '../ui/PageHeader.jsx';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';
import { apiRequest } from '../api/http.js';
import { useAuth } from '../auth/AuthContext.jsx';

export function ProfilPage() {
    const { t } = useTranslation();
    const { token, user } = useAuth();

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [form, setForm] = useState({
        name: user?.name || '',
        email: user?.email || '',
        nrp: user?.nrp || '',
        password: '',
    });

    async function onSubmit(e) {
        e.preventDefault();
        if (!token) return;
        setSaving(true);
        setError('');
        setSuccess('');
        try {
            await apiRequest('/api/profile', {
                method: 'PATCH',
                token,
                body: {
                    name: form.name.trim(),
                    email: form.email.trim(),
                    nrp: form.nrp.trim() || null,
                    password: form.password.trim() || null,
                },
            });
            setSuccess('Profil berhasil diperbarui.');
            setForm((f) => ({ ...f, password: '' }));
        } catch (e2) {
            setError(e2?.message || 'Gagal memperbarui profil');
        } finally {
            setSaving(false);
        }
    }

    return (
        <div>
            <PageHeader title={t('nav.profil')} description="Edit profil (nama, email, NRP, password)." />

            {error ? (
                <div
                    className="mb-4 rounded border border-[color:var(--color-border)] bg-[color:var(--color-surface-2)] p-3 text-sm"
                    role="alert"
                >
                    {error}
                </div>
            ) : null}
            {success ? (
                <div
                    className="mb-4 rounded border border-[color:var(--color-border)] bg-[color:var(--color-surface-2)] p-3 text-sm"
                    role="status"
                >
                    {success}
                </div>
            ) : null}

            <Card>
                <h2 className="text-sm font-semibold">Form Profil</h2>
                <form onSubmit={onSubmit} className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                    <label className="block">
                        <span className="text-sm">Nama</span>
                        <input
                            className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring"
                            value={form.name}
                            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                            required
                        />
                    </label>
                    <label className="block">
                        <span className="text-sm">Email</span>
                        <input
                            className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring"
                            value={form.email}
                            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                            type="email"
                            required
                        />
                    </label>
                    <label className="block">
                        <span className="text-sm">NRP</span>
                        <input
                            className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring"
                            value={form.nrp}
                            onChange={(e) => setForm((f) => ({ ...f, nrp: e.target.value }))}
                        />
                    </label>
                    <label className="block">
                        <span className="text-sm">Password baru (opsional)</span>
                        <input
                            className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring"
                            value={form.password}
                            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                            type="password"
                            minLength={6}
                        />
                    </label>
                    <div className="md:col-span-2">
                        <Button variant="primary" disabled={saving}>
                            {saving ? 'Menyimpan…' : 'Simpan'}
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}
