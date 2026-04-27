const API_BASE = '/api';

class ApiClient {
    constructor() {
        this.token = localStorage.getItem('token');
    }

    setToken(token) {
        this.token = token;
        localStorage.setItem('token', token);
    }

    clearToken() {
        this.token = null;
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        localStorage.removeItem('userId');
    }

    async request(method, path, body = null) {
        const headers = { 'Content-Type': 'application/json' };
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const options = { method, headers };
        if (body) options.body = JSON.stringify(body);

        let res;
        try {
            res = await fetch(`${API_BASE}${path}`, options);
        } catch (networkErr) {
            throw new Error('Network error - please check your connection');
        }

        if (res.status === 401 || res.status === 403) {
            if (!path.startsWith('/auth/')) {
                this.clearToken();
                throw new Error('SESSION_EXPIRED');
            }
        }

        const data = await res.json().catch(() => null);

        if (!res.ok) {
            const error = new Error(data?.message || data?.error || 'Request failed');
            error.status = res.status;
            error.data = data;
            throw error;
        }
        return data;
    }

    get(path) { return this.request('GET', path); }
    post(path, body) { return this.request('POST', path, body); }
    put(path, body) { return this.request('PUT', path, body); }
}

export const api = new ApiClient();
