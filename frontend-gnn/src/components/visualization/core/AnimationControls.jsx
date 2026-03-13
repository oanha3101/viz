import useThemeStyles from '../../../hooks/useThemeStyles';

/**
 * Animation Controls Component
 * Play/Pause/Speed controls for training visualization
 */
const AnimationControls = ({
    currentEpoch,
    totalEpochs,
    isPlaying,
    speed,
    onPlay,
    onPause,
    onTogglePlay,
    onFirst,
    onLast,
    onNext,
    onPrev,
    onGoToEpoch,
    onSetSpeed
}) => {
    const { c, isDark } = useThemeStyles();

    const speedOptions = [1, 2, 5, 10];

    return (
        <div className={`flex items-center justify-between gap-4 p-4 rounded-xl border ${c.card}`}>
            {/* Playback Controls */}
            <div className="flex items-center gap-2">
                <button
                    onClick={onFirst}
                    className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-zinc-800' : 'hover:bg-slate-100'}`}
                    title="First epoch"
                >
                    ⏮️
                </button>
                <button
                    onClick={onPrev}
                    className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-zinc-800' : 'hover:bg-slate-100'}`}
                    title="Previous epoch"
                >
                    ◀️
                </button>
                <button
                    onClick={onTogglePlay}
                    className={`p-3 rounded-xl transition-all ${isDark
                            ? 'bg-violet-600 hover:bg-violet-700 text-white'
                            : 'bg-red-600 hover:bg-red-700 text-white'
                        }`}
                    title={isPlaying ? 'Pause' : 'Play'}
                >
                    {isPlaying ? '⏸️' : '▶️'}
                </button>
                <button
                    onClick={onNext}
                    className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-zinc-800' : 'hover:bg-slate-100'}`}
                    title="Next epoch"
                >
                    ▶️
                </button>
                <button
                    onClick={onLast}
                    className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-zinc-800' : 'hover:bg-slate-100'}`}
                    title="Last epoch"
                >
                    ⏭️
                </button>
            </div>

            {/* Epoch Slider */}
            <div className="flex-1 flex items-center gap-3">
                <span className={`text-sm font-mono ${c.muted}`}>Epoch</span>
                <input
                    type="range"
                    min={0}
                    max={totalEpochs - 1}
                    value={currentEpoch}
                    onChange={(e) => onGoToEpoch(parseInt(e.target.value))}
                    className="flex-1 h-2 rounded-lg appearance-none cursor-pointer"
                    style={{
                        background: `linear-gradient(to right, ${isDark ? '#8b5cf6' : '#dc2626'} ${(currentEpoch / (totalEpochs - 1)) * 100}%, ${isDark ? '#27272a' : '#e2e8f0'} ${(currentEpoch / (totalEpochs - 1)) * 100}%)`
                    }}
                />
                <span className={`text-sm font-mono font-bold ${c.title} min-w-[80px] text-right`}>
                    {currentEpoch + 1} / {totalEpochs}
                </span>
            </div>

            {/* Speed Controls */}
            <div className="flex items-center gap-2">
                <span className={`text-sm ${c.muted}`}>Speed:</span>
                <div className={`flex border rounded-lg overflow-hidden ${c.border}`}>
                    {speedOptions.map((s) => (
                        <button
                            key={s}
                            onClick={() => onSetSpeed(s)}
                            className={`px-3 py-1.5 text-sm font-medium transition-colors ${speed === s
                                    ? isDark ? 'bg-violet-600 text-white' : 'bg-red-600 text-white'
                                    : `${c.bgSolid} ${c.muted}`
                                }`}
                        >
                            {s}x
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AnimationControls;
