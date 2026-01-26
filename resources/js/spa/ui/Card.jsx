import React from 'react';

export function Card({ children, className = '' }) {
    return (
        <section className={`rounded-xl border border-[color:var(--color-border)] bg-white p-5 shadow-sm ${className}`}>
            {children}
        </section>
    );
}
