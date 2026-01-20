import React from 'react';
import { useTranslation } from 'react-i18next';

import { PageHeader } from '../ui/PageHeader.jsx';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';

export function EvaluasiPage() {
    const { t } = useTranslation();

    return (
        <div>
            <PageHeader
                title={t('nav.evaluasi')}
                description="Rubrik penilaian, form supervisor, feedback, dan timeline penilaian."
                actions={<Button variant="primary">Simpan Penilaian</Button>}
            />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card>
                    <h2 className="text-sm font-semibold">Rubrik</h2>
                    <ul className="mt-3 space-y-2 text-sm">
                        <li className="rounded border border-[color:var(--color-border)] p-3">Kedisiplinan (0–5)</li>
                        <li className="rounded border border-[color:var(--color-border)] p-3">Kualitas kerja (0–5)</li>
                        <li className="rounded border border-[color:var(--color-border)] p-3">Kerjasama (0–5)</li>
                    </ul>
                </Card>
                <Card>
                    <h2 className="text-sm font-semibold">Timeline Penilaian</h2>
                    <div className="mt-3 space-y-2 text-sm">
                        <div className="rounded border border-[color:var(--color-border)] p-3">Midterm —</div>
                        <div className="rounded border border-[color:var(--color-border)] p-3">Final —</div>
                    </div>
                </Card>
            </div>
        </div>
    );
}
