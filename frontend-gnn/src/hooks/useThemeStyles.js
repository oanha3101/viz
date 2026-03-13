import useStore from '../store/useStore';

/**
 * Shared hook for standardized Neon Gaming Theme colors and styles.
 * Centralizes duplicate logic from Studio, Dashboard, History, etc.
 */
const useThemeStyles = () => {
    const { theme } = useStore();
    const isDark = theme === 'dark';

    const c = {
        // Base Backgrounds
        bg: isDark ? 'bg-transparent' : 'bg-slate-50', // Expects AppLayout wrapper for dark mode
        bgSolid: isDark ? 'bg-[#12121A]' : 'bg-white', // For internal containers
        bgHover: isDark 
            ? 'hover:border-violet-400/60 hover:shadow-[0_0_30px_rgba(139,92,246,0.25)]' 
            : 'hover:bg-slate-50',

        // Cards & Panels (The Glassmorphism + Neon Glow look)
        card: isDark 
            ? 'bg-[#12121A]/80 border-violet-500/30 backdrop-blur-sm shadow-[0_0_20px_rgba(139,92,246,0.15)]' 
            : 'bg-white border-slate-200',
        cardHover: isDark 
            ? 'hover:border-violet-400/60 hover:shadow-[0_0_30px_rgba(139,92,246,0.25)]' 
            : 'hover:shadow-lg',
        
        // Neon card variant (more prominent)
        cardNeon: isDark 
            ? 'bg-gradient-to-br from-[#12121A] to-[#1A1A24] border-violet-500/40 shadow-[0_0_25px_rgba(139,92,246,0.2),inset_0_1px_0_rgba(139,92,246,0.1)]' 
            : 'bg-white border-slate-200',

        // Header with glass effect
        header: isDark 
            ? 'bg-[#0A0A0F]/80 border-violet-500/20 backdrop-blur-xl shadow-[0_4px_30px_rgba(139,92,246,0.1)]' 
            : 'bg-white border-slate-200',
        
        // Borders & Dividers
        border: isDark ? 'border-violet-500/30' : 'border-slate-200',
        borderLight: isDark ? 'border-violet-500/20' : 'border-slate-100',
        divider: isDark ? 'divide-violet-500/20 border-violet-500/20' : 'divide-slate-100 border-slate-100',

        // Panels & Containers
        panel: isDark 
            ? 'bg-[#12121A]/90 border-violet-500/30 backdrop-blur-md shadow-[0_0_30px_rgba(139,92,246,0.2)]' 
            : 'bg-white',
        
        // Sidebar special
        sidebar: isDark 
            ? 'bg-[#12121A]/80 border-violet-500/20 shadow-[4px_0_24px_rgba(0,0,0,0.4)]' 
            : 'bg-white/80 border-slate-200/50',

        // Typography
        title: isDark ? 'text-white' : 'text-slate-900',
        subtitle: isDark ? 'text-zinc-400' : 'text-slate-500',
        text: isDark ? 'text-zinc-300' : 'text-slate-800',
        muted: isDark ? 'text-zinc-500' : 'text-slate-400',
        label: isDark ? 'text-zinc-300' : 'text-slate-700',

        // Primary Accents (Violet/Neon vs Red)
        primary: isDark ? 'text-violet-400' : 'text-red-600',
        accent: isDark ? 'accent-violet-500' : 'accent-red-600',
        
        // Buttons & Interactions
        btnPrimary: isDark 
            ? 'bg-violet-600 hover:bg-violet-500 shadow-[0_0_20px_rgba(139,92,246,0.4)]' 
            : 'bg-red-600 hover:bg-red-700 shadow-red-600/20',
        primaryBg: isDark 
            ? 'bg-violet-600 hover:bg-violet-500 shadow-[0_0_20px_rgba(139,92,246,0.4)]' 
            : 'bg-red-600 hover:bg-red-700 shadow-red-600/20',
        primaryBgHover: isDark ? 'hover:bg-violet-500' : 'hover:bg-red-700',
        primaryLight: isDark ? 'bg-violet-500/20 text-violet-400' : 'bg-red-100 text-red-600',
        primaryText: isDark ? 'text-violet-400' : 'text-red-600',
        primaryShadow: isDark ? 'shadow-[0_0_20px_rgba(139,92,246,0.4)]' : 'shadow-red-600/20',
        
        // Gradients
        primaryGradient: isDark 
            ? 'from-violet-500 to-fuchsia-600 shadow-[0_0_25px_rgba(139,92,246,0.3)]' 
            : 'from-red-500 to-red-600 shadow-red-500/20',
        
        // Step indicators
        stepActive: isDark 
            ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-[0_0_20px_rgba(139,92,246,0.5)]' 
            : 'bg-red-600 shadow-red-600/20',
        stepInactive: isDark ? 'bg-[#1A1A24] text-zinc-500 border border-violet-500/10' : 'bg-slate-100 text-slate-400',

        // Form Elements
        input: isDark 
            ? 'bg-[#1A1A24]/50 border-violet-500/30 text-white placeholder-zinc-500 focus:border-violet-500 focus:ring-violet-500/20' 
            : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:border-red-500 focus:ring-red-500/20',
        inputBg: isDark ? 'bg-[#0A0A0F]/60 border-violet-500/30' : 'bg-slate-50',

        // Icons
        iconBg: isDark ? 'bg-violet-500/10' : 'bg-slate-100',
        iconActive: isDark ? 'text-violet-300' : 'text-red-500',
        icon: isDark ? 'text-violet-400' : 'text-slate-400',
        
        // Charts
        chartGrid: isDark ? '#2A2A3C' : '#e2e8f0', // Hex only for Recharts
        chartAxis: isDark ? '#71717A' : '#94a3b8',
        chartTooltipBg: isDark ? '#12121A' : 'white',
        chartTooltipBorder: isDark ? 'rgba(139,92,246,0.3)' : '#e2e8f0',
        chartTooltipColor: isDark ? '#fff' : '#000',

        // File Uploader specific
        dropZone: isDark 
            ? 'border-violet-500/30 bg-[#12121A]/80 backdrop-blur-sm hover:border-violet-500/50 hover:bg-violet-500/10 hover:shadow-[0_0_15px_rgba(139,92,246,0.15)] transition-all duration-300' 
            : 'border-slate-200 hover:border-red-300 hover:bg-red-50/50 transition-all duration-300',
        dropZoneDragging: isDark 
            ? 'border-violet-500 bg-violet-500/20 shadow-[0_0_20px_rgba(139,92,246,0.3)]' 
            : 'border-red-500 bg-red-50',
        dropZoneError: isDark ? 'border-red-500/50 bg-red-500/10' : 'border-red-400 bg-red-50',
    };

    return { c, isDark, theme };
};

export default useThemeStyles;
