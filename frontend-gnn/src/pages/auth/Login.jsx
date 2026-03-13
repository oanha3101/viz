import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import AuthLayout from '../../components/layout/AuthLayout';
import useThemeStyles from '../../hooks/useThemeStyles';
import useStore from '../../store/useStore';

const Login = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { login, theme } = useStore();
    const isDark = theme === 'dark';

    const [usernameOrEmail, setUsernameOrEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const from = location.state?.from?.pathname || '/dashboard';

    const { c: themeC } = useThemeStyles();

    const c = {
        ...themeC,
        input: themeC.input,
        label: themeC.label,
        text: themeC.text,
        btn: themeC.btnPrimary,
        link: isDark ? 'text-violet-400 hover:text-violet-300' : 'text-red-600 hover:text-red-700',
        checkbox: isDark ? 'text-violet-600 focus:ring-violet-500 border-zinc-600' : 'text-red-600 focus:ring-red-500 border-slate-300',
        iconBtn: isDark ? 'text-zinc-500 hover:text-zinc-300' : 'text-slate-400 hover:text-slate-600',
        error: isDark ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-red-50 border-red-200 text-red-600',
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Simulate network delay for realism
        await new Promise(resolve => setTimeout(resolve, 500));

        const result = login(usernameOrEmail, password);

        setIsLoading(false);

        if (result.success) {
            navigate(from, { replace: true });
        } else {
            setError(result.error);
        }
    };

    return (
        <AuthLayout
            title="Chào mừng trở lại"
            subtitle="Nhập thông tin xác thực để truy cập hệ thống"
        >
            <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                    <div className={`p-4 border rounded-xl text-sm flex items-center gap-3 ${c.error}`}>
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {/* Demo Accounts Info */}
                <div className={`p-4 rounded-xl text-xs border ${isDark ? 'bg-violet-500/5 border-violet-500/20 text-violet-300' : 'bg-blue-50 border-blue-100 text-blue-700'}`}>
                    <div className="font-bold mb-2">Tài khoản demo:</div>
                    <div className="grid grid-cols-2 gap-2">
                        <div><code>admin</code> / <code>admin123</code></div>
                        <div className="text-right opacity-70">Quản trị viên</div>
                        <div><code>huyen.nguyen</code> / <code>huyen123</code></div>
                        <div className="text-right opacity-70">Người dùng</div>
                    </div>
                </div>

                {/* Username or Email */}
                <div>
                    <label className={`block text-sm font-medium mb-2 ${c.label}`}>
                        Tên đăng nhập hoặc Email
                    </label>
                    <input
                        type="text"
                        value={usernameOrEmail}
                        onChange={(e) => setUsernameOrEmail(e.target.value)}
                        className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all ${c.input}`}
                        placeholder="admin hoặc admin@gnnviz.vn"
                        disabled={isLoading}
                    />
                </div>

                {/* Password */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <label className={`text-sm font-medium ${c.label}`}>
                            Mật khẩu
                        </label>
                        <a href="#" className={`text-xs font-medium ${c.link}`}>
                            Quên mật khẩu?
                        </a>
                    </div>
                    <div className="relative">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={`w-full px-4 py-3 pr-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${c.input}`}
                            placeholder="••••••••"
                            disabled={isLoading}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors ${c.iconBtn}`}
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                </div>

                {/* Remember Me */}
                <div className="flex items-center">
                    <input
                        id="remember-me"
                        type="checkbox"
                        className={`h-4 w-4 rounded ${c.checkbox}`}
                    />
                    <label htmlFor="remember-me" className={`ml-2 block text-sm ${c.text}`}>
                        Ghi nhớ đăng nhập trong 30 ngày
                    </label>
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3 ${c.btn} text-white font-medium rounded-xl shadow-lg transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed`}
                >
                    {isLoading ? (
                        <>
                            <Loader2 size={18} className="animate-spin" />
                            Đang đăng nhập...
                        </>
                    ) : (
                        <>
                            Đăng nhập <ArrowRight size={18} />
                        </>
                    )}
                </button>

                {/* Register Link */}
                <div className={`text-center text-sm ${c.text}`}>
                    Chưa có tài khoản?{' '}
                    <Link to="/register" className={`font-medium ${c.link}`}>
                        Đăng ký ngay
                    </Link>
                </div>
            </form>
        </AuthLayout>
    );
};

export default Login;
