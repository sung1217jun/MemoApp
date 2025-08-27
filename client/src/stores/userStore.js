import { create } from 'zustand';

const useStore = create((set) => ({
    user: null,
    accessToken: null,
    login: (userData, token) => set({ user: userData, accessToken: token }),
    logout: () => set({ user: null, accessToken: null }),
}));

export default useStore;
