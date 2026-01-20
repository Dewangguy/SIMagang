import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { LanguageSwitcher } from '../ui/LanguageSwitcher.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

export function LoginPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { login, loading } = useAuth();

    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    return (
        <div className="min-h-screen bg-[color:var(--color-bg)] text-[color:var(--color-text)] flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <div className="text-sm text-[color:var(--color-text-muted)]">{t('app.name')}</div>
                    </div>
                    <LanguageSwitcher />
                </div>

                <Card>
                    <h1 className="text-xl font-semibold">{t('auth.title')}</h1>
                    <p className="mt-1 text-sm text-[color:var(--color-text-muted)]">{t('auth.subtitle')}</p>

                    <form
                        className="mt-4 space-y-3"
                        onSubmit={async (e) => {
                            e.preventDefault();
                            setError('');

                            try {
                                await login({ identifier, password });
                                navigate('/dashboard');
                            } catch {
                                setError(t('auth.invalidCredentials'));
                            }
                        }}
                        aria-label="Form login"
                    >
                        {error ? (
                            <div
                                role="alert"
                                className="rounded border border-[color:var(--color-danger)] bg-white px-3 py-2 text-sm text-[color:var(--color-danger)]"
                            >
                                {error}
                            </div>
                        ) : null}
                        <div>
                            <label className="text-sm font-medium" htmlFor="emailOrNrp">
                                {t('auth.emailOrNrp')}
                            </label>
                            <input
                                id="emailOrNrp"
                                name="emailOrNrp"
                                type="text"
                                required
                                className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] bg-white px-3 text-sm focus-ring"
                                autoComplete="username"
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium" htmlFor="password">
                                {t('auth.password')}
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                className="mt-1 h-10 w-full rounded border border-[color:var(--color-border)] bg-white px-3 text-sm focus-ring"
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <div className="mt-2">
                                <a href="#" className="text-sm underline underline-offset-4 focus-ring">
                                    {t('auth.forgot')}
                                </a>
                            </div>
                        </div>

                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? t('auth.signingIn') : t('auth.login')}
                        </Button>

                        <div className="grid grid-cols-1 gap-2">
                            <Button type="button" variant="secondary" className="w-full" disabled={loading}>
                                {t('auth.continueWithGoogle')}
                            </Button>
                            <Button type="button" variant="secondary" className="w-full" disabled={loading}>
                                {t('auth.continueWithSso')}
                            </Button>
                        </div>

                        <p className="text-xs text-[color:var(--color-text-muted)]">{t('auth.helper')}</p>
                    </form>
                </Card>
            </div>
        </div>
    );
}
