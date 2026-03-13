import useThemeStyles from '../../hooks/useThemeStyles';
import CountUp from './CountUp';

/**
 * Unified Stat Card Component
 * 
 * @param {React.ReactNode} icon - Lucide icon component
 * @param {string} label - Label text for the stat
 * @param {number|string} value - Value to display
 * @param {string} suffix - Optional suffix (e.g., '%')
 * @param {string} badge - Optional badge text
 * @param {string} iconColor - 'primary', 'blue', 'green', 'amber', 'purple'
 * @param {boolean} highlight - Uses gradient background
 * @param {boolean} spinning - If true, icon will spin (for loading states)
 */
const StatCard = ({
  icon: Icon,
  label,
  value,
  suffix = '',
  badge,
  iconColor = 'primary',
  highlight = false,
  spinning = false
}) => {
  const { c, isDark } = useThemeStyles();

  const iconColors = {
    primary: isDark ? 'bg-violet-500/10 text-violet-400' : 'bg-red-100 text-red-600',
    blue: isDark ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-100 text-blue-600',
    green: isDark ? 'bg-green-500/10 text-green-400' : 'bg-green-100 text-green-600',
    amber: isDark ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-100 text-amber-600',
    purple: isDark ? 'bg-purple-500/10 text-purple-400' : 'bg-purple-100 text-purple-600',
    red: isDark ? 'bg-red-500/10 text-red-400' : 'bg-red-100 text-red-600',
  };

  const badgeColors = {
    green: 'text-green-500 bg-green-500/10',
    blue: 'text-blue-500 bg-blue-500/10',
    amber: 'text-amber-500 bg-amber-500/10',
    red: 'text-red-500 bg-red-500/10',
  };

  // Highlight variant (gradient background like Dashboard "Độ chính xác")
  if (highlight) {
    return (
      <div className={`bg-gradient-to-br ${c.primaryGradient} rounded-2xl p-6 text-white shadow-lg`}>
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
            {Icon && <Icon size={24} className={`text-white ${spinning ? 'animate-spin' : ''}`} />}
          </div>
          {badge && (
            <span className="text-xs font-medium bg-white/20 px-2 py-1 rounded-full">{badge}</span>
          )}
        </div>
        <div className="text-3xl font-bold mb-1">
          {typeof value === 'number' ? (
            <><CountUp end={value} duration={1500} decimals={suffix === '%' ? 1 : 0} />{suffix}</>
          ) : value === 0 ? '0' : (
            <>{value}{suffix}</>
          )}
        </div>
        <div className="text-sm text-white/80">{label}</div>
      </div>
    );
  }

  // Standard variant (matching Dashboard style - larger cards)
  return (
    <div className={`rounded-2xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover}`}>
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconColors[iconColor]}`}>
          {Icon && <Icon size={24} className={spinning ? 'animate-spin' : ''} />}
        </div>
        {badge && (
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${badgeColors[badge.color || 'green']}`}>
            {badge.text || badge}
          </span>
        )}
      </div>
      <div className={`text-3xl font-bold ${c.title} mb-1`}>
        {typeof value === 'number' ? (
          <><CountUp end={value} duration={1500} decimals={suffix === '%' ? 1 : 0} />{suffix}</>
        ) : (
          <>{value}{suffix}</>
        )}
      </div>
      <div className={`text-sm ${c.subtitle}`}>{label}</div>
    </div>
  );
};

export default StatCard;
