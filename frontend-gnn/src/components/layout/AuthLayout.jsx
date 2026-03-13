import { Network, ArrowLeft } from 'lucide-react';
import AnimatedNodesLight from '../ui/AnimatedNodesLight';
import AnimatedNodesDark from '../ui/AnimatedNodesDark';
import { Link } from 'react-router-dom';
import useThemeStyles from '../../hooks/useThemeStyles';
import { useEffect } from 'react';

const AuthLayout = ({ children, title, subtitle }) => {
    const { c, isDark } = useThemeStyles();

    // Sync theme class with DOM
    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDark);
    }, [isDark]);

    // Theme colors
    const gradientFrom = isDark ? 'from-violet-600' : 'from-red-600';
    const gradientVia = isDark ? 'via-violet-700' : 'via-red-700';
    const gradientTo = isDark ? 'to-violet-900' : 'to-red-800';
    const accentDot = c.primaryText; // violet-400 or red-600 (AuthLayout used rose-300/text-rose-300 for dot? No, it used text-violet-300 vs text-rose-300)
    // AuthLayout used text-violet-300. c.primaryText is text-violet-400. Close enough or stick to isDark for specific needs.

    return (
        <div className={`min-h-screen flex relative overflow-hidden transition-colors duration-300 ${isDark ? 'bg-[#0A0A0F]' : 'bg-slate-50'}`}>
            {/* Background - Animated Graph Nodes */}
            <div className="fixed inset-0 pointer-events-none">
                {!isDark && <AnimatedNodesLight />}
                {isDark && <AnimatedNodesDark />}
            </div>

            {/* Left Panel - Branding */}
            <div className={`hidden lg:flex lg:w-1/2 bg-gradient-to-br ${gradientFrom} ${gradientVia} ${gradientTo} relative overflow-hidden z-10`}>
                {/* Decorative Elements */}
                <div className="absolute inset-0">
                    <div className={`absolute top-20 left-20 w-64 h-64 ${isDark ? 'bg-violet-400/10' : 'bg-white/10'} rounded-full blur-3xl`} />
                    <div className={`absolute bottom-20 right-20 w-80 h-80 ${isDark ? 'bg-violet-950/50' : 'bg-red-900/50'} rounded-full blur-3xl`} />
                </div>

                {/* Animated Graph Visualization Background */}
                <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 400 600">
                    <circle cx="50" cy="100" r="6" fill="white" className="animate-pulse" />
                    <circle cx="150" cy="80" r="4" fill="white" />
                    <circle cx="100" cy="200" r="5" fill="white" className="animate-pulse" style={{ animationDelay: '0.5s' }} />
                    <circle cx="200" cy="150" r="7" fill="white" />
                    <circle cx="300" cy="120" r="4" fill="white" className="animate-pulse" style={{ animationDelay: '1s' }} />
                    <circle cx="350" cy="200" r="6" fill="white" />
                    <circle cx="80" cy="350" r="5" fill="white" />
                    <circle cx="180" cy="400" r="6" fill="white" className="animate-pulse" style={{ animationDelay: '0.3s' }} />
                    <circle cx="280" cy="350" r="4" fill="white" />
                    <circle cx="350" cy="450" r="7" fill="white" className="animate-pulse" style={{ animationDelay: '0.7s' }} />
                    <circle cx="120" cy="500" r="5" fill="white" />
                    <circle cx="250" cy="520" r="4" fill="white" />

                    <line x1="50" y1="100" x2="150" y2="80" stroke="white" strokeWidth="1" opacity="0.3" />
                    <line x1="150" y1="80" x2="200" y2="150" stroke="white" strokeWidth="1" opacity="0.3" />
                    <line x1="100" y1="200" x2="200" y2="150" stroke="white" strokeWidth="1" opacity="0.3" />
                    <line x1="200" y1="150" x2="300" y2="120" stroke="white" strokeWidth="1" opacity="0.3" />
                    <line x1="300" y1="120" x2="350" y2="200" stroke="white" strokeWidth="1" opacity="0.3" />
                    <line x1="80" y1="350" x2="180" y2="400" stroke="white" strokeWidth="1" opacity="0.3" />
                    <line x1="180" y1="400" x2="280" y2="350" stroke="white" strokeWidth="1" opacity="0.3" />
                    <line x1="280" y1="350" x2="350" y2="450" stroke="white" strokeWidth="1" opacity="0.3" />
                    <line x1="120" y1="500" x2="180" y2="400" stroke="white" strokeWidth="1" opacity="0.3" />
                    <line x1="250" y1="520" x2="350" y2="450" stroke="white" strokeWidth="1" opacity="0.3" />
                </svg>

                {/* Content */}
                <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
                    <div>
                        <div className="flex items-center gap-4 mb-12">
                            <div className="w-14 h-14 bg-white/20 backdrop-blur-sm flex items-center justify-center rounded-xl border border-white/30">
                                <Network size={32} className="text-white" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold tracking-tight">
                                    GNN<span className={accentDot}>.</span>VIZ
                                </div>
                                <div className={`text-xs ${isDark ? 'text-violet-200' : 'text-rose-200'} uppercase tracking-widest`}>Nền tảng huấn luyện</div>
                            </div>
                        </div>

                        <h1 className="text-5xl font-bold leading-tight mb-6">
                            Visualize Your<br />
                            <span className={isDark ? 'text-violet-200' : 'text-rose-200'}>
                                Graph Neural Networks
                            </span>
                        </h1>
                        <p className="text-lg text-white/80 max-w-md leading-relaxed mb-10">
                            Real-time visualization for GNN training.
                            Understand topology, message passing, and embeddings.
                        </p>

                        {/* Feature List */}
                        <div className="space-y-3 mb-10">
                            {['Interactive graph visualization', 'Real-time training metrics', 'GCN, GAT, GraphSAGE support', 'Export models & embeddings'].map((feature, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className={`w-7 h-7 rounded-full ${isDark ? 'bg-violet-300' : 'bg-rose-300'} flex items-center justify-center ${isDark ? 'text-violet-700' : 'text-red-700'} text-xs font-bold`}>✓</div>
                                    <span className="text-white/90">{feature}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Testimonial */}
                    <div className="mb-8 p-5 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
                        <p className="text-white/90 italic mb-3">
                            "GNN.VIZ transformed how we understand our graph models. The real-time embedding visualization is a game-changer."
                        </p>
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full ${isDark ? 'bg-violet-300' : 'bg-rose-300'} flex items-center justify-center text-sm font-bold ${isDark ? 'text-violet-700' : 'text-red-700'}`}>
                                NT
                            </div>
                            <div>
                                <div className="text-sm font-semibold text-white">Nguyen Thanh</div>
                                <div className={`text-xs ${isDark ? 'text-violet-200' : 'text-rose-200'}`}>AI Researcher, HUST</div>
                            </div>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-4 gap-3">
                        <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4 text-center border border-white/20">
                            <div className="text-2xl font-bold text-white">3</div>
                            <div className={`text-xs ${isDark ? 'text-violet-200' : 'text-rose-200'}`}>Models</div>
                        </div>
                        <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4 text-center border border-white/20">
                            <div className="text-2xl font-bold text-white">6</div>
                            <div className={`text-xs ${isDark ? 'text-violet-200' : 'text-rose-200'}`}>Tasks</div>
                        </div>
                        <div className={`${isDark ? 'bg-violet-300' : 'bg-rose-300'} rounded-xl p-4 text-center`}>
                            <div className={`text-2xl font-bold ${isDark ? 'text-violet-700' : 'text-red-700'}`}>RT</div>
                            <div className={`text-xs ${isDark ? 'text-violet-600' : 'text-red-600'}`}>Real-time</div>
                        </div>
                        <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4 text-center border border-white/20">
                            <div className="text-2xl font-bold text-white">∞</div>
                            <div className={`text-xs ${isDark ? 'text-violet-200' : 'text-rose-200'}`}>Epochs</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Panel - Form */}
            <div className="flex-1 flex items-center justify-center p-8 relative z-20">
                <div className="w-full max-w-md">
                    {/* Header with Back to Home and Mobile Logo */}
                    <div className="flex justify-between items-center mb-12">
                        <Link to="/" className={`flex items-center gap-2 text-sm font-medium transition-colors ${isDark ? 'text-zinc-400 hover:text-white' : 'text-slate-500 hover:text-red-600'}`}>
                            <ArrowLeft size={16} /> Back to Home
                        </Link>

                        <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDark ? 'bg-gradient-to-br from-violet-600 to-violet-700' : 'bg-gradient-to-br from-red-600 to-red-700'}`}>
                                <Network size={16} className="text-white" />
                            </div>
                            <span className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                GNN<span className={isDark ? 'text-violet-500' : 'text-red-600'}>.</span>VIZ
                            </span>
                        </div>
                    </div>

                    {/* Title */}
                    <div className="mb-8">
                        <h2 className={`text-3xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {title}
                        </h2>
                        {subtitle && (
                            <p className={isDark ? 'text-zinc-400' : 'text-slate-500'}>{subtitle}</p>
                        )}
                    </div>

                    {/* Form Content */}
                    <div className={`rounded-2xl border p-8 transition-colors backdrop-blur-xl ${isDark ? c.cardNeon : `${c.card} bg-white/80 shadow-2xl`}`}>
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthLayout;
