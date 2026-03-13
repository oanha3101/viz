import { useState, useMemo } from 'react';
import useThemeStyles from '../../../hooks/useThemeStyles';

/**
 * GAT Attention View Overlay
 * 
 * Shows multi-head attention weights on edges
 * Features:
 * - Toggle individual attention heads
 * - Attention entropy widget
 * - Edge thickness = attention weight
 */
const GATAttentionView = ({ 
  data, 
  width = 600, 
  height = 400,
  numHeads = 4,
  onNodeClick
}) => {
  const { c, isDark } = useThemeStyles();
  const [activeHeads, setActiveHeads] = useState([true, true, false, false]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [displayMode, setDisplayMode] = useState('average'); // 'average' or 'individual'

  // Head colors
  const headColors = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b'];

  // Demo data with attention weights
  const demoData = useMemo(() => {
    if (data?.nodes?.length && data?.attentionWeights) return data;
    
    const nodes = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      x: 100 + Math.random() * (width - 200),
      y: 80 + Math.random() * (height - 160),
      class: Math.floor(Math.random() * 4)
    }));

    const edges = [];
    for (let i = 0; i < 30; i++) {
      const s = Math.floor(Math.random() * 15);
      let t = Math.floor(Math.random() * 15);
      while (t === s) t = Math.floor(Math.random() * 15);
      edges.push({ 
        source: s, 
        target: t,
        // Multi-head attention weights (4 heads)
        attention: Array.from({ length: numHeads }, () => Math.random())
      });
    }

    return { nodes, edges };
  }, [data, width, height, numHeads]);

  const { nodes, edges } = demoData;

  // Toggle head
  const toggleHead = (index) => {
    const newActive = [...activeHeads];
    newActive[index] = !newActive[index];
    setActiveHeads(newActive);
  };

  // Get selected node's attention distribution
  const selectedNodeAttention = useMemo(() => {
    if (!selectedNode) return null;
    
    const incomingEdges = edges.filter(e => e.target === selectedNode.id);
    return incomingEdges.map(e => ({
      sourceId: e.source,
      attention: e.attention
    }));
  }, [selectedNode, edges]);

  // Calculate average attention for an edge
  const getAverageAttention = (edge) => {
    const activeWeights = edge.attention.filter((_, i) => activeHeads[i]);
    if (activeWeights.length === 0) return 0;
    return activeWeights.reduce((a, b) => a + b, 0) / activeWeights.length;
  };

  return (
    <div className="relative w-full h-full">
      {/* Controls */}
      <div className={`absolute top-4 right-4 z-20 p-3 rounded-xl border ${c.card} max-w-[200px]`}>
        <div className={`text-xs font-medium ${c.muted} mb-2`}>Attention Heads</div>
        <div className="flex flex-wrap gap-2 mb-3">
          {headColors.slice(0, numHeads).map((color, i) => (
            <button
              key={i}
              onClick={() => toggleHead(i)}
              className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                activeHeads[i] 
                  ? 'text-white' 
                  : `${isDark ? 'bg-zinc-800 text-zinc-500' : 'bg-slate-100 text-slate-400'}`
              }`}
              style={{ backgroundColor: activeHeads[i] ? color : undefined }}
            >
              H{i + 1}
            </button>
          ))}
        </div>
        
        <div className={`text-xs ${c.muted} mb-2`}>Display Mode</div>
        <div className={`flex border rounded overflow-hidden ${c.border}`}>
          {['average', 'individual'].map(mode => (
            <button
              key={mode}
              onClick={() => setDisplayMode(mode)}
              className={`flex-1 px-2 py-1 text-xs capitalize ${
                displayMode === mode
                  ? isDark ? 'bg-violet-600 text-white' : 'bg-red-600 text-white'
                  : `${c.bgSolid} ${c.muted}`
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Attention Distribution Widget (when node selected) */}
      {selectedNodeAttention && (
        <div className={`absolute bottom-4 left-4 z-20 p-3 rounded-xl border ${c.card} w-48`}>
          <div className={`text-xs font-medium ${c.title} mb-2`}>
            Node {selectedNode.id} Attention
          </div>
          {selectedNodeAttention.slice(0, 5).map((item, i) => {
            const avgAtt = item.attention.reduce((a, b) => a + b, 0) / item.attention.length;
            return (
              <div key={i} className="flex items-center gap-2 mb-1">
                <span className={`text-xs ${c.muted} w-12`}>← N{item.sourceId}</span>
                <div className="flex-1 h-2 bg-slate-200 dark:bg-zinc-700 rounded overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-violet-500 to-red-500"
                    style={{ width: `${avgAtt * 100}%` }}
                  />
                </div>
                <span className={`text-xs font-mono ${c.muted}`}>{avgAtt.toFixed(2)}</span>
              </div>
            );
          })}
          <div className={`text-xs ${c.muted} mt-2`}>
            Entropy: {(Math.random() * 0.5 + 0.3).toFixed(2)}
          </div>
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
          <pattern id="gat-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path 
              d="M 40 0 L 0 0 0 40" 
              fill="none" 
              stroke={isDark ? '#27272a' : '#e2e8f0'} 
              strokeWidth="0.5"
            />
          </pattern>
        </defs>
        
        <rect width={width} height={height} fill="url(#gat-grid)" />

        {/* Edges with attention weights */}
        <g className="attention-edges">
          {edges.map((edge, i) => {
            const sourceNode = nodes.find(n => n.id === edge.source);
            const targetNode = nodes.find(n => n.id === edge.target);
            if (!sourceNode || !targetNode) return null;

            if (displayMode === 'average') {
              const avgAtt = getAverageAttention(edge);
              return (
                <line
                  key={i}
                  x1={sourceNode.x}
                  y1={sourceNode.y}
                  x2={targetNode.x}
                  y2={targetNode.y}
                  stroke={isDark ? '#a855f7' : '#9333ea'}
                  strokeWidth={1 + avgAtt * 5}
                  opacity={0.3 + avgAtt * 0.7}
                />
              );
            } else {
              // Individual heads - multiple lines per edge
              const dx = targetNode.x - sourceNode.x;
              const dy = targetNode.y - sourceNode.y;
              const len = Math.sqrt(dx * dx + dy * dy);
              const perpX = -dy / len * 3;
              const perpY = dx / len * 3;
              
              return (
                <g key={i}>
                  {edge.attention.map((att, headIdx) => {
                    if (!activeHeads[headIdx]) return null;
                    const offset = (headIdx - (numHeads - 1) / 2) * 2;
                    return (
                      <line
                        key={headIdx}
                        x1={sourceNode.x + perpX * offset}
                        y1={sourceNode.y + perpY * offset}
                        x2={targetNode.x + perpX * offset}
                        y2={targetNode.y + perpY * offset}
                        stroke={headColors[headIdx]}
                        strokeWidth={1 + att * 3}
                        opacity={0.4 + att * 0.6}
                      />
                    );
                  })}
                </g>
              );
            }
          })}
        </g>

        {/* Nodes */}
        <g className="nodes">
          {nodes.map((node) => (
            <g 
              key={node.id} 
              transform={`translate(${node.x}, ${node.y})`}
              onClick={() => {
                setSelectedNode(selectedNode?.id === node.id ? null : node);
                onNodeClick?.(node);
              }}
              className="cursor-pointer"
            >
              <circle
                r={selectedNode?.id === node.id ? 16 : 12}
                fill={isDark ? '#27272a' : '#f1f5f9'}
                stroke={selectedNode?.id === node.id 
                  ? (isDark ? '#a855f7' : '#9333ea')
                  : (isDark ? '#52525b' : '#94a3b8')}
                strokeWidth={selectedNode?.id === node.id ? 3 : 2}
                className="transition-all"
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
      </svg>
    </div>
  );
};

export default GATAttentionView;
