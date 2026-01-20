import React from 'react';
import { useTranslation } from 'react-i18next';

import { PageHeader } from '../ui/PageHeader.jsx';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';

export function NotifikasiChatPage() {
    const { t } = useTranslation();

    return (
        <div>
            <PageHeader
                title={t('nav.notifikasi')}
                description="In-app notifications, email templates, dan chat/komentar per entri."
            />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card>
                    <h2 className="text-sm font-semibold">Notifikasi</h2>
                    <ul className="mt-3 space-y-2 text-sm" aria-label="Daftar notifikasi">
                        <li className="rounded border border-[color:var(--color-border)] p-3">Supervisor mengomentari logbook L-100</li>
                        <li className="rounded border border-[color:var(--color-border)] p-3">Reminder: submit logbook hari ini</li>
                    </ul>
                </Card>
                <Card>
                    <h2 className="text-sm font-semibold">Chat/Komентар</h2>
                    <div className="mt-3 h-40 rounded border border-[color:var(--color-border)] p-3 text-sm" role="log" aria-label="Thread chat">
                        <div className="text-[color:var(--color-text-muted)]">Thread per entri (placeholder)</div>
                    </div>
                    <div className="mt-3 flex gap-2">
                        <label className="sr-only" htmlFor="msg">Pesan</label>
                        <input id="msg" className="h-10 flex-1 rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring" placeholder="Tulis komentar…" />
                        <Button variant="primary">Kirim</Button>
                    </div>
                </Card>
            </div>
        </div>
    );
}
