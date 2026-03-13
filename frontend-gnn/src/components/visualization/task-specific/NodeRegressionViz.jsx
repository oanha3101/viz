import { useMemo } from 'react';
import useThemeStyles from '../../../hooks/useThemeStyles';

/**
 * Node Regression Visualization Component
 * 
 * Node color = heatmap gradient (low=blue, high=red)
 * Based on predicted continuous value
 */
const NodeRegressionViz = ({
    data,
    width = 600,
    height = 400,
    onNodeClick,
    onNodeHover
}) => {
    const { c, isDark } = useThemeStyles();

    // Heatmap color interpolation
    const valueToColor = (value, min = 0, max = 1) => {
        const normalized = (value - min) / (max - min);

        // Blue (low) -> Yellow (mid) -> Red (high)
        if (normalized < 0.5) {
            const t = normalized * 2;
            return `rgb(${Math.round(t * 255)}, ${Math.round(t * 255)}, ${Math.round(255 - t * 127)})`;
        } else {
            const t = (normalized - 0.5) * 2;
            return `rgb(255, ${Math.round(255 - t * 255)}, ${Math.round(128 - t * 128)})`;
        }
    };

    // Demo data
    const demoData = useMemo(() => {
        if (data?.nodes?.length) return data;

        const nodes = Array.from({ length: 25 }, (_, i) => ({
            id: i,
            x: 80 + Math.random() * (width - 160),
            y: 80 + Math.random() * (height - 160),
            value: Math.random(), // 0-1 continuous value
            isChanged: Math.random() > 0.8
        }));

        const edges = [];
        for (let i = 0; i < 40; i++) {
            const s = Math.floor(Math.random() * 25);
            let t = Math.floor(Math.random() * 25);
            while (t === s) t = Math.floor(Math.random() * 25);
            edges.push({ source: s, target: t });
        }

        return { nodes, edges };
    }, [data, width, height]);

    const { nodes, edges } = demoData;

    return (
        <svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${width} ${height}`}
            className="overflow-visible"
        >
            {/* Defs */}
            <defs>
                <pattern id="reg-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path
                        d="M 40 0 L 0 0 0 40"
                        fill="none"
                        stroke={isDark ? '#27272a' : '#e2e8f0'}
                        strokeWidth="0.5"
                    />
                </pattern>

                {/* Heatmap gradient for legend */}
                <linearGradient id="heatmap-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="50%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#ef4444" />
                </linearGradient>
            </defs>

            <rect width={width} height={height} fill="url(#reg-grid)" />

            {/* Edges */}
            <g className="edges">
                {edges.map((edge, i) => {
                    const sourceNode = nodes.find(n => n.id === edge.source);
                    const targetNode = nodes.find(n => n.id === edge.target);
                    if (!sourceNode || !targetNode) return null;

                    return (
                        <line
                            key={i}
                            x1={sourceNode.x}
                            y1={sourceNode.y}
                            x2={targetNode.x}
                            y2={targetNode.y}
                            stroke={isDark ? '#3f3f46' : '#cbd5e1'}
                            strokeWidth={1}
                            opacity={0.5}
                        />
                    );
                })}
            </g>

            {/* Nodes with heatmap colors */}
            <g className="nodes">
                {nodes.map((node) => {
                    const color = valueToColor(node.value);

                    return (
                        <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                            {/* Glow for changed nodes */}
                            {node.isChanged && (
                                <circle
                                    r={18}
                                    fill={color}
                                    opacity={0.3}
                                    className="animate-pulse"
                                />
                            )}

                            {/* Main node */}
                            <circle
                                r={12}
                                fill={color}
                                stroke={isDark ? '#18181b' : '#fff'}
                                strokeWidth={2}
                                className="cursor-pointer transition-all hover:r-14"
                                onClick={() => onNodeClick?.(node)}
                                onMouseEnter={() => onNodeHover?.(node)}
                                onMouseLeave={() => onNodeHover?.(null)}
                            />

                            {/* Value label */}
                            <text
                                textAnchor="middle"
                                dy="0.3em"
                                fontSize={8}
                                fill="#fff"
                                fontWeight="bold"
                                pointerEvents="none"
                            >
                                {node.value.toFixed(1)}
                            </text>
                        </g>
                    );
                })}
            </g>

            {/* Heatmap Legend */}
            <g transform={`translate(${width / 2 - 80}, ${height - 30})`}>
                <rect x={0} y={0} width={160} height={12} fill="url(#heatmap-gradient)" rx={2} />
                <text x={0} y={24} fontSize={10} fill={isDark ? '#a1a1aa' : '#64748b'}>Low</text>
                <text x={140} y={24} fontSize={10} fill={isDark ? '#a1a1aa' : '#64748b'} textAnchor="end">High</text>
                <text x={80} y={-6} fontSize={10} fill={isDark ? '#a1a1aa' : '#64748b'} textAnchor="middle" fontWeight="bold">
                    Predicted Value
                </text>
            </g>
        </svg>
    );
};

export default NodeRegressionViz;
