import React from 'react';

function cx(...parts) {
    return parts.filter(Boolean).join(' ');
}

const VARIANT = {
    primary: 'bg-[color:var(--color-primary)] text-white hover:opacity-95 shadow-sm',
    secondary:
        'bg-white text-[color:var(--color-text)] border border-[color:var(--color-border)] hover:bg-[color:var(--color-surface-2)]',
    ghost: 'bg-transparent text-[color:var(--color-text)] hover:bg-[color:var(--color-surface-2)]',
    destructive: 'bg-[color:var(--color-danger)] text-white hover:opacity-95 shadow-sm',
};

export function Button({ variant = 'primary', disabled = false, className = '', ...props }) {
    return (
        <button
            {...props}
            disabled={disabled}
            className={cx(
                'inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium',
                'focus-ring',
                disabled ? 'opacity-50 cursor-not-allowed' : '',
                VARIANT[variant] ?? VARIANT.primary,
                className
            )}
        />
    );
}
