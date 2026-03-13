import { TrendingDown, Target, Activity, AlertTriangle } from 'lucide-react';
import useThemeStyles from '../../../hooks/useThemeStyles';
import CountUp from '../../ui/CountUp';

/**
 * Metrics Panel Component
 * Shows Loss, Accuracy, MAD and other training metrics
 */
const MetricsPanel = ({
    metrics = {},
    showOverSmoothingAlert = false
}) => {
    const { c, isDark } = useThemeStyles();

    const { loss = 0, accuracy = 0, f1 = 0, mad = 0 } = metrics;

    // Over-smoothing threshold
    const isOverSmoothing = mad < 0.2;

    return (
        <div className={`grid grid-cols-4 gap-4 p-4 rounded-xl border ${c.card}`}>
            {/* Loss */}
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isDark ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-100 text-blue-600'
                    }`}>
                    <TrendingDown size={20} />
                </div>
                <div>
                    <div className={`text-lg font-bold font-mono ${c.title}`}>
                        <CountUp end={loss} duration={500} decimals={4} />
                    </div>
                    <div className={`text-xs ${c.muted}`}>Loss</div>
                </div>
            </div>

            {/* Accuracy */}
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isDark ? 'bg-green-500/10 text-green-400' : 'bg-green-100 text-green-600'
                    }`}>
                    <Target size={20} />
                </div>
                <div>
                    <div className={`text-lg font-bold font-mono ${c.title}`}>
                        <CountUp end={accuracy * 100} duration={500} decimals={1} />%
                    </div>
                    <div className={`text-xs ${c.muted}`}>Accuracy</div>
                </div>
            </div>

            {/* F1 Score */}
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isDark ? 'bg-purple-500/10 text-purple-400' : 'bg-purple-100 text-purple-600'
                    }`}>
                    <Activity size={20} />
                </div>
                <div>
                    <div className={`text-lg font-bold font-mono ${c.title}`}>
                        <CountUp end={f1 * 100} duration={500} decimals={1} />%
                    </div>
                    <div className={`text-xs ${c.muted}`}>F1 Score</div>
                </div>
            </div>

            {/* MAD (Over-smoothing indicator) */}
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isOverSmoothing
                        ? 'bg-red-500/10 text-red-400'
                        : isDark ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-100 text-amber-600'
                    }`}>
                    {isOverSmoothing ? <AlertTriangle size={20} /> : <Activity size={20} />}
                </div>
                <div>
                    <div className={`text-lg font-bold font-mono ${isOverSmoothing ? 'text-red-500' : c.title}`}>
                        <CountUp end={mad} duration={500} decimals={2} />
                    </div>
                    <div className={`text-xs flex items-center gap-1 ${isOverSmoothing ? 'text-red-500' : c.muted}`}>
                        MAD
                        {isOverSmoothing && showOverSmoothingAlert && (
                            <span className="text-red-500">⚠️</span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MetricsPanel;
