import React from 'react';
import { useTranslation } from 'react-i18next';

import { PageHeader } from '../ui/PageHeader.jsx';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';

export function PengaturanProgramPage() {
    const { t } = useTranslation();

    return (
        <div>
            <PageHeader
                title={t('nav.pengaturan')}
                description="Periode magang, kuota, role management, integrasi kalender (iCal/Google Calendar)."
                actions={<Button variant="primary">Simpan</Button>}
            />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card>
                    <h2 className="text-sm font-semibold">Periode & Kuota</h2>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label className="text-sm font-medium" htmlFor="start">Mulai</label>
                            <input id="start" type="date" className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring" />
                        </div>
                        <div>
                            <label className="text-sm font-medium" htmlFor="end">Selesai</label>
                            <input id="end" type="date" className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring" />
                        </div>
                        <div>
                            <label className="text-sm font-medium" htmlFor="quota">Kuota</label>
                            <input id="quota" type="number" className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring" min={0} />
                        </div>
                    </div>
                </Card>
                <Card>
                    <h2 className="text-sm font-semibold">Integrasi Kalender</h2>
                    <p className="mt-1 text-sm text-[color:var(--color-text-muted)]">Placeholder: iCal/Google Calendar.</p>
                    <div className="mt-3 flex gap-2">
                        <Button variant="secondary">Generate iCal</Button>
                        <Button variant="secondary">Connect Google</Button>
                    </div>
                </Card>
            </div>
        </div>
    );
}
