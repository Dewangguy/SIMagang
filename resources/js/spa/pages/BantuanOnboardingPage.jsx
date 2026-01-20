import React from 'react';
import { useTranslation } from 'react-i18next';

import { PageHeader } from '../ui/PageHeader.jsx';
import { Card } from '../ui/Card.jsx';

export function BantuanOnboardingPage() {
    const { t } = useTranslation();

    return (
        <div>
            <PageHeader
                title={t('nav.bantuan')}
                description="Tutorial singkat, FAQ, dan kontak admin."
            />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card>
                    <h2 className="text-sm font-semibold">Onboarding</h2>
                    <ol className="mt-3 list-decimal pl-5 text-sm space-y-2">
                        <li>Lengkapi profil & dokumen.</li>
                        <li>Lakukan absensi harian.</li>
                        <li>Isi logbook dan submit untuk review.</li>
                        <li>Lihat tugas & deadline.</li>
                    </ol>
                </Card>
                <Card>
                    <h2 className="text-sm font-semibold">FAQ</h2>
                    <ul className="mt-3 space-y-2 text-sm">
                        <li className="rounded border border-[color:var(--color-border)] p-3">Bagaimana cara absensi QR?</li>
                        <li className="rounded border border-[color:var(--color-border)] p-3">Bagaimana submit logbook?</li>
                        <li className="rounded border border-[color:var(--color-border)] p-3">Siapa kontak admin?</li>
                    </ul>
                </Card>
            </div>
        </div>
    );
}
