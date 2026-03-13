import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, Check, Loader2, AlertCircle, Calendar, MapPin } from 'lucide-react';
import AuthLayout from '../../components/layout/AuthLayout';
import useThemeStyles from '../../hooks/useThemeStyles';
import useStore from '../../store/useStore';
import { CITIES } from '../../data/db';

const Register = () => {
    const navigate = useNavigate();
    const { register, theme } = useStore();
    const isDark = theme === 'dark';

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        firstName: '',
        lastName: '',
        gender: '',
        dateOfBirth: '',
        city: '',
        institution: '',
        bio: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [agreed, setAgreed] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [step, setStep] = useState(1); // Multi-step form

    const { c: themeC } = useThemeStyles();

    const c = {
        ...themeC,
        input: themeC.input,
        label: themeC.label,
        text: themeC.text,
        btn: themeC.btnPrimary,
        link: isDark ? 'text-violet-400 hover:text-violet-300' : 'text-red-600 hover:text-red-700',
        checkbox: isDark
            ? { active: 'bg-violet-600 border-violet-600', inactive: 'border-zinc-600 hover:border-violet-400' }
            : { active: 'bg-red-600 border-red-600', inactive: 'border-slate-300 hover:border-red-400' },
        iconBtn: isDark ? 'text-zinc-500 hover:text-zinc-300' : 'text-slate-400 hover:text-slate-600',
        error: isDark ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-red-50 border-red-200 text-red-600',
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const validateStep1 = () => {
        if (!formData.username || !formData.email || !formData.password || !formData.confirmPassword) {
            setError('Vui lòng điền đầy đủ thông tin bắt buộc');
            return false;
        }
        if (formData.username.length < 3) {
            setError('Tên đăng nhập phải có ít nhất 3 ký tự');
            return false;
        }
        if (!/^[a-zA-Z0-9._]+$/.test(formData.username)) {
            setError('Tên đăng nhập chỉ được chứa chữ cái, số, dấu chấm và gạch dưới');
            return false;
        }
        if (formData.password.length < 6) {
            setError('Mật khẩu phải có ít nhất 6 ký tự');
            return false;
        }
        if (formData.password !== formData.confirmPassword) {
            setError('Mật khẩu xác nhận không khớp');
            return false;
        }
        return true;
    };

    const handleNextStep = () => {
        setError('');
        if (validateStep1()) {
            setStep(2);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!agreed) {
            setError('Vui lòng đồng ý với các điều khoản');
            return;
        }

        setIsLoading(true);

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 800));

        const result = register(formData);

        setIsLoading(false);

        if (result.success) {
            navigate('/dashboard', { replace: true });
        } else {
            setError(result.error);
        }
    };

    return (
        <AuthLayout
            title={step === 1 ? "Tạo tài khoản" : "Thông tin cá nhân"}
            subtitle={step === 1 ? "Nhập thông tin đăng nhập" : "Hoàn thiện hồ sơ của bạn"}
        >
            <form onSubmit={handleSubmit} className="space-y-5">
                {/* Progress Indicator */}
                <div className="flex items-center justify-center gap-3 mb-6">
                    {[1, 2].map((s) => (
                        <div key={s} className="flex items-center gap-3">
                            <div className={`
                                w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
                                ${step >= s
                                    ? `${isDark ? 'bg-violet-600' : 'bg-red-600'} text-white`
                                    : `${isDark ? 'bg-zinc-800 text-zinc-500' : 'bg-slate-200 text-slate-400'}`}
                            `}>
                                {step > s ? <Check size={16} /> : s}
                            </div>
                            {s < 2 && (
                                <div className={`w-12 h-1 rounded-full ${step > s ? (isDark ? 'bg-violet-600' : 'bg-red-600') : (isDark ? 'bg-zinc-800' : 'bg-slate-200')}`} />
                            )}
                        </div>
                    ))}
                </div>

                {error && (
                    <div className={`p-4 border rounded-xl text-sm flex items-center gap-3 ${c.error}`}>
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {step === 1 && (
                    <>
                        {/* Username */}
                        <div>
                            <label className={`block text-sm font-medium mb-2 ${c.label}`}>
                                Tên đăng nhập <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all ${c.input}`}
                                placeholder="username123"
                            />
                            <p className={`mt-1 text-xs ${c.muted}`}>Chỉ chữ cái, số, dấu chấm và gạch dưới</p>
                        </div>

                        {/* Email */}
                        <div>
                            <label className={`block text-sm font-medium mb-2 ${c.label}`}>
                                Địa chỉ Email <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all ${c.input}`}
                                placeholder="email@example.com"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label className={`block text-sm font-medium mb-2 ${c.label}`}>
                                Mật khẩu <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-3 pr-12 border rounded-xl focus:outline-none focus:ring-2 transition-all ${c.input}`}
                                    placeholder="Tối thiểu 6 ký tự"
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

                        {/* Confirm Password */}
                        <div>
                            <label className={`block text-sm font-medium mb-2 ${c.label}`}>
                                Xác nhận mật khẩu <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all ${c.input}`}
                                placeholder="••••••••"
                            />
                        </div>

                        {/* Next Step Button */}
                        <button
                            type="button"
                            onClick={handleNextStep}
                            className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3 ${c.btn} text-white font-medium rounded-xl shadow-lg transition-all`}
                        >
                            Tiếp tục <ArrowRight size={18} />
                        </button>
                    </>
                )}

                {step === 2 && (
                    <>
                        {/* Full Name Row */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${c.label}`}>
                                    Họ
                                </label>
                                <input
                                    type="text"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all ${c.input}`}
                                    placeholder="Nguyễn"
                                />
                            </div>
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${c.label}`}>
                                    Tên
                                </label>
                                <input
                                    type="text"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all ${c.input}`}
                                    placeholder="Văn A"
                                />
                            </div>
                        </div>

                        {/* Date of Birth & Gender Row */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${c.label}`}>
                                    Ngày sinh
                                </label>
                                <div className="relative">
                                    <Calendar size={18} className={`absolute left-4 top-1/2 -translate-y-1/2 ${c.muted}`} />
                                    <input
                                        type="date"
                                        name="dateOfBirth"
                                        value={formData.dateOfBirth}
                                        onChange={handleChange}
                                        className={`w-full pl-12 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all ${c.input}`}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${c.label}`}>
                                    Giới tính
                                </label>
                                <select
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all appearance-none ${c.input}`}
                                >
                                    <option value="">-- Chọn giới tính --</option>
                                    <option value="male">Nam</option>
                                    <option value="female">Nữ</option>
                                    <option value="other">Khác</option>
                                </select>
                            </div>
                        </div>



                        {/* City */}
                        <div>
                            <label className={`block text-sm font-medium mb-2 ${c.label}`}>
                                Thành phố
                            </label>
                            <div className="relative">
                                <MapPin size={18} className={`absolute left-4 top-1/2 -translate-y-1/2 ${c.muted}`} />
                                <select
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    className={`w-full pl-12 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all appearance-none ${c.input}`}
                                >
                                    <option value="">-- Chọn thành phố --</option>
                                    {CITIES.map(city => (
                                        <option key={city} value={city}>{city}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Institution */}
                        <div>
                            <label className={`block text-sm font-medium mb-2 ${c.label}`}>
                                Tổ chức / Trường học
                            </label>
                            <input
                                type="text"
                                name="institution"
                                value={formData.institution}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all ${c.input}`}
                                placeholder="Đại học Bách khoa..."
                            />
                        </div>

                        {/* Terms Checkbox */}
                        <div className="flex items-start gap-3">
                            <button
                                type="button"
                                onClick={() => setAgreed(!agreed)}
                                className={`
                                    w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all
                                    ${agreed ? c.checkbox.active : c.checkbox.inactive}
                                `}
                            >
                                {agreed && <Check size={14} className="text-white" />}
                            </button>
                            <span className={`text-sm ${c.text}`}>
                                Tôi đồng ý với <a href="#" className={c.link}>Điều khoản dịch vụ</a> và <a href="#" className={c.link}>Chính sách quyền riêng tư</a>
                            </span>
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className={`flex-1 px-6 py-3 border rounded-xl font-medium transition-all ${isDark ? 'border-zinc-700 text-zinc-300 hover:bg-zinc-800' : 'border-slate-300 text-slate-600 hover:bg-slate-50'}`}
                            >
                                Quay lại
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className={`flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 ${c.btn} text-white font-medium rounded-xl shadow-lg transition-all disabled:opacity-70`}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Đang tạo...
                                    </>
                                ) : (
                                    <>
                                        Tạo tài khoản <Check size={18} />
                                    </>
                                )}
                            </button>
                        </div>
                    </>
                )}

                {/* Login Link */}
                <div className={`text-center text-sm ${c.text}`}>
                    Đã có tài khoản?{' '}
                    <Link to="/login" className={`font-medium ${c.link}`}>
                        Đăng nhập
                    </Link>
                </div>
            </form>
        </AuthLayout>
    );
};

export default Register;
