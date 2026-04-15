import { create } from 'zustand'

export const useStore = create((set) => ({
    // AI Tracking State
    trackingEnabled: false,
    toggleTracking: () => set((state) => ({ trackingEnabled: !state.trackingEnabled })),

    // Authentication State
    user: JSON.parse(localStorage.getItem('neo_user')) || null,
    token: localStorage.getItem('neo_token') || null,

    setAuth: (user, token) => {
        localStorage.setItem('neo_token', token);
        localStorage.setItem('neo_user', JSON.stringify(user));
        set({ user, token });
    },

    logout: () => {
        localStorage.removeItem('neo_token');
        localStorage.removeItem('neo_user');
        set({ user: null, token: null });
    }
}))
