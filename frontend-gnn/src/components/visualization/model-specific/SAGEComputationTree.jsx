import { useState, useMemo } from 'react';
import useThemeStyles from '../../../hooks/useThemeStyles';

/**
 * GraphSAGE Computation Tree Overlay
 * 
 * Click on a node to see its computation tree (sampled neighbors)
 * Features:
 * - 2-hop neighbor sampling visualization
 * - Aggregation flow animation (particles)
 * - Aggregation method selector
 */
const SAGEComputationTree = ({
    data,
    width = 600,
    height = 400,
    sampleSize = 3, // neighbors per hop
    numHops = 2,
    onNodeClick
}) => {
    const { c, isDark } = useThemeStyles();
    const [selectedNode, setSelectedNode] = useState(null);
    const [aggregationMethod, setAggregationMethod] = useState('mean'); // 'mean', 'max', 'lstm'
    const [showFlow, setShowFlow] = useState(true);

    // Demo data
    const demoData = useMemo(() => {
        if (data?.nodes?.length) return data;

        const nodes = Array.from({ length: 20 }, (_, i) => ({
            id: i,
            x: 80 + Math.random() * (width - 160),
            y: 80 + Math.random() * (height - 160),
        }));

        // Create adjacency (each node has 3-5 neighbors)
        const adjacency = {};
        nodes.forEach(n => {
            adjacency[n.id] = [];
            const numNeighbors = 3 + Math.floor(Math.random() * 3);
            while (adjacency[n.id].length < numNeighbors) {
                const neighbor = Math.floor(Math.random() * nodes.length);
                if (neighbor !== n.id && !adjacency[n.id].includes(neighbor)) {
                    adjacency[n.id].push(neighbor);
                }
            }
        });

        return { nodes, adjacency };
    }, [data, width, height]);

    const { nodes, adjacency } = demoData;

    // Build computation tree for selected node
    const computationTree = useMemo(() => {
        if (!selectedNode || !adjacency) return null;

        const tree = {
            center: selectedNode,
            hop1: [],
            hop2: []
        };

        // Sample hop-1 neighbors
        const hop1Neighbors = adjacency[selectedNode.id] || [];
        const sampledHop1 = hop1Neighbors.slice(0, sampleSize);

        sampledHop1.forEach(nId => {
            const node = nodes.find(n => n.id === nId);
            if (node) {
                tree.hop1.push(node);

                // Sample hop-2 neighbors
                const hop2Neighbors = (adjacency[nId] || []).filter(
                    id => id !== selectedNode.id && !sampledHop1.includes(id)
                );
                const sampledHop2 = hop2Neighbors.slice(0, sampleSize);
                sampledHop2.forEach(h2Id => {
                    const h2Node = nodes.find(n => n.id === h2Id);
                    if (h2Node && !tree.hop2.find(n => n.id === h2Id)) {
                        tree.hop2.push({ ...h2Node, parentId: nId });
                    }
                });
            }
        });

        return tree;
    }, [selectedNode, adjacency, nodes, sampleSize]);

    // Calculate tree layout positions
    const treeLayout = useMemo(() => {
        if (!computationTree) return null;

        const centerX = width / 2;
        const centerY = height / 2;
        const hop1Radius = 100;
        const hop2Radius = 180;

        const layout = {
            center: { x: centerX, y: centerY },
            hop1: [],
            hop2: []
        };

        // Position hop-1 nodes in a circle
        computationTree.hop1.forEach((node, i) => {
            const angle = (2 * Math.PI * i) / computationTree.hop1.length - Math.PI / 2;
            layout.hop1.push({
                ...node,
                treeX: centerX + hop1Radius * Math.cos(angle),
                treeY: centerY + hop1Radius * Math.sin(angle)
            });
        });

        // Position hop-2 nodes
        computationTree.hop2.forEach((node, i) => {
            const parentIdx = layout.hop1.findIndex(n => n.id === node.parentId);
            if (parentIdx >= 0) {
                const parent = layout.hop1[parentIdx];
                const siblingCount = computationTree.hop2.filter(n => n.parentId === node.parentId).length;
                const siblingIdx = computationTree.hop2.filter(n => n.parentId === node.parentId).indexOf(node);

                const angleOffset = ((siblingIdx - (siblingCount - 1) / 2) * 0.4);
                const baseAngle = Math.atan2(parent.treeY - centerY, parent.treeX - centerX);
                const angle = baseAngle + angleOffset;

                layout.hop2.push({
                    ...node,
                    treeX: parent.treeX + 60 * Math.cos(angle),
                    treeY: parent.treeY + 60 * Math.sin(angle),
                    parentX: parent.treeX,
                    parentY: parent.treeY
                });
            }
        });

        return layout;
    }, [computationTree, width, height]);

    return (
        <div className="relative w-full h-full">
            {/* Controls */}
            <div className={`absolute top-4 right-4 z-20 p-3 rounded-xl border ${c.card} w-48`}>
                <div className={`text-xs font-medium ${c.muted} mb-2`}>Aggregation Method</div>
                <div className={`flex border rounded overflow-hidden ${c.border} mb-3`}>
                    {['mean', 'max', 'lstm'].map(method => (
                        <button
                            key={method}
                            onClick={() => setAggregationMethod(method)}
                            className={`flex-1 px-2 py-1 text-xs uppercase ${aggregationMethod === method
                                    ? isDark ? 'bg-green-600 text-white' : 'bg-green-600 text-white'
                                    : `${c.bgSolid} ${c.muted}`
                                }`}
                        >
                            {method}
                        </button>
                    ))}
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={showFlow}
                        onChange={(e) => setShowFlow(e.target.checked)}
                        className="rounded"
                    />
                    <span className={`text-xs ${c.muted}`}>Show Flow Animation</span>
                </label>

                {selectedNode && (
                    <div className={`mt-3 pt-3 border-t ${c.border}`}>
                        <div className={`text-xs ${c.muted}`}>Selected: Node {selectedNode.id}</div>
                        <div className={`text-xs ${c.muted}`}>
                            Hop-1: {computationTree?.hop1?.length || 0} nodes
                        </div>
                        <div className={`text-xs ${c.muted}`}>
                            Hop-2: {computationTree?.hop2?.length || 0} nodes
                        </div>
                    </div>
                )}
            </div>

            {/* Instructions */}
            {!selectedNode && (
                <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 text-center ${c.muted}`}>
                    <div className="text-4xl mb-2">👆</div>
                    <div className="text-sm">Click a node to see its computation tree</div>
                </div>
            )}

            {/* SVG Visualization */}
            <svg
                width="100%"
                height="100%"
                viewBox={`0 0 ${width} ${height}`}
                className="overflow-visible"
            >
                <defs>
                    <pattern id="sage-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path
                            d="M 40 0 L 0 0 0 40"
                            fill="none"
                            stroke={isDark ? '#27272a' : '#e2e8f0'}
                            strokeWidth="0.5"
                        />
                    </pattern>

                    {/* Animated flow line */}
                    <linearGradient id="flow-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={isDark ? '#22c55e' : '#16a34a'} stopOpacity="0" />
                        <stop offset="50%" stopColor={isDark ? '#22c55e' : '#16a34a'} stopOpacity="1" />
                        <stop offset="100%" stopColor={isDark ? '#22c55e' : '#16a34a'} stopOpacity="0" />
                    </linearGradient>
                </defs>

                <rect width={width} height={height} fill="url(#sage-grid)" />

                {/* Full graph (dimmed when node selected) */}
                <g opacity={selectedNode ? 0.15 : 1}>
                    {nodes.map((node) => (
                        <g
                            key={node.id}
                            transform={`translate(${node.x}, ${node.y})`}
                            className="cursor-pointer"
                            onClick={() => {
                                setSelectedNode(selectedNode?.id === node.id ? null : node);
                                onNodeClick?.(node);
                            }}
                        >
                            <circle
                                r={10}
                                fill={isDark ? '#27272a' : '#f1f5f9'}
                                stroke={isDark ? '#52525b' : '#94a3b8'}
                                strokeWidth={2}
                            />
                            <text
                                textAnchor="middle"
                                dy="0.3em"
                                fontSize={9}
                                fill={isDark ? '#a1a1aa' : '#64748b'}
                                pointerEvents="none"
                            >
                                {node.id}
                            </text>
                        </g>
                    ))}
                </g>

                {/* Computation Tree */}
                {treeLayout && (
                    <g className="computation-tree">
                        {/* Hop-2 to Hop-1 edges */}
                        {treeLayout.hop2.map((node, i) => (
                            <g key={`h2-edge-${i}`}>
                                <line
                                    x1={node.treeX}
                                    y1={node.treeY}
                                    x2={node.parentX}
                                    y2={node.parentY}
                                    stroke={isDark ? '#22c55e' : '#16a34a'}
                                    strokeWidth={2}
                                    opacity={0.5}
                                />
                                {showFlow && (
                                    <circle r={4} fill={isDark ? '#22c55e' : '#16a34a'}>
                                        <animateMotion
                                            dur="1.5s"
                                            repeatCount="indefinite"
                                            path={`M${node.treeX},${node.treeY} L${node.parentX},${node.parentY}`}
                                        />
                                    </circle>
                                )}
                            </g>
                        ))}

                        {/* Hop-1 to Center edges */}
                        {treeLayout.hop1.map((node, i) => (
                            <g key={`h1-edge-${i}`}>
                                <line
                                    x1={node.treeX}
                                    y1={node.treeY}
                                    x2={treeLayout.center.x}
                                    y2={treeLayout.center.y}
                                    stroke={isDark ? '#22c55e' : '#16a34a'}
                                    strokeWidth={3}
                                    opacity={0.7}
                                />
                                {showFlow && (
                                    <circle r={5} fill={isDark ? '#4ade80' : '#22c55e'}>
                                        <animateMotion
                                            dur="1s"
                                            repeatCount="indefinite"
                                            path={`M${node.treeX},${node.treeY} L${treeLayout.center.x},${treeLayout.center.y}`}
                                        />
                                    </circle>
                                )}
                            </g>
                        ))}

                        {/* Hop-2 nodes */}
                        {treeLayout.hop2.map((node, i) => (
                            <g key={`h2-${i}`} transform={`translate(${node.treeX}, ${node.treeY})`}>
                                <circle
                                    r={8}
                                    fill={isDark ? '#166534' : '#bbf7d0'}
                                    stroke={isDark ? '#22c55e' : '#16a34a'}
                                    strokeWidth={2}
                                />
                                <text
                                    textAnchor="middle"
                                    dy="0.3em"
                                    fontSize={8}
                                    fill={isDark ? '#fff' : '#166534'}
                                    fontWeight="bold"
                                    pointerEvents="none"
                                >
                                    {node.id}
                                </text>
                            </g>
                        ))}

                        {/* Hop-1 nodes */}
                        {treeLayout.hop1.map((node, i) => (
                            <g key={`h1-${i}`} transform={`translate(${node.treeX}, ${node.treeY})`}>
                                <circle
                                    r={12}
                                    fill={isDark ? '#15803d' : '#86efac'}
                                    stroke={isDark ? '#22c55e' : '#16a34a'}
                                    strokeWidth={2}
                                />
                                <text
                                    textAnchor="middle"
                                    dy="0.3em"
                                    fontSize={10}
                                    fill={isDark ? '#fff' : '#166534'}
                                    fontWeight="bold"
                                    pointerEvents="none"
                                >
                                    {node.id}
                                </text>
                            </g>
                        ))}

                        {/* Center node */}
                        <g transform={`translate(${treeLayout.center.x}, ${treeLayout.center.y})`}>
                            <circle
                                r={18}
                                fill={isDark ? '#22c55e' : '#4ade80'}
                                stroke={isDark ? '#4ade80' : '#16a34a'}
                                strokeWidth={3}
                            />
                            <text
                                textAnchor="middle"
                                dy="0.3em"
                                fontSize={12}
                                fill="#fff"
                                fontWeight="bold"
                                pointerEvents="none"
                            >
                                {selectedNode?.id}
                            </text>
                        </g>

                        {/* Labels */}
                        <text
                            x={treeLayout.center.x}
                            y={treeLayout.center.y + 30}
                            textAnchor="middle"
                            fontSize={10}
                            fill={isDark ? '#22c55e' : '#16a34a'}
                            fontWeight="bold"
                        >
                            Target ({aggregationMethod.toUpperCase()})
                        </text>
                    </g>
                )}
            </svg>
        </div>
    );
};

export default SAGEComputationTree;
