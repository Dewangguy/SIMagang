import React from 'react';
import { Navigate } from 'react-router-dom';

import { useAuth } from './AuthContext.jsx';

export function RequireRole({ roles = [], children }) {
    const { ready, token, user } = useAuth();

    if (!ready) {
        return (
            <div className="p-4 text-sm text-[color:var(--color-text-muted)]" aria-live="polite">
                Memuat…
            </div>
        );
    }

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    const role = user?.role;
    const allowed = roles.length === 0 || (role && roles.includes(role));
    if (!allowed) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}
