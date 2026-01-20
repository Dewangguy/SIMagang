import React from 'react';
import { useTranslation } from 'react-i18next';

import { PageHeader } from '../ui/PageHeader.jsx';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';

export function LaporanPage() {
    const { t } = useTranslation();

    return (
        <div>
            <PageHeader
                title={t('nav.laporan')}
                description="Generate laporan per periode (absensi, jam kerja, rangkuman logbook, nilai akhir), preview sertifikat, export PDF/Excel."
                actions={
                    <div className="flex gap-2">
                        <Button variant="secondary">Preview</Button>
                        <Button variant="primary">Export PDF/Excel</Button>
                    </div>
                }
            />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card>
                    <h2 className="text-sm font-semibold">Pilih Periode</h2>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label className="text-sm font-medium" htmlFor="from">Mulai</label>
                            <input id="from" type="date" className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring" />
                        </div>
                        <div>
                            <label className="text-sm font-medium" htmlFor="to">Selesai</label>
                            <input id="to" type="date" className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] px-3 text-sm focus-ring" />
                        </div>
                    </div>
                    <div className="mt-3">
                        <Button variant="primary">Generate Preview</Button>
                    </div>
                </Card>

                <Card>
                    <h2 className="text-sm font-semibold">Preview Sertifikat</h2>
                    <div className="mt-3 h-56 rounded bg-[color:var(--color-surface-2)]" role="img" aria-label="Preview sertifikat" />
                </Card>
            </div>
        </div>
    );
}
