import React from 'react';
import { Navigate } from 'react-router-dom';

import { useAuth } from './AuthContext.jsx';

export function RequireAuth({ children }) {
    const { ready, token } = useAuth();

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

    return children;
}
