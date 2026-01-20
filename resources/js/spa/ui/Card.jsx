import React from 'react';

export function Card({ children, className = '' }) {
    return (
        <section className={`rounded border border-[color:var(--color-border)] bg-white p-4 ${className}`}>
            {children}
        </section>
    );
}
