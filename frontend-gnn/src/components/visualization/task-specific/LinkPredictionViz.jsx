import { useMemo } from 'react';
import useThemeStyles from '../../../hooks/useThemeStyles';

/**
 * Link Prediction Visualization Component
 * 
 * Solid edges = existing edges
 * Dashed edges = predicted edges
 * Edge opacity = prediction probability
 */
const LinkPredictionViz = ({
    data,
    width = 600,
    height = 400,
    onEdgeClick,
    onNodeHover
}) => {
    const { c, isDark } = useThemeStyles();

    // Sample demo data if no data provided
    const demoData = useMemo(() => {
        if (data?.nodes?.length) return data;

        // Generate demo graph
        const nodes = Array.from({ length: 15 }, (_, i) => ({
            id: i,
            x: 100 + Math.random() * (width - 200),
            y: 100 + Math.random() * (height - 200),
        }));

        // Existing edges
        const existingEdges = [];
        for (let i = 0; i < 20; i++) {
            const s = Math.floor(Math.random() * 15);
            let t = Math.floor(Math.random() * 15);
            while (t === s) t = Math.floor(Math.random() * 15);
            existingEdges.push({ source: s, target: t, type: 'existing' });
        }

        // Predicted edges
        const predictedEdges = [];
        for (let i = 0; i < 8; i++) {
            const s = Math.floor(Math.random() * 15);
            let t = Math.floor(Math.random() * 15);
            while (t === s) t = Math.floor(Math.random() * 15);
            predictedEdges.push({
                source: s,
                target: t,
                type: 'predicted',
                probability: 0.3 + Math.random() * 0.7,
                isNew: Math.random() > 0.5
            });
        }

        return { nodes, edges: [...existingEdges, ...predictedEdges] };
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
                <pattern id="link-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path
                        d="M 40 0 L 0 0 0 40"
                        fill="none"
                        stroke={isDark ? '#27272a' : '#e2e8f0'}
                        strokeWidth="0.5"
                    />
                </pattern>

                {/* Glow for new predictions */}
                <filter id="prediction-glow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>

                {/* Arrow marker */}
                <marker
                    id="arrow"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                >
                    <path d="M 0 0 L 10 5 L 0 10 z" fill={isDark ? '#22c55e' : '#16a34a'} />
                </marker>
            </defs>

            <rect width={width} height={height} fill="url(#link-grid)" />

            {/* Existing Edges (solid) */}
            <g className="existing-edges">
                {edges.filter(e => e.type === 'existing').map((edge, i) => {
                    const sourceNode = nodes.find(n => n.id === edge.source);
                    const targetNode = nodes.find(n => n.id === edge.target);
                    if (!sourceNode || !targetNode) return null;

                    return (
                        <line
                            key={`existing-${i}`}
                            x1={sourceNode.x}
                            y1={sourceNode.y}
                            x2={targetNode.x}
                            y2={targetNode.y}
                            stroke={isDark ? '#52525b' : '#94a3b8'}
                            strokeWidth={1.5}
                        />
                    );
                })}
            </g>

            {/* Predicted Edges (dashed) */}
            <g className="predicted-edges">
                {edges.filter(e => e.type === 'predicted').map((edge, i) => {
                    const sourceNode = nodes.find(n => n.id === edge.source);
                    const targetNode = nodes.find(n => n.id === edge.target);
                    if (!sourceNode || !targetNode) return null;

                    const color = isDark ? '#22c55e' : '#16a34a';

                    return (
                        <g key={`predicted-${i}`}>
                            {/* Glow effect for new predictions */}
                            {edge.isNew && (
                                <line
                                    x1={sourceNode.x}
                                    y1={sourceNode.y}
                                    x2={targetNode.x}
                                    y2={targetNode.y}
                                    stroke={color}
                                    strokeWidth={4}
                                    opacity={0.3}
                                    filter="url(#prediction-glow)"
                                    className="animate-pulse"
                                />
                            )}

                            {/* Predicted edge */}
                            <line
                                x1={sourceNode.x}
                                y1={sourceNode.y}
                                x2={targetNode.x}
                                y2={targetNode.y}
                                stroke={color}
                                strokeWidth={2}
                                strokeDasharray="6 4"
                                opacity={edge.probability || 0.7}
                                className="cursor-pointer transition-opacity hover:opacity-100"
                                onClick={() => onEdgeClick?.(edge)}
                            />

                            {/* Probability label */}
                            <text
                                x={(sourceNode.x + targetNode.x) / 2}
                                y={(sourceNode.y + targetNode.y) / 2 - 8}
                                textAnchor="middle"
                                fontSize={9}
                                fill={color}
                                fontWeight="bold"
                            >
                                {Math.round((edge.probability || 0.7) * 100)}%
                            </text>
                        </g>
                    );
                })}
            </g>

            {/* Nodes */}
            <g className="nodes">
                {nodes.map((node) => (
                    <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                        <circle
                            r={12}
                            fill={isDark ? '#27272a' : '#f1f5f9'}
                            stroke={isDark ? '#52525b' : '#94a3b8'}
                            strokeWidth={2}
                            className="cursor-pointer transition-all hover:stroke-2"
                            onMouseEnter={() => onNodeHover?.(node)}
                            onMouseLeave={() => onNodeHover?.(null)}
                        />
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
                ))}
            </g>

            {/* Legend */}
            <g transform={`translate(${width - 120}, 20)`}>
                <text fontSize={10} fill={isDark ? '#a1a1aa' : '#64748b'} fontWeight="bold">
                    Edge Types
                </text>

                {/* Existing */}
                <g transform="translate(0, 18)">
                    <line x1={0} y1={4} x2={30} y2={4} stroke={isDark ? '#52525b' : '#94a3b8'} strokeWidth={2} />
                    <text x={36} y={8} fontSize={10} fill={isDark ? '#a1a1aa' : '#64748b'}>Existing</text>
                </g>

                {/* Predicted */}
                <g transform="translate(0, 36)">
                    <line
                        x1={0} y1={4} x2={30} y2={4}
                        stroke={isDark ? '#22c55e' : '#16a34a'}
                        strokeWidth={2}
                        strokeDasharray="6 4"
                    />
                    <text x={36} y={8} fontSize={10} fill={isDark ? '#a1a1aa' : '#64748b'}>Predicted</text>
                </g>
            </g>
        </svg>
    );
};

export default LinkPredictionViz;
