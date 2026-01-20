import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { apiRequest } from '../api/http.js';

const AuthContext = createContext(null);

const TOKEN_KEY = 'sim_magang_token';

function safeGetToken() {
    try {
        return localStorage.getItem(TOKEN_KEY);
    } catch {
        return null;
    }
}

function safeSetToken(token) {
    try {
        if (!token) localStorage.removeItem(TOKEN_KEY);
        else localStorage.setItem(TOKEN_KEY, token);
    } catch {
        // ignore
    }
}

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => safeGetToken());
    const [user, setUser] = useState(null);
    const [ready, setReady] = useState(false);
    const [loading, setLoading] = useState(false);

    const logout = useCallback(async () => {
        const currentToken = token;
        setToken(null);
        setUser(null);
        safeSetToken(null);

        if (currentToken) {
            try {
                await apiRequest('/api/auth/logout', { method: 'POST', token: currentToken });
            } catch {
                // ignore
            }
        }
    }, [token]);

    const login = useCallback(async ({ identifier, password }) => {
        setLoading(true);
        try {
            const data = await apiRequest('/api/auth/login', {
                method: 'POST',
                body: { identifier, password },
            });

            setToken(data?.token || null);
            safeSetToken(data?.token || null);
            setUser(data?.user || null);
            return data;
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let cancelled = false;
        const controller = new AbortController();

        async function bootstrap() {
            try {
                if (!token) {
                    if (!cancelled) {
                        setUser(null);
                        setReady(true);
                    }
                    return;
                }

                const me = await apiRequest('/api/me', { token, signal: controller.signal });
                if (!cancelled) {
                    setUser(me);
                    setReady(true);
                }
            } catch {
                if (!cancelled) {
                    setToken(null);
                    safeSetToken(null);
                    setUser(null);
                    setReady(true);
                }
            }
        }

        bootstrap();

        return () => {
            cancelled = true;
            controller.abort();
        };
    }, [token]);

    const value = useMemo(
        () => ({
            token,
            user,
            ready,
            loading,
            login,
            logout,
        }),
        [token, user, ready, loading, login, logout]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
    return ctx;
}
