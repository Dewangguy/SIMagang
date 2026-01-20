import React from 'react';

export function PageHeader({ title, description, actions }) {
    return (
        <div className="mb-4 md:mb-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0">
                    <h1 className="text-xl md:text-2xl font-semibold leading-tight">{title}</h1>
                    {description ? (
                        <p className="mt-1 text-sm text-[color:var(--color-text-muted)]">{description}</p>
                    ) : null}
                </div>
                {actions ? <div className="shrink-0">{actions}</div> : null}
            </div>
        </div>
    );
}
