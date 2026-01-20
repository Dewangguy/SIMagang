const DEFAULT_HEADERS = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
};

export class ApiError extends Error {
    constructor(message, { status, details } = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.details = details;
    }
}

async function readJsonSafe(response) {
    const text = await response.text();
    if (!text) return null;
    try {
        return JSON.parse(text);
    } catch {
        return null;
    }
}

export async function apiRequest(path, { method = 'GET', token, body, signal } = {}) {
    const headers = { ...DEFAULT_HEADERS };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(path, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal,
    });

    const payload = await readJsonSafe(res);

    if (!res.ok) {
        const message =
            payload?.message ||
            (res.status === 422 ? 'Validasi gagal' : 'Terjadi kesalahan');
        throw new ApiError(message, { status: res.status, details: payload });
    }

    return payload;
}
