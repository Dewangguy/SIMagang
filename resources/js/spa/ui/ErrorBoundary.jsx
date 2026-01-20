import React from 'react';

export class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        // Keep console output for debugging in browser DevTools.
        // eslint-disable-next-line no-console
        console.error('UI crashed:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: 16, fontFamily: 'ui-sans-serif, system-ui', color: '#0f172a' }}>
                    <h1 style={{ fontSize: 18, fontWeight: 700 }}>Aplikasi mengalami error</h1>
                    <p style={{ marginTop: 8 }}>
                        Buka DevTools (F12) → tab Console untuk detail error.
                    </p>
                    <pre style={{ marginTop: 12, whiteSpace: 'pre-wrap', color: '#b91c1c' }}>
                        {String(this.state.error?.message ?? this.state.error ?? 'Unknown error')}
                    </pre>
                </div>
            );
        }

        return this.props.children;
    }
}
