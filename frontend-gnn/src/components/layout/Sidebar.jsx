import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Play,
  Globe,
  Network,
  FolderKanban,
  Sun,
  Moon,
  User,
  LogOut,
  Bell,
  Clock,
  Shield
} from 'lucide-react';
import useStore from '../../store/useStore';
import useThemeStyles from '../../hooks/useThemeStyles';
import { useEffect, useState } from 'react';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, toggleTheme, getUnreadNotifications } = useStore();
  const { c, isDark } = useThemeStyles();
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = getUnreadNotifications();
  const unreadCount = notifications.length;

  // Sync theme class with DOM on mount/change
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const navigation = [
    { name: 'Tổng quan', href: '/dashboard', icon: LayoutDashboard, description: 'Tổng quan hệ thống' },
    { name: 'Studio', href: '/studio', icon: Play, description: 'Huấn luyện & Trực quan hóa' },
    { name: 'Cộng đồng', href: '/community', icon: Globe, description: 'Khám phá mô hình' },
    { name: 'Dự án', href: '/history', icon: FolderKanban, description: 'Quản lý dự án của tôi' },
    { name: 'Hồ sơ', href: '/profile', icon: User, description: 'Hồ sơ của bạn' },
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Theme-aware colors
  const colors = {
    sidebar: c.sidebar,
    logoBg: c.primaryGradient,
    logoText: c.title,
    logoDot: c.primaryText,
    menuLabel: c.muted,
    navActive: `${c.primaryBg} shadow-lg`,
    navInactive: isDark ? 'text-zinc-400 hover:bg-white/5 hover:text-white' : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900',
    navIcon: isDark ? 'text-zinc-500' : 'text-slate-400',
    border: c.border,
    btnBg: c.primaryGradient,
    userBg: isDark ? 'bg-[#1A1A24]' : 'bg-slate-50',
    userText: c.text,
    userMuted: c.muted,
    settingsHover: isDark ? 'hover:text-violet-400 hover:bg-violet-500/10' : 'hover:text-red-600 hover:bg-red-50',
  };

  return (
    <aside className={`fixed left-0 top-0 h-screen w-64 backdrop-blur-md border-r flex flex-col z-50 transition-all duration-300 overflow-y-auto overflow-x-hidden custom-scrollbar ${colors.sidebar}`}>
      {/* Logo */}
      <div className={`p-5 border-b ${colors.border}`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 bg-gradient-to-br ${colors.logoBg} flex items-center justify-center rounded-xl shadow-lg`}>
            <Network size={22} className="text-white" />
          </div>
          <div>
            <div className={`font-bold text-lg ${colors.logoText} tracking-tight`}>
              GNN<span className={colors.logoDot}>.</span>VIZ
            </div>
            <div className={`text-xs ${colors.menuLabel}`}>Nền tảng huấn luyện</div>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className={`px-4 py-2.5 flex items-center gap-2 border-b ${colors.border}`}>
        <div className="relative flex-1">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all duration-200 relative text-sm font-medium
              ${showNotifications
                ? (isDark ? 'bg-violet-500/10 text-violet-400 shadow-lg' : 'bg-red-50 text-red-600 shadow-lg')
                : colors.navInactive}`}
          >
            <div className="relative">
              <Bell size={18} className={showNotifications ? (isDark ? 'text-violet-400' : 'text-red-500') : colors.navIcon} />
              {unreadCount > 0 && (
                <span className={`absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-white shadow-lg
                  ${isDark ? 'bg-orange-600 shadow-orange-900/40' : 'bg-orange-500 shadow-orange-200'}`}>
                  {unreadCount}
                </span>
              )}
            </div>
            <span>Thông báo</span>
          </button>

          {/* Fly-out Notification List */}
          {showNotifications && (
            <>
              <div className="fixed inset-0 z-[-1]" onClick={() => setShowNotifications(false)} />

              <div
                className={`absolute left-[calc(100%+1.5rem)] top-[-1rem] w-80 rounded-2xl border shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden z-[100] animate-in fade-in slide-in-from-left-4 duration-200
                ${isDark ? 'bg-[#1A1A24] border-violet-500/30' : 'bg-white border-slate-200'}`}
              >
                <div className={`p-4 border-b ${colors.border} flex justify-between items-center bg-gradient-to-r ${isDark ? 'from-violet-500/10' : 'from-red-50'}`}>
                  <span className={`font-bold text-sm ${c.title}`}>Trung tâm thông báo</span>
                  <Link to="/notifications" onClick={() => setShowNotifications(false)} className={`text-xs ${isDark ? 'text-violet-400' : 'text-red-600'} hover:underline font-bold uppercase tracking-wider`}>
                    Xem tất cả
                  </Link>
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.slice(0, 5).map(n => (
                      <Link
                        key={n.id}
                        to={`/notifications/${n.id}`}
                        onClick={() => setShowNotifications(false)}
                        className={`block p-4 border-b ${colors.border} hover:bg-white/5 transition-colors cursor-pointer group`}
                      >
                        <div className={`text-sm ${c.text} leading-snug mb-1 group-hover:${isDark ? 'text-violet-400' : 'text-red-600'} transition-colors`}>
                          {n.message}
                        </div>
                        <div className={`text-xs ${c.muted} flex items-center gap-1`}>
                          <Clock size={10} /> {new Date(n.createdAt).toLocaleDateString('vi-VN')}
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className={`p-8 text-center ${c.muted}`}>
                      <Bell size={32} className="mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Không có thông báo mới</p>
                    </div>
                  )}
                </div>
                {notifications.length > 0 && (
                  <Link
                    to="/notifications"
                    onClick={() => setShowNotifications(false)}
                    className={`block w-full py-3 text-center text-xs font-bold uppercase tracking-widest ${isDark ? 'bg-violet-500/20 text-violet-400' : 'bg-slate-100 text-slate-600'} hover:opacity-80 transition-opacity`}
                  >
                    Xem tất cả thông báo
                  </Link>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-1">
        <div className={`text-xs font-medium uppercase tracking-wider px-4 mb-3 ${colors.menuLabel}`}>
          Danh mục
        </div>
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.name}
              to={item.href}
              className={`
                flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-xl
                transition-all duration-200
                ${active
                  ? `${colors.navActive} text-white shadow-lg`
                  : colors.navInactive
                }
              `}
            >
              <Icon size={18} className={active ? 'text-white' : colors.navIcon} />
              <div>
                <div>{item.name}</div>
                <div className={`text-xs ${active ? 'text-white/70' : colors.menuLabel}`}>{item.description}</div>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Theme Toggle */}
      <div className={`px-4 py-3 border-t ${colors.border}`}>
        <button
          onClick={toggleTheme}
          className={`flex items-center justify-between w-full px-4 py-2.5 rounded-xl transition-all duration-200
            ${isDark ? 'bg-[#1A1A24] hover:bg-[#252532] text-zinc-300' : 'bg-slate-50 hover:bg-slate-100 text-slate-600'}`}
        >
          <span className="text-sm font-medium">
            {isDark ? 'Chế độ tối' : 'Chế độ sáng'}
          </span>
          <div className={`p-2 rounded-lg transition-colors
            ${isDark ? 'bg-violet-500/20 text-violet-400' : 'bg-amber-100 text-amber-600'}`}>
            {isDark ? <Moon size={16} /> : <Sun size={16} />}
          </div>
        </button>
      </div>

      {/* Quick Actions */}
      <div className={`p-4 border-t ${colors.border}`}>
        <Link
          to="/studio"
          className={`flex items-center justify-center gap-2 w-full py-3 bg-gradient-to-r ${colors.btnBg} text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all`}
        >
          <Play size={18} fill="currentColor" />
          Bắt đầu huấn luyện
        </Link>
      </div>

      {/* User Section */}
      <div className={`p-4 border-t ${colors.border}`}>
        <div className={`flex items-center justify-between ${colors.userBg} rounded-xl p-3`}>
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 bg-gradient-to-br ${colors.logoBg} rounded-lg flex items-center justify-center text-white text-sm font-bold`}>
              {user?.displayName?.charAt(0) || user?.username?.charAt(0) || 'U'}
            </div>
            <div>
              <div className={`text-sm font-medium ${colors.userText} truncate max-w-[100px] flex items-center gap-1`}>
                {user?.displayName || user?.username || 'Khách'}
                {user?.role === 'admin' && (
                  <Shield size={12} className={isDark ? 'text-violet-400' : 'text-red-500'} />
                )}
              </div>
              <div className={`text-xs ${colors.userMuted}`}>
                {user?.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className={`p-2 ${colors.userMuted} hover:text-red-500 transition-colors rounded-lg hover:bg-red-500/10`}
            title="Đăng xuất"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
