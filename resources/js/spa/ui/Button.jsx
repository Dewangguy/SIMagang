import React from 'react';

function cx(...parts) {
    return parts.filter(Boolean).join(' ');
}

const VARIANT = {
    primary: 'bg-[color:var(--color-primary)] text-white hover:opacity-95',
    secondary: 'bg-[color:var(--color-surface-2)] text-[color:var(--color-text)] hover:bg-[color:var(--color-surface-3)]',
    ghost: 'bg-transparent hover:bg-[color:var(--color-surface-2)]',
    destructive: 'bg-[color:var(--color-danger)] text-white hover:opacity-95',
};

export function Button({ variant = 'primary', disabled = false, className = '', ...props }) {
    return (
        <button
            {...props}
            disabled={disabled}
            className={cx(
                'inline-flex items-center justify-center gap-2 rounded px-3 py-2 text-sm font-medium',
                'border border-transparent',
                'focus-ring',
                disabled ? 'opacity-50 cursor-not-allowed' : '',
                VARIANT[variant] ?? VARIANT.primary,
                className
            )}
        />
    );
}
