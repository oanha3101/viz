import { useMemo } from 'react';
import useThemeStyles from '../../../hooks/useThemeStyles';

/**
 * EmbeddingView Component
 * 
 * Visualizes node embeddings in 2D space using t-SNE/UMAP projection.
 * Shows how embeddings cluster and evolve during training.
 */
const EmbeddingView = ({
    nodes = [],
    currentEpoch = 0,
    totalEpochs = 100,
    changedNodeIds = [],
    projectionType = 'tsne', // 'tsne' | 'umap' | 'pca'
    colorBy = 'class', // 'class' | 'confidence' | 'prediction'
    onNodeHover = () => { },
    onNodeClick = () => { },
    width = 400,
    height = 300
}) => {
    const { c, isDark } = useThemeStyles();

    // Color palette for classes
    const classColors = isDark
        ? ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16']
        : ['#dc2626', '#2563eb', '#16a34a', '#d97706', '#7c3aed', '#db2777', '#0891b2', '#65a30d'];

    // Get color for node based on colorBy mode
    const getNodeColor = (node) => {
        if (colorBy === 'class') {
            return classColors[node.class % classColors.length];
        }
        if (colorBy === 'confidence') {
            const conf = node.confidence || 0.5;
            // Low confidence = blue, high = green
            return `hsl(${conf * 120}, 70%, 50%)`;
        }
        if (colorBy === 'prediction') {
            const correct = node.prediction === node.label;
            return correct ? '#22c55e' : '#ef4444';
        }
        return classColors[0];
    };

    // Calculate progress for animation effects
    const progress = currentEpoch / totalEpochs;

    // Generate pseudo t-SNE positions (in real app, would come from actual t-SNE computation)
    const projectedNodes = useMemo(() => {
        return nodes.map((node, i) => {
            // Use node embedding if available, otherwise generate pseudo-projection
            const baseX = node.emb_x ?? ((node.embedding?.[0] ?? Math.cos(i * 0.5)) * (1 - progress * 0.3));
            const baseY = node.emb_y ?? ((node.embedding?.[1] ?? Math.sin(i * 0.7)) * (1 - progress * 0.3));

            // Apply clustering effect based on class as training progresses
            const classAngle = (node.class || 0) * (Math.PI * 2 / 8);
            const clusterRadius = 0.5 + progress * 0.8;

            // Interpolate between random and clustered positions
            const x = baseX * (1 - progress) + Math.cos(classAngle) * clusterRadius * progress;
            const y = baseY * (1 - progress) + Math.sin(classAngle) * clusterRadius * progress;

            // Scale to view coordinates
            const scaledX = (x + 1.5) * (width / 3);
            const scaledY = (y + 1.5) * (height / 3);

            return {
                ...node,
                x: Math.max(20, Math.min(width - 20, scaledX)),
                y: Math.max(20, Math.min(height - 20, scaledY)),
                isChanged: changedNodeIds.includes(node.id)
            };
        });
    }, [nodes, currentEpoch, changedNodeIds, width, height, progress]);

    // Get unique classes for legend
    const uniqueClasses = useMemo(() => {
        const classes = new Set(nodes.map(n => n.class ?? 0));
        return Array.from(classes).sort();
    }, [nodes]);

    return (
        <div className="relative">
            {/* Header with projection type selector */}
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <span className={`text-xs uppercase tracking-wider ${c.muted}`}>
                        Embedding Space ({projectionType.toUpperCase()})
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded ${isDark ? 'bg-violet-500/20 text-violet-300' : 'bg-red-100 text-red-700'
                        }`}>
                        Epoch {currentEpoch}
                    </span>
                </div>
                <div className={`text-xs ${c.muted}`}>
                    {nodes.length} nodes
                </div>
            </div>

            {/* SVG Canvas */}
            <svg
                width={width}
                height={height}
                viewBox={`0 0 ${width} ${height}`}
                className={`rounded-lg ${isDark ? 'bg-zinc-900/50' : 'bg-slate-50'}`}
            >
                <defs>
                    {/* Glow filter for changed nodes */}
                    <filter id="embedding-glow" x="-100%" y="-100%" width="300%" height="300%">
                        <feGaussianBlur stdDeviation="4" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>

                    {/* Glow per class */}
                    {classColors.map((color, i) => (
                        <filter key={i} id={`glow-class-${i}`} x="-100%" y="-100%" width="300%" height="300%">
                            <feGaussianBlur stdDeviation="3" result="blur" />
                            <feFlood floodColor={color} result="color" />
                            <feComposite in="color" in2="blur" operator="in" result="glow" />
                            <feMerge>
                                <feMergeNode in="glow" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    ))}
                </defs>

                {/* Grid lines */}
                <g opacity={0.2}>
                    {[0.25, 0.5, 0.75].map(ratio => (
                        <g key={ratio}>
                            <line
                                x1={width * ratio} y1={0}
                                x2={width * ratio} y2={height}
                                stroke={isDark ? '#52525b' : '#cbd5e1'}
                                strokeDasharray="4,4"
                            />
                            <line
                                x1={0} y1={height * ratio}
                                x2={width} y2={height * ratio}
                                stroke={isDark ? '#52525b' : '#cbd5e1'}
                                strokeDasharray="4,4"
                            />
                        </g>
                    ))}
                </g>

                {/* Nodes */}
                {projectedNodes.map((node) => {
                    const color = getNodeColor(node);
                    const radius = node.isChanged ? 8 : 5;

                    return (
                        <g key={node.id}>
                            {/* Outer glow ring for changed nodes */}
                            {node.isChanged && (
                                <circle
                                    cx={node.x}
                                    cy={node.y}
                                    r={radius + 6}
                                    fill="none"
                                    stroke={color}
                                    strokeWidth="2"
                                    opacity={0.4}
                                    className="animate-pulse"
                                />
                            )}

                            {/* Main node circle */}
                            <circle
                                cx={node.x}
                                cy={node.y}
                                r={radius}
                                fill={color}
                                opacity={node.isChanged ? 1 : 0.7}
                                filter={node.isChanged ? `url(#glow-class-${node.class % 8})` : undefined}
                                style={{ cursor: 'pointer' }}
                                onMouseEnter={() => onNodeHover(node)}
                                onMouseLeave={() => onNodeHover(null)}
                                onClick={() => onNodeClick(node)}
                            />
                        </g>
                    );
                })}

                {/* Legend */}
                <g transform={`translate(${width - 100}, 10)`}>
                    <rect
                        x={-5} y={-5}
                        width={98} height={uniqueClasses.length * 18 + 10}
                        rx={4}
                        fill={isDark ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.8)'}
                    />
                    {uniqueClasses.slice(0, 6).map((cls, i) => (
                        <g key={cls} transform={`translate(0, ${i * 18})`}>
                            <circle
                                cx={8}
                                cy={8}
                                r={5}
                                fill={classColors[cls % classColors.length]}
                            />
                            <text
                                x={20} y={12}
                                fontSize="10"
                                fill={isDark ? '#a1a1aa' : '#64748b'}
                            >
                                Class {cls}
                            </text>
                        </g>
                    ))}
                </g>
            </svg>

            {/* Stats bar */}
            <div className={`mt-2 flex items-center justify-between text-xs ${c.muted}`}>
                <span>Separation: <span className={c.primary}>{(progress * 100).toFixed(0)}%</span></span>
                <span>Changed: <span className="text-amber-500">{changedNodeIds.length}</span></span>
            </div>
        </div>
    );
};

export default EmbeddingView;
