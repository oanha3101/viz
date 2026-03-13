import { useMemo } from 'react';
import useThemeStyles from '../../../hooks/useThemeStyles';

/**
 * Community Detection Visualization Component
 * 
 * Nodes colored by community/cluster
 * Community boundaries drawn
 * Force-directed style layout
 */
const CommunityDetectionViz = ({
    data,
    width = 600,
    height = 400,
    onNodeClick,
    onCommunityClick
}) => {
    const { c, isDark } = useThemeStyles();

    const communityColors = [
        '#ef4444', // red
        '#3b82f6', // blue
        '#22c55e', // green
        '#f59e0b', // amber
        '#8b5cf6', // purple
    ];

    // Demo data with communities
    const demoData = useMemo(() => {
        if (data?.nodes?.length) return data;

        // Create 4 communities
        const communities = [
            { id: 0, centerX: 150, centerY: 150, radius: 80 },
            { id: 1, centerX: 450, centerY: 150, radius: 70 },
            { id: 2, centerX: 150, centerY: 320, radius: 60 },
            { id: 3, centerX: 450, centerY: 320, radius: 75 },
        ];

        const nodes = [];
        communities.forEach(comm => {
            const nodeCount = 5 + Math.floor(Math.random() * 4);
            for (let i = 0; i < nodeCount; i++) {
                const angle = (2 * Math.PI * i) / nodeCount + Math.random() * 0.3;
                const r = comm.radius * (0.3 + Math.random() * 0.5);
                nodes.push({
                    id: nodes.length,
                    x: comm.centerX + r * Math.cos(angle),
                    y: comm.centerY + r * Math.sin(angle),
                    community: comm.id,
                    confidence: 0.6 + Math.random() * 0.4,
                    isChanged: Math.random() > 0.85
                });
            }
        });

        // Intra-community edges (dense)
        const edges = [];
        nodes.forEach((n1, i) => {
            nodes.forEach((n2, j) => {
                if (i < j && n1.community === n2.community && Math.random() > 0.4) {
                    edges.push({ source: n1.id, target: n2.id, type: 'intra' });
                }
            });
        });

        // Inter-community edges (sparse)
        for (let i = 0; i < 5; i++) {
            const n1 = nodes[Math.floor(Math.random() * nodes.length)];
            let n2 = nodes[Math.floor(Math.random() * nodes.length)];
            while (n2.community === n1.community) {
                n2 = nodes[Math.floor(Math.random() * nodes.length)];
            }
            edges.push({ source: n1.id, target: n2.id, type: 'inter' });
        }

        return { nodes, edges, communities };
    }, [data, width, height]);

    const { nodes, edges, communities } = demoData;

    // Calculate community hulls (simplified as circles)
    const communityHulls = useMemo(() => {
        if (!communities) return [];

        return communities.map(comm => {
            const commNodes = nodes.filter(n => n.community === comm.id);
            if (!commNodes.length) return null;

            const xs = commNodes.map(n => n.x);
            const ys = commNodes.map(n => n.y);
            const centerX = xs.reduce((a, b) => a + b) / xs.length;
            const centerY = ys.reduce((a, b) => a + b) / ys.length;
            const maxDist = Math.max(...commNodes.map(n =>
                Math.sqrt((n.x - centerX) ** 2 + (n.y - centerY) ** 2)
            ));

            return {
                id: comm.id,
                centerX,
                centerY,
                radius: maxDist + 25,
                color: communityColors[comm.id % communityColors.length]
            };
        }).filter(Boolean);
    }, [nodes, communities]);

    return (
        <svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${width} ${height}`}
            className="overflow-visible"
        >
            <defs>
                <pattern id="comm-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path
                        d="M 40 0 L 0 0 0 40"
                        fill="none"
                        stroke={isDark ? '#27272a' : '#e2e8f0'}
                        strokeWidth="0.5"
                    />
                </pattern>
            </defs>

            <rect width={width} height={height} fill="url(#comm-grid)" />

            {/* Community Boundaries */}
            <g className="community-hulls">
                {communityHulls.map((hull) => (
                    <g key={hull.id}>
                        {/* Outer glow */}
                        <circle
                            cx={hull.centerX}
                            cy={hull.centerY}
                            r={hull.radius + 5}
                            fill="none"
                            stroke={hull.color}
                            strokeWidth={10}
                            opacity={0.1}
                        />

                        {/* Main boundary */}
                        <circle
                            cx={hull.centerX}
                            cy={hull.centerY}
                            r={hull.radius}
                            fill={`${hull.color}10`}
                            stroke={hull.color}
                            strokeWidth={2}
                            strokeDasharray="8 4"
                            opacity={0.6}
                            className="cursor-pointer"
                            onClick={() => onCommunityClick?.(hull)}
                        />

                        {/* Community label */}
                        <text
                            x={hull.centerX}
                            y={hull.centerY - hull.radius - 10}
                            textAnchor="middle"
                            fontSize={12}
                            fontWeight="bold"
                            fill={hull.color}
                        >
                            Community {hull.id + 1}
                        </text>
                    </g>
                ))}
            </g>

            {/* Edges */}
            <g className="edges">
                {edges.map((edge, i) => {
                    const sourceNode = nodes.find(n => n.id === edge.source);
                    const targetNode = nodes.find(n => n.id === edge.target);
                    if (!sourceNode || !targetNode) return null;

                    const isInter = edge.type === 'inter';

                    return (
                        <line
                            key={i}
                            x1={sourceNode.x}
                            y1={sourceNode.y}
                            x2={targetNode.x}
                            y2={targetNode.y}
                            stroke={isInter ? (isDark ? '#71717a' : '#9ca3af') : (isDark ? '#52525b' : '#cbd5e1')}
                            strokeWidth={isInter ? 1 : 1.5}
                            strokeDasharray={isInter ? '4 2' : 'none'}
                            opacity={isInter ? 0.5 : 0.7}
                        />
                    );
                })}
            </g>

            {/* Nodes */}
            <g className="nodes">
                {nodes.map((node) => {
                    const color = communityColors[node.community % communityColors.length];

                    return (
                        <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                            {/* Glow for changed nodes */}
                            {node.isChanged && (
                                <circle
                                    r={16}
                                    fill={color}
                                    opacity={0.4}
                                    className="animate-pulse"
                                />
                            )}

                            <circle
                                r={10}
                                fill={color}
                                opacity={node.confidence}
                                stroke={isDark ? '#18181b' : '#fff'}
                                strokeWidth={2}
                                className="cursor-pointer transition-transform hover:scale-110"
                                onClick={() => onNodeClick?.(node)}
                            />

                            <text
                                textAnchor="middle"
                                dy="0.3em"
                                fontSize={8}
                                fill="#fff"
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
            <g transform={`translate(${width - 120}, 20)`}>
                <text fontSize={10} fill={isDark ? '#a1a1aa' : '#64748b'} fontWeight="bold">
                    Communities
                </text>
                {communityColors.slice(0, 4).map((color, i) => (
                    <g key={i} transform={`translate(0, ${18 + i * 20})`}>
                        <circle r={6} cx={8} cy={4} fill={color} />
                        <text x={20} y={8} fontSize={10} fill={isDark ? '#a1a1aa' : '#64748b'}>
                            Community {i + 1}
                        </text>
                    </g>
                ))}
            </g>
        </svg>
    );
};

export default CommunityDetectionViz;
