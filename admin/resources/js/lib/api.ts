type ApiOptions = {
    method?: string;
    body?: unknown;
    signal?: AbortSignal;
};

export class ApiError extends Error {
    status: number;
    errors: Record<string, string[]>;

    constructor(message: string, status: number, errors: Record<string, string[]> = {}) {
        super(message);
        this.status = status;
        this.errors = errors;
    }
}

function readCookie(name: string): string | null {
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : null;
}

export async function ensureCsrfCookie(): Promise<void> {
    await fetch('/sanctum/csrf-cookie', {
        credentials: 'include',
        headers: { Accept: 'application/json' },
    });
}

/** Request JSON ke API Laravel dengan cookie sesi + CSRF Sanctum. */
export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
    const method = options.method ?? 'GET';
    const headers: Record<string, string> = { Accept: 'application/json' };

    let body: BodyInit | undefined;
    if (options.body instanceof FormData) {
        body = options.body;
    } else if (options.body !== undefined) {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(options.body);
    }

    if (method !== 'GET' && method !== 'HEAD') {
        const token = readCookie('XSRF-TOKEN');
        if (token) headers['X-XSRF-TOKEN'] = token;
    }

    const response = await fetch(path, {
        method,
        headers,
        body,
        credentials: 'include',
        signal: options.signal,
    });

    if (response.status === 204) return undefined as T;

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const message =
            (data && (data.message as string)) || `Permintaan gagal (${response.status})`;
        throw new ApiError(message, response.status, (data?.errors as Record<string, string[]>) ?? {});
    }

    return data as T;
}
