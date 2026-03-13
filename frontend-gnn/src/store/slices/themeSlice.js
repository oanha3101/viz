// Theme Slice - Quản lý Dark/Light mode
const createThemeSlice = (set, get) => ({
    theme: (() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('gnn-theme');
            if (saved) return saved;
        }
        return 'light';
    })(),

    toggleTheme: () => {
        const newTheme = get().theme === 'light' ? 'dark' : 'light';
        localStorage.setItem('gnn-theme', newTheme);
        document.documentElement.classList.toggle('dark', newTheme === 'dark');
        set({ theme: newTheme });
    },

    setTheme: (theme) => {
        localStorage.setItem('gnn-theme', theme);
        document.documentElement.classList.toggle('dark', theme === 'dark');
        set({ theme });
    },
});

export default createThemeSlice;
