const baseUrl = `${import.meta.env.VITE_API_URL || ''}/api`;

export class AppError extends Error {
    constructor({ code = 'NETWORK_ERROR', message = 'تعذر إكمال الطلب.', status = 500 } = {}) {
        super(message);
        this.code = code;
        this.status = status;
    }
}

let refreshPromise;

async function send(path, options = {}) {
    const { headers, body, ...rest } = options;
    const response = await fetch(`${baseUrl}${path}`, {
        credentials: 'include',
        ...rest,
        body,
        headers: { ...(body && !(body instanceof FormData) && { 'Content-Type': 'application/json' }), ...headers },
    });
    const data = response.status === 204 ? null : await response.json().catch(() => ({}));
    if (!response.ok) throw new AppError({ ...data, status: response.status });
    return data;
}

const refresh = () => refreshPromise ??= send('/auth/refresh', { method: 'POST' })
    .finally(() => { refreshPromise = undefined; });

export const request = (path, options) => send(path, options).catch(async (error) => {
    if (error.code === 'TOKEN_EXPIRED') {
        await refresh();
        return send(path, options);
    }
    throw error instanceof AppError ? error : new AppError({ message: 'تعذر الاتصال بالخادم.' });
});

export const qs = (params = {}) => {
    const value = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '')).toString();
    return value ? `?${value}` : '';
};
export const json = (method, body) => ({ method, body: JSON.stringify(body) });
export const form = (method, body) => ({ method, body });
export const fileUrl = (path) => `${baseUrl}${path}`;
