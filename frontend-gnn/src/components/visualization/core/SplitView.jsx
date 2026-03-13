import useThemeStyles from '../../../hooks/useThemeStyles';

/**
 * Split View Layout Component
 * Topology View (left) + Embedding View (right)
 */
const SplitView = ({
    topologyContent,
    embeddingContent,
    metricsContent,
    controlsContent,
    showEmbedding = true
}) => {
    const { c, isDark } = useThemeStyles();

    return (
        <div className="flex flex-col h-full gap-4">
            {/* Main Content - Split View */}
            <div className={`flex-1 grid ${showEmbedding ? 'grid-cols-2' : 'grid-cols-1'} gap-4`}>
                {/* Topology View (Left) */}
                <div className={`relative rounded-2xl border overflow-hidden ${c.card}`}>
                    <div className={`absolute top-4 left-4 z-10 px-3 py-1.5 rounded-lg text-sm font-medium ${isDark ? 'bg-zinc-900/80 text-zinc-300' : 'bg-white/80 text-slate-700'
                        } backdrop-blur`}>
                        Topology View
                    </div>
                    <div className="w-full h-full min-h-[400px]">
                        {topologyContent}
                    </div>
                </div>

                {/* Embedding View (Right) */}
                {showEmbedding && (
                    <div className={`relative rounded-2xl border overflow-hidden ${c.card}`}>
                        <div className={`absolute top-4 left-4 z-10 px-3 py-1.5 rounded-lg text-sm font-medium ${isDark ? 'bg-zinc-900/80 text-zinc-300' : 'bg-white/80 text-slate-700'
                            } backdrop-blur`}>
                            Embedding Space (t-SNE)
                        </div>
                        <div className="w-full h-full min-h-[400px]">
                            {embeddingContent}
                        </div>
                    </div>
                )}
            </div>

            {/* Metrics Panel */}
            {metricsContent && (
                <div className="flex-shrink-0">
                    {metricsContent}
                </div>
            )}

            {/* Animation Controls */}
            {controlsContent && (
                <div className="flex-shrink-0">
                    {controlsContent}
                </div>
            )}
        </div>
    );
};

export default SplitView;
