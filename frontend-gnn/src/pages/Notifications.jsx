import { Link, useNavigate } from 'react-router-dom';
import useThemeStyles from '../hooks/useThemeStyles';
import useStore from '../store/useStore';
import { Bell, CheckCircle, Info, AlertTriangle, XCircle, Filter, ChevronRight, Check } from 'lucide-react';

const Notifications = () => {
    const { c, isDark } = useThemeStyles();
    const navigate = useNavigate();
    const { getNotifications, markAllNotificationsRead } = useStore();
    
    const notifications = getNotifications();

    const getIcon = (type) => {
        switch (type) {
            case 'success': return <div className="p-2.5 bg-green-500/10 text-green-500 rounded-xl"><CheckCircle size={20} /></div>;
            case 'warning': return <div className="p-2.5 bg-amber-500/10 text-amber-500 rounded-xl"><AlertTriangle size={20} /></div>;
            case 'error': return <div className="p-2.5 bg-red-500/10 text-red-500 rounded-xl"><XCircle size={20} /></div>;
            default: return <div className="p-2.5 bg-blue-500/10 text-blue-500 rounded-xl"><Info size={20} /></div>;
        }
    };

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Vừa xong';
        if (diffMins < 60) return `${diffMins} phút trước`;
        if (diffHours < 24) return `${diffHours} giờ trước`;
        if (diffDays < 7) return `${diffDays} ngày trước`;
        return date.toLocaleDateString('vi-VN');
    };

    const handleMarkAllRead = () => {
        markAllNotificationsRead();
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex justify-between items-center px-2">
                <div>
                    <h1 className={`text-3xl font-bold ${c.title}`}>Thông báo</h1>
                    <p className={c.subtitle}>Theo dõi các hoạt động từ hệ thống và cộng đồng</p>
                </div>
                <div className="flex gap-2">
                    <button className={`p-2.5 ${c.bgHover} rounded-xl ${c.subtitle} transition-colors border ${c.border}`}>
                        <Filter size={20} />
                    </button>
                    <button 
                        onClick={handleMarkAllRead}
                        className={`px-4 py-2.5 ${c.bgHover} rounded-xl text-sm font-medium ${c.title} transition-colors border ${c.border} flex items-center gap-2`}
                    >
                        <Check size={16} /> Đọc tất cả
                    </button>
                </div>
            </div>

            <div className={`rounded-3xl border ${c.card} overflow-hidden shadow-2xl backdrop-blur-md`}>
                {notifications.length > 0 ? (
                    <>
                        <div className={`divide-y ${c.divider}`}>
                            {notifications.map((notif) => (
                                <Link 
                                    key={notif.id} 
                                    to={`/notifications/${notif.id}`}
                                    className={`block p-6 flex gap-5 transition-all duration-300 hover:bg-white/5 cursor-pointer group relative ${!notif.isRead && (isDark ? 'bg-violet-500/5' : 'bg-red-50/50')}`}
                                >
                                    {!notif.isRead && (
                                        <div className={`absolute left-0 top-0 bottom-0 w-1 ${isDark ? 'bg-violet-500' : 'bg-red-500'} shadow-lg`} />
                                    )}
                                    
                                    <div className="shrink-0">
                                        {getIcon(notif.type)}
                                    </div>
                                    
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start mb-1.5">
                                            <div className="space-y-0.5">
                                                <h3 className={`font-bold ${c.title} group-hover:${isDark ? 'text-violet-400' : 'text-red-600'} transition-colors ${!notif.isRead ? (isDark ? 'text-violet-400' : 'text-red-600') : ''}`}>
                                                    {notif.title}
                                                </h3>
                                                <div className="flex items-center gap-2">
                                                    <span className={`text-xs ${c.muted}`}>{formatDate(notif.createdAt)}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <p className={`text-sm ${c.subtitle} leading-relaxed line-clamp-2 opacity-80`}>{notif.message}</p>
                                    </div>
                                    
                                    <div className="flex items-center">
                                        <ChevronRight size={18} className={`${c.muted} opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300`} />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className={`p-12 text-center ${c.muted}`}>
                        <Bell size={48} className="mx-auto mb-4 opacity-50" />
                        <p className="text-lg font-medium mb-2">Không có thông báo</p>
                        <p className="text-sm">Các thông báo mới sẽ xuất hiện ở đây</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notifications;
