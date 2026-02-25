import { create } from 'zustand';
import api from '../api/client';

interface User {
    id: string;
    name: string;
    email: string;
    role: string;
}

interface AuthState {
    user: User | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    login: (identifier: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string) => Promise<void>;
    logout: () => void;
    hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    accessToken: null,
    isAuthenticated: false,
    isLoading: false,

    login: async (identifier, password) => {
        set({ isLoading: true });
        try {
            const { data } = await api.post('/auth/login', { identifier, password });
            const { user, accessToken, refreshToken } = data.data;

            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
            localStorage.setItem('user', JSON.stringify(user));

            set({ user, accessToken, isAuthenticated: true, isLoading: false });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    register: async (name, email, password) => {
        set({ isLoading: true });
        try {
            await api.post('/auth/register', { name, email, password });
            set({ isLoading: false });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    logout: () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        set({ user: null, accessToken: null, isAuthenticated: false });
    },

    hydrate: () => {
        const accessToken = localStorage.getItem('accessToken');
        const userStr = localStorage.getItem('user');

        if (accessToken && userStr) {
            try {
                const user = JSON.parse(userStr);
                set({ user, accessToken, isAuthenticated: true });
            } catch {
                localStorage.clear();
            }
        }
    },
}));
