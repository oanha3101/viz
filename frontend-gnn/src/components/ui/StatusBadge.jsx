import { CheckCircle2, CircleDashed, AlertCircle, Clock } from 'lucide-react';
import useThemeStyles from '../../hooks/useThemeStyles';

const STATUS_CONFIG = {
    completed: {
        label: 'Hoàn thành',
        lightColor: 'bg-green-100 text-green-700 border-green-200',
        darkColor: 'bg-green-500/10 text-green-400 border-green-500/30',
        icon: CheckCircle2
    },
    training: {
        label: 'Đang chạy',
        lightColor: 'bg-amber-100 text-amber-700 border-amber-200',
        darkColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
        icon: CircleDashed
    },
    failed: {
        label: 'Thất bại',
        lightColor: 'bg-red-100 text-red-700 border-red-200',
        darkColor: 'bg-red-500/10 text-red-400 border-red-500/30',
        icon: AlertCircle
    },
    draft: {
        label: 'Bản nháp',
        lightColor: 'bg-slate-100 text-slate-600 border-slate-200',
        darkColor: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
        icon: Clock
    },
};

// Normalize status string to key
const normalizeStatus = (status) => {
    if (!status) return 'draft';
    const statusLower = status.toLowerCase();
    if (statusLower.includes('huấn luyện') || statusLower.includes('training') || statusLower.includes('running')) return 'training';
    if (statusLower.includes('hoàn thành') || statusLower.includes('completed') || statusLower.includes('done')) return 'completed';
    if (statusLower.includes('thất bại') || statusLower.includes('failed') || statusLower.includes('error')) return 'failed';
    return 'draft';
};

export const StatusBadge = ({ status = 'draft', className = '' }) => {
    const { isDark } = useThemeStyles();
    const key = normalizeStatus(status);
    const config = STATUS_CONFIG[key] || STATUS_CONFIG.draft;
    const Icon = config.icon;
    const colorClass = isDark ? config.darkColor : config.lightColor;

    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${colorClass} ${className}`}>
            <Icon size={12} className={key === 'training' ? 'animate-spin' : ''} />
            {config.label}
        </span>
    );
};

export default StatusBadge;
