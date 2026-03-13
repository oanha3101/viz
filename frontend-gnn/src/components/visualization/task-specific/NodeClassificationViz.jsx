import { useMemo } from 'react';
import useThemeStyles from '../../../hooks/useThemeStyles';

/**
 * Node Classification Visualization Component
 * 
 * Node color = predicted class
 * Node opacity/size = prediction confidence
 * Glow effect = recently changed nodes
 */
const NodeClassificationViz = ({
    data,
    width = 600,
    height = 400,
    onNodeClick,
    onNodeHover
}) => {
    const { c, isDark } = useThemeStyles();

    // Class colors (can be customized)
    const classColors = [
        '#ef4444', // red
        '#3b82f6', // blue
        '#22c55e', // green
        '#f59e0b', // amber
        '#8b5cf6', // purple
        '#ec4899', // pink
        '#06b6d4', // cyan
        '#f97316', // orange
    ];

    // Sample demo data if no data provided
    const demoData = useMemo(() => {
        if (data?.nodes?.length) return data;

        // Generate demo graph
        const nodes = Array.from({ length: 20 }, (_, i) => ({
            id: i,
            x: 100 + Math.random() * (width - 200),
            y: 100 + Math.random() * (height - 200),
            class: Math.floor(Math.random() * 4),
            confidence: 0.5 + Math.random() * 0.5,
            isChanged: Math.random() > 0.8
        }));

        const edges = [];
        for (let i = 0; i < 30; i++) {
            const s = Math.floor(Math.random() * 20);
            let t = Math.floor(Math.random() * 20);
            while (t === s) t = Math.floor(Math.random() * 20);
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
            {/* Background grid */}
            <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path
                        d="M 40 0 L 0 0 0 40"
                        fill="none"
                        stroke={isDark ? '#27272a' : '#e2e8f0'}
                        strokeWidth="0.5"
                    />
                </pattern>

                {/* Glow filter for changed nodes */}
                <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>

            <rect width={width} height={height} fill="url(#grid)" />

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
                            opacity={0.6}
                        />
                    );
                })}
            </g>

            {/* Nodes */}
            <g className="nodes">
                {nodes.map((node) => {
                    const color = classColors[node.class % classColors.length];
                    const size = 8 + node.confidence * 12; // 8-20 based on confidence

                    return (
                        <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                            {/* Glow effect for changed nodes */}
                            {node.isChanged && (
                                <circle
                                    r={size + 6}
                                    fill={color}
                                    opacity={0.3}
                                    filter="url(#glow)"
                                    className="animate-pulse"
                                />
                            )}

                            {/* Main node */}
                            <circle
                                r={size}
                                fill={color}
                                opacity={0.3 + node.confidence * 0.7}
                                stroke={color}
                                strokeWidth={2}
                                className="cursor-pointer transition-all hover:opacity-100"
                                onClick={() => onNodeClick?.(node)}
                                onMouseEnter={() => onNodeHover?.(node)}
                                onMouseLeave={() => onNodeHover?.(null)}
                            />

                            {/* Node label */}
                            <text
                                textAnchor="middle"
                                dy="0.3em"
                                fontSize={10}
                                fill={isDark ? '#fff' : '#1f2937'}
                                fontWeight="bold"
                                pointerEvents="none"
                            >
                                {node.id}
                            </text>
                        </g>
                    );
                })}
            </g>

            {/* Legend */}
            <g transform={`translate(${width - 100}, 20)`}>
                <text fontSize={10} fill={isDark ? '#a1a1aa' : '#64748b'} fontWeight="bold">
                    Classes
                </text>
                {classColors.slice(0, 4).map((color, i) => (
                    <g key={i} transform={`translate(0, ${15 + i * 18})`}>
                        <circle r={6} cx={8} cy={4} fill={color} />
                        <text x={20} y={8} fontSize={10} fill={isDark ? '#a1a1aa' : '#64748b'}>
                            Class {i}
                        </text>
                    </g>
                ))}
            </g>
        </svg>
    );
};

export default NodeClassificationViz;
