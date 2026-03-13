import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import useThemeStyles from '../hooks/useThemeStyles';
import useStore from '../store/useStore';
import { ArrowLeft, CheckCircle, Info, AlertTriangle, XCircle, Trash2, ExternalLink } from 'lucide-react';

const NotificationDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { c, isDark } = useThemeStyles();
    const { getNotifications, markNotificationRead } = useStore();

    const notifications = getNotifications();
    const notification = notifications.find(n => n.id === id) || notifications[0];

    // Mark as read when viewing
    React.useEffect(() => {
        if (notification && !notification.isRead) {
            markNotificationRead(notification.id);
        }
    }, [notification?.id]);

    if (!notification) {
        return (
            <div className="max-w-3xl mx-auto text-center py-12">
                <p className={c.muted}>Không tìm thấy thông báo</p>
                <Link to="/notifications" className={`${c.primaryText} hover:underline`}>
                    Quay lại danh sách
                </Link>
            </div>
        );
    }

    const getIcon = (type) => {
        switch (type) {
            case 'success': return <div className="p-4 bg-green-500/10 text-green-500 rounded-2xl"><CheckCircle size={32} /></div>;
            case 'warning': return <div className="p-4 bg-amber-500/10 text-amber-500 rounded-2xl"><AlertTriangle size={32} /></div>;
            case 'error': return <div className="p-4 bg-red-500/10 text-red-500 rounded-2xl"><XCircle size={32} /></div>;
            default: return <div className="p-4 bg-blue-500/10 text-blue-500 rounded-2xl"><Info size={32} /></div>;
        }
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleString('vi-VN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6 pt-4">
            <button
                onClick={() => navigate('/notifications')}
                className={`flex items-center gap-2 ${c.subtitle} hover:${c.title} transition-colors group px-2 font-medium`}
            >
                <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                Quay lại danh sách
            </button>

            <div className={`rounded-[2rem] border ${c.card} overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)]`}>
                {/* Header Section */}
                <div className={`p-10 border-b ${c.border} bg-gradient-to-b ${isDark ? 'from-violet-500/5 to-transparent' : 'from-slate-50 to-transparent'}`}>
                    <div className="flex flex-col items-center text-center">
                        {getIcon(notification.type)}
                        <div className="mt-6 space-y-2">
                            <h1 className={`text-2xl font-bold ${c.title}`}>{notification.title}</h1>
                            <div className="flex items-center justify-center gap-3">
                                <span className={`text-xs ${c.muted}`}>{formatDate(notification.createdAt)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content Section */}
                <div className="p-10 space-y-8">
                    <div className="space-y-4">
                        <div className={`text-lg ${c.text} font-medium leading-relaxed`}>
                            {notification.message}
                        </div>
                        {notification.fullContent && (
                            <div className={`p-8 rounded-2xl ${isDark ? 'bg-[#101018]' : 'bg-slate-50'} border ${c.border} text-sm ${c.subtitle} leading-loose`}>
                                {notification.fullContent}
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        {notification.relatedProjectId && (
                            <Link
                                to={`/experiment/${notification.relatedProjectId}`}
                                className={`flex-1 py-4 px-6 rounded-2xl font-bold text-white shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2
                                    ${isDark ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:shadow-violet-500/20'
                                        : 'bg-gradient-to-r from-red-600 to-red-500 hover:shadow-red-500/20'}`}
                            >
                                <ExternalLink size={18} />
                                Xem dự án liên quan
                            </Link>
                        )}
                        <button className={`px-8 py-4 rounded-2xl border ${c.border} ${c.bgHover} ${c.title} font-bold transition-all flex items-center justify-center gap-2`}>
                            <Trash2 size={18} />
                            Xóa thông báo
                        </button>
                    </div>
                </div>

                {/* Footer Info */}
                <div className={`p-6 bg-white/5 border-t ${c.border} text-center`}>
                    <p className={`text-[11px] ${c.muted} uppercase tracking-tighter opacity-50`}>
                        Thông báo từ hệ thống GNN VIZ
                    </p>
                </div>
            </div>
        </div>
    );
};

export default NotificationDetail;
