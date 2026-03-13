import { useMemo } from 'react';
import useThemeStyles from '../../../hooks/useThemeStyles';

/**
 * Graph Classification Visualization Component
 * 
 * Shows multiple small graphs in a grid
 * Each graph colored by its predicted class
 * Border intensity = confidence
 */
const GraphClassificationViz = ({ 
  data, 
  width = 600, 
  height = 400,
  onGraphClick
}) => {
  const { c, isDark } = useThemeStyles();

  const classColors = [
    '#ef4444', // red
    '#3b82f6', // blue
    '#22c55e', // green
    '#f59e0b', // amber
  ];

  // Demo data: 6 small graphs
  const graphs = useMemo(() => {
    if (data?.graphs?.length) return data.graphs;
    
    return Array.from({ length: 6 }, (_, i) => ({
      id: i,
      predictedClass: Math.floor(Math.random() * 4),
      confidence: 0.5 + Math.random() * 0.5,
      isChanged: Math.random() > 0.7,
      nodes: Array.from({ length: 5 + Math.floor(Math.random() * 5) }, (_, j) => ({
        id: j,
        x: 10 + Math.random() * 80,
        y: 10 + Math.random() * 60
      })),
      edges: Array.from({ length: 6 + Math.floor(Math.random() * 4) }, () => ({
        source: Math.floor(Math.random() * 8),
        target: Math.floor(Math.random() * 8)
      })).filter(e => e.source !== e.target)
    }));
  }, [data]);

  const graphWidth = 180;
  const graphHeight = 120;
  const cols = 3;

  return (
    <div className="w-full h-full p-4 overflow-auto">
      {/* Grid of graphs */}
      <div className="grid grid-cols-3 gap-4">
        {graphs.map((graph, idx) => {
          const color = classColors[graph.predictedClass % classColors.length];
          
          return (
            <div
              key={graph.id}
              className={`relative rounded-xl border-2 p-2 cursor-pointer transition-all hover:scale-105 ${
                graph.isChanged ? 'animate-pulse' : ''
              }`}
              style={{
                borderColor: color,
                backgroundColor: isDark ? `${color}10` : `${color}08`,
                boxShadow: graph.isChanged ? `0 0 20px ${color}40` : 'none'
              }}
              onClick={() => onGraphClick?.(graph)}
            >
              {/* Graph ID */}
              <div className={`absolute top-2 left-2 text-xs font-bold ${c.muted}`}>
                Graph {graph.id + 1}
              </div>
              
              {/* Confidence badge */}
              <div 
                className="absolute top-2 right-2 px-2 py-0.5 rounded text-xs font-bold"
                style={{ backgroundColor: color, color: '#fff' }}
              >
                {Math.round(graph.confidence * 100)}%
              </div>

              {/* Mini graph SVG */}
              <svg width="100%" height="80" viewBox="0 0 100 80" className="mt-4">
                {/* Edges */}
                {graph.edges.map((edge, i) => {
                  const s = graph.nodes.find(n => n.id === edge.source);
                  const t = graph.nodes.find(n => n.id === edge.target);
                  if (!s || !t) return null;
                  return (
                    <line
                      key={i}
                      x1={s.x}
                      y1={s.y}
                      x2={t.x}
                      y2={t.y}
                      stroke={isDark ? '#52525b' : '#cbd5e1'}
                      strokeWidth={1}
                    />
                  );
                })}
                
                {/* Nodes */}
                {graph.nodes.map((node) => (
                  <circle
                    key={node.id}
                    cx={node.x}
                    cy={node.y}
                    r={4}
                    fill={color}
                    opacity={0.8}
                  />
                ))}
              </svg>

              {/* Class label */}
              <div 
                className="text-center text-sm font-medium mt-1"
                style={{ color }}
              >
                Class {graph.predictedClass}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className={`mt-4 flex items-center justify-center gap-6 ${c.muted}`}>
        <span className="text-sm font-medium">Classes:</span>
        {classColors.map((color, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: color }} />
            <span className="text-sm">Class {i}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GraphClassificationViz;
