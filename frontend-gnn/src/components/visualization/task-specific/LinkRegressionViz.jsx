import { useMemo } from 'react';
import useThemeStyles from '../../../hooks/useThemeStyles';

/**
 * Link Regression Visualization Component
 * 
 * Edge thickness = predicted weight
 * Edge color intensity = weight value
 */
const LinkRegressionViz = ({
    data,
    width = 600,
    height = 400,
    onEdgeClick,
    onNodeHover
}) => {
    const { c, isDark } = useThemeStyles();

    // Demo data
    const demoData = useMemo(() => {
        if (data?.nodes?.length) return data;

        const nodes = Array.from({ length: 12 }, (_, i) => ({
            id: i,
            x: 100 + Math.random() * (width - 200),
            y: 100 + Math.random() * (height - 200),
        }));

        const edges = [];
        for (let i = 0; i < 25; i++) {
            const s = Math.floor(Math.random() * 12);
            let t = Math.floor(Math.random() * 12);
            while (t === s) t = Math.floor(Math.random() * 12);
            edges.push({
                source: s,
                target: t,
                weight: Math.random(),
                isChanged: Math.random() > 0.8
            });
        }

        return { nodes, edges };
    }, [data, width, height]);

    const { nodes, edges } = demoData;

    // Weight to thickness mapping (1-8)
    const weightToThickness = (w) => 1 + w * 7;

    // Weight to color
    const weightToColor = (w) => {
        const intensity = Math.round(100 + w * 155);
        return isDark
            ? `rgb(${intensity}, ${Math.round(intensity * 0.6)}, ${Math.round(intensity * 0.3)})`
            : `rgb(${Math.round(200 - w * 100)}, ${Math.round(100 - w * 50)}, ${Math.round(50 - w * 25)})`;
    };

    return (
        <svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${width} ${height}`}
            className="overflow-visible"
        >
            <defs>
                <pattern id="linkreg-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path
                        d="M 40 0 L 0 0 0 40"
                        fill="none"
                        stroke={isDark ? '#27272a' : '#e2e8f0'}
                        strokeWidth="0.5"
                    />
                </pattern>
            </defs>

            <rect width={width} height={height} fill="url(#linkreg-grid)" />

            {/* Weighted Edges */}
            <g className="edges">
                {edges.map((edge, i) => {
                    const sourceNode = nodes.find(n => n.id === edge.source);
                    const targetNode = nodes.find(n => n.id === edge.target);
                    if (!sourceNode || !targetNode) return null;

                    const thickness = weightToThickness(edge.weight);
                    const color = isDark ? '#f59e0b' : '#d97706';

                    return (
                        <g key={i}>
                            {/* Glow for changed edges */}
                            {edge.isChanged && (
                                <line
                                    x1={sourceNode.x}
                                    y1={sourceNode.y}
                                    x2={targetNode.x}
                                    y2={targetNode.y}
                                    stroke={color}
                                    strokeWidth={thickness + 4}
                                    opacity={0.3}
                                    className="animate-pulse"
                                />
                            )}

                            <line
                                x1={sourceNode.x}
                                y1={sourceNode.y}
                                x2={targetNode.x}
                                y2={targetNode.y}
                                stroke={color}
                                strokeWidth={thickness}
                                opacity={0.4 + edge.weight * 0.6}
                                strokeLinecap="round"
                                className="cursor-pointer transition-opacity hover:opacity-100"
                                onClick={() => onEdgeClick?.(edge)}
                            />

                            {/* Weight label for thick edges */}
                            {edge.weight > 0.6 && (
                                <text
                                    x={(sourceNode.x + targetNode.x) / 2}
                                    y={(sourceNode.y + targetNode.y) / 2 - thickness / 2 - 4}
                                    textAnchor="middle"
                                    fontSize={9}
                                    fill={isDark ? '#fbbf24' : '#b45309'}
                                    fontWeight="bold"
                                >
                                    {edge.weight.toFixed(2)}
                                </text>
                            )}
                        </g>
                    );
                })}
            </g>

            {/* Nodes */}
            <g className="nodes">
                {nodes.map((node) => (
                    <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                        <circle
                            r={14}
                            fill={isDark ? '#27272a' : '#f1f5f9'}
                            stroke={isDark ? '#52525b' : '#94a3b8'}
                            strokeWidth={2}
                            className="cursor-pointer"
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
            <g transform={`translate(${width - 100}, 20)`}>
                <text fontSize={10} fill={isDark ? '#a1a1aa' : '#64748b'} fontWeight="bold">
                    Edge Weight
                </text>

                {[0.2, 0.5, 0.8].map((w, i) => (
                    <g key={i} transform={`translate(0, ${20 + i * 20})`}>
                        <line
                            x1={0} y1={4} x2={30} y2={4}
                            stroke={isDark ? '#f59e0b' : '#d97706'}
                            strokeWidth={weightToThickness(w)}
                            strokeLinecap="round"
                        />
                        <text x={36} y={8} fontSize={10} fill={isDark ? '#a1a1aa' : '#64748b'}>
                            {w.toFixed(1)}
                        </text>
                    </g>
                ))}
            </g>
        </svg>
    );
};

export default LinkRegressionViz;
