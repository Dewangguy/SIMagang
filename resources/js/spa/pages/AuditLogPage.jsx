import React from 'react';
import { useTranslation } from 'react-i18next';

import { PageHeader } from '../ui/PageHeader.jsx';
import { Card } from '../ui/Card.jsx';

export function AuditLogPage() {
    const { t } = useTranslation();

    return (
        <div>
            <PageHeader
                title={t('nav.audit')}
                description="Catatan perubahan data, aktivitas login, dan download."
            />

            <Card>
                <h2 className="text-sm font-semibold">Audit Trail</h2>
                <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full text-sm" aria-label="Audit log">
                        <thead>
                            <tr className="text-left text-[color:var(--color-text-muted)]">
                                <th className="py-2 pr-4">Waktu</th>
                                <th className="py-2 pr-4">Aktor</th>
                                <th className="py-2 pr-4">Aksi</th>
                                <th className="py-2 pr-4">Objek</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="border-t border-[color:var(--color-border)]">
                                <td className="py-2 pr-4">2026-01-12 10:15</td>
                                <td className="py-2 pr-4">admin@instansi.go.id</td>
                                <td className="py-2 pr-4">UPDATE</td>
                                <td className="py-2 pr-4">Peserta MNG-001</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}
