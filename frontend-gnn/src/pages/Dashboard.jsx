import { Link } from 'react-router-dom';
import { Plus, FolderKanban, FlaskConical, Clock, ArrowRight, Play, Network, TrendingUp, Star, Target } from 'lucide-react';
import useThemeStyles from '../hooks/useThemeStyles';
import useStore from '../store/useStore';
import * as db from '../data/db';
import CountUp from '../components/ui/CountUp';
import CyberpunkGrid from '../components/ui/CyberpunkGrid';
import ProjectCard from '../components/ui/ProjectCard';

const Dashboard = () => {
  const { c, isDark } = useThemeStyles();
  const { user, getProjects, getExperiments } = useStore();

  // Get user's projects (respects permissions) 
  const allProjects = getProjects();
  const userProjects = user ? allProjects.filter(p => p.userId === user.id) : [];
  const recentProjects = userProjects.slice(0, 3);

  // Get experiments
  const experiments = getExperiments();

  // Calculate stats
  const totalProjects = userProjects.length;
  const totalExperiments = experiments.length;
  const bestAccuracy = experiments.length > 0
    ? Math.max(...experiments.filter(e => e.accuracy).map(e => e.accuracy))
    : 0;
  const completedProjects = userProjects.filter(p => p.status === db.PROJECT_STATUS.COMPLETED).length;

  return (
    <div className="space-y-8 relative">
      {/* Cyberpunk Grid Background */}
      <CyberpunkGrid />
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className={`text-3xl font-bold ${c.title} mb-2`}>
            Xin chào, {user?.displayName || user?.username || 'Khách'}!
          </h1>
          <p className={c.subtitle}>
            {user?.role === 'admin'
              ? 'Bạn đang đăng nhập với quyền Quản trị viên'
              : 'Tổng quan về các thử nghiệm và dự án của bạn'}
          </p>
        </div>

        <Link
          to="/studio"
          className={`inline-flex items-center gap-2 px-5 py-2.5 ${c.primaryBg} text-white font-medium rounded-xl shadow-lg transition-all`}
        >
          <Plus size={18} /> Dự án mới
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className={`rounded-2xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover} ${isDark ? 'card-glow' : ''}`}>
          <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 ${c.primaryLight} rounded-xl flex items-center justify-center`}>
              <FolderKanban size={24} />
            </div>
            <span className="text-xs font-medium text-green-500 bg-green-500/10 px-2 py-1 rounded-full">
              {completedProjects} hoàn thành
            </span>
          </div>
          <div className={`metric-value text-3xl font-bold ${c.title} mb-1`}>
            <CountUp end={totalProjects} duration={1500} />
          </div>
          <div className={`text-sm ${c.subtitle}`}>Dự án của bạn</div>
        </div>

        <div className={`rounded-2xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover}`}>
          <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 ${isDark ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-100 text-amber-600'} rounded-xl flex items-center justify-center`}>
              <Clock size={24} />
            </div>
          </div>
          <div className={`metric-value text-3xl font-bold ${c.title} mb-1`}>
            <CountUp end={userProjects.filter(p => p.status === db.PROJECT_STATUS.TRAINING).length} duration={1500} />
          </div>
          <div className={`text-sm ${c.subtitle}`}>Đang huấn luyện</div>
        </div>

        <div className={`bg-gradient-to-br ${c.primaryGradient} rounded-2xl p-6 text-white shadow-lg`}>
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
              <TrendingUp size={24} className="text-white" />
            </div>
          </div>
          <div className="metric-value text-3xl font-bold mb-1">
            {bestAccuracy > 0 ? (
              <>
                <CountUp end={bestAccuracy} duration={2000} decimals={1} />%
              </>
            ) : '—'}
          </div>
          <div className="text-sm text-white/80">Độ chính xác tốt nhất</div>
        </div>

        <div className={`rounded-2xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover}`}>
          <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 ${isDark ? 'bg-purple-500/10 text-purple-400' : 'bg-purple-100 text-purple-600'} rounded-xl flex items-center justify-center`}>
              <Star size={24} />
            </div>
          </div>
          <div className={`metric-value text-3xl font-bold ${c.title} mb-1`}>
            <CountUp end={user?.stats?.stars || 0} duration={1500} />
          </div>
          <div className={`text-sm ${c.subtitle}`}>Tổng số Stars</div>
        </div>
      </div>

      {/* Recent Projects */}
      <div className={`rounded-2xl border transition-all duration-300 ${c.card} overflow-hidden`}>
        <div className={`flex justify-between items-center p-6 border-b ${c.divider}`}>
          <h2 className={`text-lg font-semibold ${c.text}`}>
            Dự án gần đây
          </h2>
          <Link to="/history" className={`text-sm ${c.primaryText} hover:opacity-80 font-medium flex items-center gap-2`}>
            Xem tất cả <ArrowRight size={14} />
          </Link>
        </div>

        {recentProjects.length > 0 ? (
          <div className="p-4 space-y-3">
            {recentProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={{
                  ...project,
                  taskName: db.TASKS.find(t => t.id === project.taskId)?.name || project.taskId
                }}
                variant="list"
                linkTo={`/experiment/${project.id}`}
              />
            ))}
          </div>
        ) : (
          <div className={`p-12 text-center ${c.muted}`}>
            <FolderKanban size={48} className="mx-auto mb-4 opacity-50" />
            <p className="mb-4">Bạn chưa có dự án nào</p>
            <Link
              to="/studio"
              className={`inline-flex items-center gap-2 px-5 py-2.5 ${c.primaryBg} text-white font-medium rounded-xl shadow-lg transition-all`}
            >
              <Plus size={18} /> Tạo dự án đầu tiên
            </Link>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/studio"
          className={`rounded-2xl border p-6 ${c.card} ${isDark ? 'hover:border-violet-500/50' : 'hover:border-red-200'} hover:shadow-lg transition-all group`}
        >
          <div className={`w-12 h-12 ${c.primaryLight} rounded-xl flex items-center justify-center mb-4 ${isDark ? 'group-hover:bg-violet-600' : 'group-hover:bg-red-600'} transition-colors`}>
            <Play size={24} className="group-hover:text-white transition-colors" />
          </div>
          <h3 className={`font-semibold ${c.title} mb-2`}>Huấn luyện mô hình</h3>
          <p className={`text-sm ${c.subtitle}`}>Bắt đầu huấn luyện GNN mới với dữ liệu của bạn</p>
        </Link>

        <Link
          to="/community"
          className={`rounded-2xl border p-6 ${c.card} ${isDark ? 'hover:border-violet-500/50' : 'hover:border-red-200'} hover:shadow-lg transition-all group`}
        >
          <div className={`w-12 h-12 ${isDark ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-100 text-blue-600'} rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors`}>
            <Network size={24} />
          </div>
          <h3 className={`font-semibold ${c.title} mb-2`}>Khám phá cộng đồng</h3>
          <p className={`text-sm ${c.subtitle}`}>Tìm kiếm mô hình từ cộng đồng nghiên cứu</p>
        </Link>

        <Link
          to="/history"
          className={`rounded-2xl border p-6 ${c.card} ${isDark ? 'hover:border-violet-500/50' : 'hover:border-red-200'} hover:shadow-lg transition-all group`}
        >
          <div className={`w-12 h-12 ${isDark ? 'bg-green-500/10 text-green-400' : 'bg-green-100 text-green-600'} rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-600 group-hover:text-white transition-colors`}>
            <FolderKanban size={24} />
          </div>
          <h3 className={`font-semibold ${c.title} mb-2`}>Dự án của bạn</h3>
          <p className={`text-sm ${c.subtitle}`}>Quản lý các dự án huấn luyện</p>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
