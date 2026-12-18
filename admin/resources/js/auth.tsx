import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, ensureCsrfCookie } from './lib/api';

export type AdminUser = {
    id: number;
    name: string;
    email: string;
};

type AuthState = {
    user: AdminUser | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AdminUser | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        api<{ user: AdminUser }>('/api/user')
            .then((res) => {
                if (active) setUser(res.user);
            })
            .catch(() => {
                if (active) setUser(null);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        await ensureCsrfCookie();
        const res = await api<{ user: AdminUser }>('/api/login', {
            method: 'POST',
            body: { email, password },
        });
        setUser(res.user);
    }, []);

    const logout = useCallback(async () => {
        await api('/api/logout', { method: 'POST' });
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthState {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
    return ctx;
}
