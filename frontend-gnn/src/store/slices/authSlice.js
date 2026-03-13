import * as authService from '../../services/authService';

// Auth Slice - Quản lý authentication state
const createAuthSlice = (set, get) => ({
    user: authService.getCurrentUser(),
    isAuthenticated: authService.isAuthenticated(),

    login: async (usernameOrEmail, password) => {
        const result = authService.login(usernameOrEmail, password);
        if (result.success) {
            set({ user: result.user, isAuthenticated: true });
        }
        return result;
    },

    logout: () => {
        authService.logout();
        set({
            user: null,
            isAuthenticated: false,
            currentProject: null,
        });
    },

    register: async (userData) => {
        const result = authService.register(userData);
        if (result.success) {
            set({ user: result.user, isAuthenticated: true });
        }
        return result;
    },

    updateProfile: (updates) => {
        const result = authService.updateProfile(updates);
        if (result.success) {
            set({ user: result.user });
        }
        return result;
    },
});

export default createAuthSlice;
