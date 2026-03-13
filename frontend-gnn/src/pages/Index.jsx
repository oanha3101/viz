import { Link } from 'react-router-dom';
import {
    ArrowRight, Network, Activity, Database, Cpu, Layers, Zap, GitBranch,
    Upload, Settings, Play, BarChart3, Users, Shield, Clock, Globe,
    ChevronRight, Mail, Github, Linkedin, CheckCircle, Sun, Moon
} from 'lucide-react';
import AnimatedNodesBackground from '../components/ui/AnimatedNodesBackground';
import AnimatedNodesDark from '../components/ui/AnimatedNodesDark';
import useThemeStyles from '../hooks/useThemeStyles';
import useStore from '../store/useStore';
import { useEffect } from 'react';

const Index = () => {
    const { c, isDark } = useThemeStyles();
    const { toggleTheme } = useStore();

    // Sync theme class with DOM
    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDark);
    }, [isDark]);

    // Features data
    const features = [
        {
            icon: Network,
            title: 'Trực quan hóa thời gian thực',
            desc: 'Xem GNN của bạn học tập trong thời gian thực với các hoạt ảnh đồ thị và embedding nút tương tác.'
        },
        {
            icon: Layers,
            title: 'Đa kiến trúc',
            desc: 'Hỗ trợ GCN, GAT và GraphSAGE với các siêu tham số tùy chỉnh.'
        },
        {
            icon: Activity,
            title: 'Chỉ số huấn luyện trực tiếp',
            desc: 'Theo dõi loss, độ chính xác và các chỉ số khác khi mô hình huấn luyện qua từng epoch.'
        },
        {
            icon: Database,
            title: 'Tải dữ liệu dễ dàng',
            desc: 'Chỉ cần tải lên tệp CSV nút và cạnh của bạn để bắt đầu thử nghiệm.'
        },
        {
            icon: BarChart3,
            title: 'Phân tích toàn diện',
            desc: 'Ma trận nhầm lẫn, trực quan hóa embedding và dự đoán chi tiết từng nút.'
        },
        {
            icon: Shield,
            title: 'Sẵn sàng cho nghiên cứu',
            desc: 'Được xây dựng cho các nhà nghiên cứu và sinh viên tìm hiểu về Graph Neural Networks.'
        },
    ];

    // Models data
    const models = [
        {
            icon: Network,
            name: 'GCN',
            fullName: 'Graph Convolutional Network',
            desc: 'Tổng hợp các đặc trưng lân cận bằng cách sử dụng tích chập phổ. Hiệu quả cho các tác vụ phân loại nút bán giám sát.',
            color: '#dc2626'
        },
        {
            icon: Layers,
            name: 'GAT',
            fullName: 'Graph Attention Network',
            desc: 'Sử dụng cơ chế chú ý để đánh trọng số tầm quan trọng của lân cận. Tuyệt vời cho các đồ thị không đồng nhất.',
            color: '#2563eb'
        },
        {
            icon: Cpu,
            name: 'GraphSAGE',
            fullName: 'Sample & Aggregate',
            desc: 'Lấy mẫu và tổng hợp các đặc trưng từ các lân cận cục bộ. Có thể mở rộng cho các đồ thị lớn.',
            color: '#059669'
        },
    ];

    // Tasks data
    const tasks = [
        { num: '01', name: 'Node Classification', desc: 'Phân loại nút vào các danh mục' },
        { num: '02', name: 'Link Prediction', desc: 'Dự đoán cạnh mới giữa các nút' },
        { num: '03', name: 'Graph Classification', desc: 'Phân loại toàn bộ đồ thị' },
        { num: '04', name: 'Node Regression', desc: 'Dự đoán giá trị liên tục của nút' },
        { num: '05', name: 'Link Regression', desc: 'Dự đoán trọng số cạnh' },
        { num: '06', name: 'Community Detection', desc: 'Khám phá các cụm nút' },
    ];

    // Workflow steps
    const workflowSteps = [
        { icon: Upload, title: 'Tải dữ liệu', desc: 'Nhập CSV nút & cạnh' },
        { icon: Settings, title: 'Cấu hình', desc: 'Chọn mô hình & tham số' },
        { icon: Play, title: 'Huấn luyện', desc: 'Xem huấn luyện thời gian thực' },
        { icon: BarChart3, title: 'Phân tích', desc: 'Khám phá kết quả & chỉ số' },
    ];

    // Team members
    const team = [
        { name: 'Nguyễn Thanh Huyền', role: 'Lead Developer', initial: 'H' },
        { name: 'Hà Thị Kim Oanh', role: 'Co-Developer', initial: 'O' },
    ];

    return (
        <div className={`min-h-screen transition-colors duration-300 ${isDark ? 'bg-[#0A0A0F] text-zinc-300' : 'bg-gradient-to-b from-slate-50 to-white text-slate-800'} overflow-hidden relative`}>
            {/* Background - Dark uses AnimatedNodesDark, Light uses AnimatedNodesBackground */}
            {isDark && <AnimatedNodesDark />}

            {/* Header */}
            <header className={`sticky top-0 z-50 backdrop-blur-md border-b transition-colors ${isDark ? 'bg-[#0A0A0F]/80 border-violet-500/20' : 'bg-white/80 border-slate-200'}`}>
                <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 bg-gradient-to-br ${isDark ? 'from-violet-600 to-violet-700 shadow-violet-600/20' : 'from-red-600 to-red-700 shadow-red-600/20'} flex items-center justify-center rounded-lg shadow-lg`}>
                            <Network size={22} className="text-white" />
                        </div>
                        <span className={`text-xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            GNN<span className={isDark ? 'text-violet-500' : 'text-red-600'}>.</span>VIZ
                        </span>
                    </div>

                    <nav className="hidden md:flex items-center gap-8">
                        {['Giới thiệu', 'Tính năng', 'Mô hình', 'Quy trình'].map((item, index) => (
                            <a
                                key={item}
                                href={`#${['about', 'features', 'models', 'workflow'][index]}`}
                                className={`text-sm transition-colors ${isDark ? 'text-zinc-400 hover:text-violet-400' : 'text-slate-600 hover:text-red-600'}`}
                            >
                                {item}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={toggleTheme}
                            className={`p-2 rounded-lg transition-all ${isDark ? 'bg-[#1A1A24] text-violet-400 hover:bg-[#252532]' : 'bg-slate-100 text-amber-600 hover:bg-slate-200'}`}
                        >
                            {isDark ? <Moon size={20} /> : <Sun size={20} />}
                        </button>
                        <Link to="/login" className={`text-sm transition-colors px-4 py-2 ${isDark ? 'text-zinc-400 hover:text-white' : 'text-slate-600 hover:text-red-600'}`}>
                            Đăng nhập
                        </Link>
                        <Link to="/register" className={`inline-flex items-center gap-2 ${isDark ? 'bg-violet-600 hover:bg-violet-700 shadow-violet-600/20 hover:shadow-violet-600/30' : 'bg-red-600 hover:bg-red-700 shadow-red-600/20 hover:shadow-red-600/30'} text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-all shadow-lg`}>
                            Bắt đầu ngay <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="relative pt-20 pb-32 px-6 lg:px-8 overflow-hidden z-10">
                {/* Subtle background pattern for light mode only */}
                {!isDark && (
                    <div className="absolute inset-0 opacity-30">
                        <AnimatedNodesBackground />
                    </div>
                )}

                <div className="max-w-7xl mx-auto relative">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        {/* Left - Content */}
                        <div>
                            {/* Badge */}
                            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 border ${isDark ? 'bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 border-violet-500/40 text-violet-300 shadow-[0_0_15px_rgba(139,92,246,0.2)]' : 'bg-red-50 border-red-100 text-red-700'}`}>
                                <Zap size={14} className={isDark ? 'text-violet-400' : 'text-red-600'} />
                                <span className="text-xs font-medium uppercase tracking-wider">
                                    Đồ án PBL5 • Graph Neural Networks
                                </span>
                            </div>

                            {/* Main Heading */}
                            <h1 className={`text-5xl lg:text-6xl font-bold leading-tight mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                Trực quan hóa
                                <br />
                                <span className={`bg-gradient-to-r ${isDark ? 'from-violet-500 to-fuchsia-500' : 'from-red-600 to-red-500'} bg-clip-text text-transparent`}>
                                    Mạng Nơ-ron 
                                </span>
                                <br />
                                Đồ thị
                            </h1>

                            {/* Subtitle */}
                            <p className={`text-lg ${isDark ? 'text-zinc-400' : 'text-slate-600'} leading-relaxed mb-10 max-w-lg`}>
                                Nền tảng tương tác để huấn luyện, trực quan hóa và phân tích Graph Neural Networks.
                                Xem mô hình của bạn học tập trong thời gian thực với các hình ảnh trực quan tuyệt đẹp.
                            </p>

                            {/* CTAs */}
                            <Link to="/register" className={`inline-flex items-center gap-2 ${isDark ? 'bg-violet-600 hover:bg-violet-700 shadow-violet-600/20 hover:shadow-violet-600/30' : 'bg-red-600 hover:bg-red-700 shadow-red-600/20 hover:shadow-red-600/30'} text-white px-8 py-4 rounded-lg text-base font-medium transition-all shadow-xl`}>
                                Bắt đầu thử nghiệm <ArrowRight size={20} />
                            </Link>

                            {/* Quick Stats */}
                            <div className={`flex gap-8 mt-12 pt-8 border-t ${isDark ? 'border-zinc-800' : 'border-slate-200'}`}>
                                <div>
                                    <div className={`text-3xl font-bold ${isDark ? 'text-violet-500' : 'text-red-600'}`}>3</div>
                                    <div className={`text-sm ${isDark ? 'text-zinc-500' : 'text-slate-500'}`}>Model Types</div>
                                </div>
                                <div>
                                    <div className={`text-3xl font-bold ${isDark ? 'text-violet-500' : 'text-red-600'}`}>6</div>
                                    <div className={`text-sm ${isDark ? 'text-zinc-500' : 'text-slate-500'}`}>Task Types</div>
                                </div>
                                <div>
                                    <div className={`text-3xl font-bold ${isDark ? 'text-violet-500' : 'text-red-600'}`}>RT</div>
                                    <div className={`text-sm ${isDark ? 'text-zinc-500' : 'text-slate-500'}`}>Real-time</div>
                                </div>
                            </div>
                        </div>

                        {/* Right - Visual */}
                        <div className="relative hidden lg:block">
                            <div className={`relative rounded-2xl shadow-2xl border p-8 backdrop-blur-md ${isDark ? 'bg-[#0A0A0F]/80 border-violet-500/30 shadow-[0_0_30px_rgba(139,92,246,0.2)]' : 'bg-white border-slate-100 shadow-slate-200/50'}`}>
                                {/* Mock training dashboard preview */}
                                <div className="space-y-4">
                                    <div className={`flex items-center gap-3 pb-4 border-b ${isDark ? 'border-zinc-800' : 'border-slate-100'}`}>
                                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                        <span className={`ml-4 text-sm ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>GNN Training Studio</span>
                                    </div>

                                    {/* Graph visualization mockup */}
                                    <div className={`${isDark ? 'bg-[#0A0A0F]' : 'bg-slate-50'} rounded-lg p-6 h-48 flex items-center justify-center`}>
                                        <div className="relative">
                                            {[...Array(5)].map((_, i) => (
                                                <div
                                                    key={i}
                                                    className={`absolute w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${isDark ? 'bg-violet-500/20 border-2 border-violet-500 text-violet-400' : 'bg-red-500/20 border-2 border-red-500 text-red-600'}`}
                                                    style={{
                                                        left: `${Math.cos(i * 72 * Math.PI / 180) * 60}px`,
                                                        top: `${Math.sin(i * 72 * Math.PI / 180) * 60}px`,
                                                    }}
                                                >
                                                    {i + 1}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Metrics preview */}
                                    <div className="grid grid-cols-3 gap-3">
                                        <div className={`${isDark ? 'bg-[#1A1A24]' : 'bg-slate-50'} rounded-lg p-3`}>
                                            <div className={`text-xs ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>Epoch</div>
                                            <div className={`text-lg font-bold ${isDark ? 'text-zinc-200' : 'text-slate-800'}`}>150/200</div>
                                        </div>
                                        <div className={`${isDark ? 'bg-[#1A1A24]' : 'bg-slate-50'} rounded-lg p-3`}>
                                            <div className={`text-xs ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>Loss</div>
                                            <div className={`text-lg font-bold ${isDark ? 'text-red-400' : 'text-red-600'}`}>0.234</div>
                                        </div>
                                        <div className={`${isDark ? 'bg-[#1A1A24]' : 'bg-slate-50'} rounded-lg p-3`}>
                                            <div className={`text-xs ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>Độ chính xác</div>
                                            <div className={`text-lg font-bold ${isDark ? 'text-green-400' : 'text-green-600'}`}>84.7%</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Decorative elements */}
                            <div className={`absolute -z-10 -top-4 -right-4 w-full h-full rounded-2xl ${isDark ? 'bg-violet-500/5' : 'bg-gradient-to-br from-red-100 to-red-50'}`}></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* About Section */}
            <section id="about" className={`py-24 px-6 lg:px-8 relative z-10 ${isDark ? 'bg-[#0A0A0E]' : 'bg-slate-50'}`}>
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <div className={`inline-flex items-center gap-2 mb-4 ${isDark ? 'text-violet-400' : 'text-red-600'}`}>
                                <GitBranch size={16} />
                                <span className="text-sm font-medium uppercase tracking-wider">Về Dự án</span>
                            </div>
                            <h2 className={`text-4xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                Hiểu về Graph Neural Networks
                            </h2>
                            <p className={`${isDark ? 'text-zinc-400' : 'text-slate-600'} leading-relaxed mb-6`}>
                                Graph Neural Networks (GNN) là một lớp các mô hình học sâu được thiết kế đặc biệt cho dữ liệu cấu trúc đồ thị.
                                Không giống như mạng nơ-ron truyền thống làm việc với vector hoặc lưới, GNN có thể xử lý dữ liệu
                                nơi các thực thể (nút) được kết nối bởi các mối quan hệ (cạnh).
                            </p>
                            <p className={`${isDark ? 'text-zinc-400' : 'text-slate-600'} leading-relaxed mb-8`}>
                                Dự án này cung cấp nền tảng trực quan hóa tương tác giúp sinh viên và nhà nghiên cứu
                                hiểu cách GNN hoạt động bằng cách xem quá trình huấn luyện theo thời gian thực, khám phá
                                embedding nút và phân tích dự đoán của mô hình tại mỗi epoch.
                            </p>

                            <div className="space-y-3">
                                {['Trực quan hóa tương tác từng epoch', 'Hỗ trợ nhiều kiến trúc GNN', 'Phân tích toàn diện sau huấn luyện'].map((item, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <CheckCircle size={20} className={isDark ? 'text-green-400' : 'text-green-500'} />
                                        <span className={isDark ? 'text-zinc-300' : 'text-slate-700'}>{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className={`rounded-2xl shadow-xl p-8 border backdrop-blur-md ${isDark ? 'bg-[#0A0A0F]/80 border-violet-500/30 shadow-[0_0_30px_rgba(139,92,246,0.2)]' : 'bg-white border-slate-100'}`}>
                            <h3 className={`text-xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>Cách GNN Học tập</h3>
                            <div className="space-y-6">
                                <div className="flex gap-4">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-violet-500/20' : 'bg-red-100'}`}>
                                        <span className={`${isDark ? 'text-violet-400' : 'text-red-600'} font-bold`}>1</span>
                                    </div>
                                    <div>
                                        <h4 className={`font-semibold mb-1 ${isDark ? 'text-zinc-200' : 'text-slate-800'}`}>Truyền thông điệp</h4>
                                        <p className={`text-sm ${isDark ? 'text-zinc-500' : 'text-slate-500'}`}>Các nút trao đổi thông tin với các lân cận của chúng qua các cạnh</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-violet-500/20' : 'bg-red-100'}`}>
                                        <span className={`${isDark ? 'text-violet-400' : 'text-red-600'} font-bold`}>2</span>
                                    </div>
                                    <div>
                                        <h4 className={`font-semibold mb-1 ${isDark ? 'text-zinc-200' : 'text-slate-800'}`}>Tổng hợp</h4>
                                        <p className={`text-sm ${isDark ? 'text-zinc-500' : 'text-slate-500'}`}>Mỗi nút kết hợp thông điệp từ tất cả các lân cận của nó</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-violet-500/20' : 'bg-red-100'}`}>
                                        <span className={`${isDark ? 'text-violet-400' : 'text-red-600'} font-bold`}>3</span>
                                    </div>
                                    <div>
                                        <h4 className={`font-semibold mb-1 ${isDark ? 'text-zinc-200' : 'text-slate-800'}`}>Cập nhật</h4>
                                        <p className={`text-sm ${isDark ? 'text-zinc-500' : 'text-slate-500'}`}>Đặc trưng nút được cập nhật sử dụng các lớp mạng nơ-ron</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className={`py-24 px-6 lg:px-8 relative z-10 ${isDark ? 'bg-[#0A0A0F]' : ''}`}>
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <div className={`inline-flex items-center gap-2 mb-4 ${isDark ? 'text-violet-400' : 'text-red-600'}`}>
                            <Zap size={16} />
                            <span className="text-sm font-medium uppercase tracking-wider">Tính năng</span>
                        </div>
                        <h2 className={`text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            Công cụ mạnh mẽ cho nghiên cứu GNN
                        </h2>
                        <p className={`text-lg max-w-2xl mx-auto ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                            Mọi thứ bạn cần để huấn luyện, trực quan hóa và hiểu Graph Neural Networks trong một nền tảng.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, idx) => {
                            const Icon = feature.icon;
                            return (
                                <div
                                    key={idx}
                                    className={`group rounded-xl p-8 border transition-all duration-300 backdrop-blur-md ${isDark
                                        ? 'bg-[#0A0A0F]/70 border-violet-500/30 shadow-[0_0_20px_rgba(139,92,246,0.15)] hover:border-violet-500/60 hover:shadow-[0_0_30px_rgba(139,92,246,0.25)]'
                                        : 'bg-white border-slate-100 hover:border-red-200 hover:shadow-xl hover:shadow-red-100/50'}`}
                                >
                                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 transition-all duration-300 ${isDark ? 'bg-violet-500/10 group-hover:bg-violet-500/30 group-hover:shadow-[0_0_20px_rgba(139,92,246,0.5)]' : 'bg-red-50 group-hover:bg-red-100'}`}>
                                        <Icon size={28} className={`transition-all duration-300 ${isDark ? 'text-violet-400 group-hover:text-violet-300' : 'text-red-600'}`} />
                                    </div>
                                    <h3 className={`text-xl font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>{feature.title}</h3>
                                    <p className={`leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>{feature.desc}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Workflow Section */}
            <section id="workflow" className={`py-24 px-6 lg:px-8 text-white relative z-10 ${isDark ? 'bg-gradient-to-b from-[#0A0A0F] to-[#12121A]' : 'bg-gradient-to-br from-slate-900 to-slate-800'}`}>
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <div className={`inline-flex items-center gap-2 mb-4 ${isDark ? 'text-violet-400' : 'text-red-400'}`}>
                            <Activity size={16} />
                            <span className="text-sm font-medium uppercase tracking-wider">Quy trình</span>
                        </div>
                        <h2 className="text-4xl font-bold mb-4">
                            Quy trình 4 bước đơn giản
                        </h2>
                        <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                            Từ tải lên dữ liệu đến kết quả phân tích chỉ trong vài phút.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-4 gap-6">
                        {workflowSteps.map((step, idx) => {
                            const Icon = step.icon;
                            return (
                                <div key={idx} className="relative">
                                    {idx < 3 && (
                                        <div className="hidden md:block absolute top-12 left-full w-full">
                                            <div className={`h-0.5 w-full bg-gradient-to-r ${isDark ? 'from-violet-500' : 'from-red-500'} to-transparent`}></div>
                                        </div>
                                    )}
                                    <div className={`backdrop-blur rounded-xl p-8 border transition-all group ${isDark ? 'bg-[#1A1A24]/60 border-violet-500/30 hover:border-violet-500' : 'bg-slate-800/50 border-slate-700 hover:border-red-500/50'}`}>
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-all duration-300 ${isDark ? 'bg-violet-600 group-hover:shadow-[0_0_25px_rgba(139,92,246,0.6)]' : 'bg-red-600'}`}>
                                            <Icon size={24} className="text-white" />
                                        </div>
                                        <div className={`text-sm font-mono mb-2 ${isDark ? 'text-violet-400' : 'text-red-500'}`}>Bước {idx + 1}</div>
                                        <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                                        <p className="text-slate-400 text-sm">{step.desc}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Models Section */}
            <section id="models" className={`py-24 px-6 lg:px-8 relative z-10 ${isDark ? 'bg-[#0A0A0F]' : ''}`}>
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <div className={`inline-flex items-center gap-2 mb-4 ${isDark ? 'text-violet-400' : 'text-red-600'}`}>
                            <Cpu size={16} />
                            <span className="text-sm font-medium uppercase tracking-wider">Kiến trúc</span>
                        </div>
                        <h2 className={`text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            Ba mô hình nền tảng
                        </h2>
                        <p className={`text-lg max-w-2xl mx-auto ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                            Chọn từ các kiến trúc GNN phổ biến, mỗi loại có điểm mạnh riêng.
                        </p>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8">
                        {models.map((model, idx) => {
                            const Icon = model.icon;
                            // Dynamically adjust icon color for dark mode if needed, 
                            // but model.color is specific (Red, Blue, Green) so we keep it.
                            return (
                                <div
                                    key={idx}
                                    className={`rounded-2xl p-8 border hover:shadow-2xl transition-all duration-300 group backdrop-blur-md ${isDark
                                        ? 'bg-[#0A0A0F]/70 border-violet-500/30 shadow-[0_0_20px_rgba(139,92,246,0.15)] hover:border-violet-500/60 hover:shadow-[0_0_30px_rgba(139,92,246,0.25)]'
                                        : 'bg-white border-slate-100'}`}
                                >
                                    <div
                                        className={`w-16 h-16 rounded-xl flex items-center justify-center mb-6 transition-all duration-300 group-hover:scale-110 ${isDark ? 'group-hover:shadow-[0_0_25px_var(--glow-color)]' : ''}`}
                                        style={{
                                            backgroundColor: `${model.color}15`,
                                            '--glow-color': `${model.color}80`
                                        }}
                                    >
                                        <Icon size={32} style={{ color: model.color }} />
                                    </div>
                                    <div className="text-3xl font-bold mb-2" style={{ color: model.color }}>
                                        {model.name}
                                    </div>
                                    <div className={`font-medium mb-4 ${isDark ? 'text-zinc-300' : 'text-slate-600'}`}>{model.fullName}</div>
                                    <p className={`leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>{model.desc}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Tasks Section */}
            <section className={`py-24 px-6 lg:px-8 relative z-10 ${isDark ? 'bg-[#0A0A0E]' : 'bg-slate-50'}`}>
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <div className={`inline-flex items-center gap-2 mb-4 ${isDark ? 'text-violet-400' : 'text-red-600'}`}>
                            <Activity size={16} />
                            <span className="text-sm font-medium uppercase tracking-wider">Nhiệm vụ hỗ trợ</span>
                        </div>
                        <h2 className={`text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            Sáu nhiệm vụ học tập đồ thị
                        </h2>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        {tasks.map((task, idx) => (
                            <div
                                key={idx}
                                className={`rounded-xl p-6 border transition-all text-center group cursor-pointer backdrop-blur-md ${isDark
                                    ? 'bg-[#0A0A0F]/70 border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.15)] hover:border-violet-500/60 hover:shadow-[0_0_25px_rgba(139,92,246,0.25)] hover:-translate-y-1'
                                    : 'bg-white border-slate-100 hover:border-red-200 hover:shadow-lg'}`}
                            >
                                <div className={`text-3xl font-bold group-hover:scale-110 transition-transform mb-3 ${isDark ? 'text-violet-500' : 'text-red-600'}`}>
                                    {task.num}
                                </div>
                                <div className={`text-sm font-medium mb-1 ${isDark ? 'text-zinc-200' : 'text-slate-800'}`}>{task.name}</div>
                                <div className={`text-xs ${isDark ? 'text-zinc-500' : 'text-slate-500'}`}>{task.desc}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 px-6 lg:px-8 relative overflow-hidden z-10">
                {/* Subtle background - Light mode only */}
                {!isDark && (
                    <div className="absolute inset-0 opacity-40">
                        <AnimatedNodesBackground />
                    </div>
                )}

                <div className="max-w-4xl mx-auto relative z-10">
                    <div className={`rounded-3xl p-12 text-center text-white shadow-2xl ${isDark ? 'bg-gradient-to-br from-violet-600 to-violet-900 shadow-violet-600/20' : 'bg-gradient-to-br from-red-600 to-red-700 shadow-red-600/20'}`}>
                        <h2 className="text-4xl font-bold mb-4">
                            Sẵn sàng Khám phá GNN?
                        </h2>
                        <p className={`${isDark ? 'text-violet-200' : 'text-red-100'} mb-8 max-w-lg mx-auto text-lg`}>
                            Bắt đầu trực quan hóa quá trình huấn luyện GNN của bạn ngay hôm nay. Miễn phí cho nghiên cứu và giáo dục.
                        </p>
                        <div className="flex justify-center gap-4">
                            <Link to="/register" className={`inline-flex items-center gap-2 bg-white/95 backdrop-blur-sm px-8 py-4 rounded-lg text-base font-medium transition-all ${isDark ? 'text-violet-700 hover:bg-white' : 'text-red-600 hover:bg-white'}`}>
                                Tạo Tài khoản Miễn phí <ArrowRight size={20} />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className={`py-16 px-6 lg:px-8 relative z-10 ${isDark ? 'bg-[#05050A] text-zinc-400' : 'bg-slate-900 text-white'}`}>
                <div className="max-w-7xl mx-auto">
                    <div className="grid md:grid-cols-4 gap-12 mb-12">
                        {/* Brand */}
                        <div className="md:col-span-2">
                            <div className="flex items-center gap-3 mb-6">
                                <div className={`w-10 h-10 flex items-center justify-center rounded-lg ${isDark ? 'bg-gradient-to-br from-violet-600 to-violet-700' : 'bg-gradient-to-br from-red-600 to-red-700'}`}>
                                    <Network size={22} className="text-white" />
                                </div>
                                <span className="text-xl font-bold text-white">
                                    GNN<span className={isDark ? 'text-violet-500' : 'text-red-500'}>.</span>VIZ
                                </span>
                            </div>
                            <p className="leading-relaxed mb-6 max-w-md">
                                Một nền tảng trực quan hóa tương tác cho Graph Neural Networks,
                                được xây dựng như một phần của đồ án PBL5 cho mục đích nghiên cứu và giáo dục.
                            </p>
                            <div className="flex gap-4">
                                <a href="#" className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${isDark ? 'bg-zinc-900 hover:bg-violet-600 text-zinc-400 hover:text-white' : 'bg-slate-800 hover:bg-red-600'}`}>
                                    <Github size={20} />
                                </a>
                                <a href="#" className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${isDark ? 'bg-zinc-900 hover:bg-violet-600 text-zinc-400 hover:text-white' : 'bg-slate-800 hover:bg-red-600'}`}>
                                    <Linkedin size={20} />
                                </a>
                                <a href="#" className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${isDark ? 'bg-zinc-900 hover:bg-violet-600 text-zinc-400 hover:text-white' : 'bg-slate-800 hover:bg-red-600'}`}>
                                    <Mail size={20} />
                                </a>
                            </div>
                        </div>

                        {/* Quick Links */}
                        <div>
                            <h4 className="font-semibold mb-4 text-white">Liên kết Nhanh</h4>
                            <ul className="space-y-3">
                                <li><a href="#about" className={`transition-colors ${isDark ? 'hover:text-violet-400' : 'text-slate-400 hover:text-red-500'}`}>Giới thiệu</a></li>
                                <li><a href="#features" className={`transition-colors ${isDark ? 'hover:text-violet-400' : 'text-slate-400 hover:text-red-500'}`}>Tính năng</a></li>
                                <li><a href="#models" className={`transition-colors ${isDark ? 'hover:text-violet-400' : 'text-slate-400 hover:text-red-500'}`}>Mô hình</a></li>
                                <li><a href="#workflow" className={`transition-colors ${isDark ? 'hover:text-violet-400' : 'text-slate-400 hover:text-red-500'}`}>Quy trình</a></li>
                            </ul>
                        </div>

                        {/* Created By */}
                        <div>
                            <h4 className="font-semibold mb-4 text-white">Phát triển bởi</h4>
                            <div className="space-y-4">
                                {team.map((member, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${isDark ? 'bg-gradient-to-br from-violet-600 to-violet-700' : 'bg-gradient-to-br from-red-600 to-red-700'}`}>
                                            {member.initial}
                                        </div>
                                        <div>
                                            <div className="font-medium text-white">{member.name}</div>
                                            <div className="text-sm opacity-70">{member.role}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className={`border-t pt-8 flex flex-col md:flex-row justify-between items-center gap-4 ${isDark ? 'border-zinc-900' : 'border-slate-800'}`}>
                        <div className="text-sm opacity-70">
                            © 2026 GNN Visualizer. Đồ án PBL5 - Đại học Bách khoa Đà Nẵng
                        </div>
                        <div className="flex items-center gap-2 text-sm opacity-70">
                            <Network size={16} className={isDark ? 'text-violet-500' : 'text-red-500'} />
                            Xây dựng cho <span className={`${isDark ? 'text-violet-500' : 'text-red-500'} font-medium`}>nhà nghiên cứu</span> & <span className={`${isDark ? 'text-violet-500' : 'text-red-500'} font-medium`}>sinh viên</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Index;
