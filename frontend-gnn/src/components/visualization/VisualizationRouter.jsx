import { useMemo } from 'react';
import useThemeStyles from '../../hooks/useThemeStyles';
import SplitView from './core/SplitView';
import AnimationControls from './core/AnimationControls';
import MetricsPanel from './widgets/MetricsPanel';
import useTrainingAnimation from '../../hooks/useTrainingAnimation';

// Task-specific visualizations
import NodeClassificationViz from './task-specific/NodeClassificationViz';
import LinkPredictionViz from './task-specific/LinkPredictionViz';
import GraphClassificationViz from './task-specific/GraphClassificationViz';
import NodeRegressionViz from './task-specific/NodeRegressionViz';
import LinkRegressionViz from './task-specific/LinkRegressionViz';
import CommunityDetectionViz from './task-specific/CommunityDetectionViz';

// Model-specific overlays
import GATAttentionView from './model-specific/GATAttentionView';
import SAGEComputationTree from './model-specific/SAGEComputationTree';

/**
 * Visualization Router Component
 * Routes to correct visualization based on model × task combination
 * 
 * @param {string} modelId - 'GCN', 'GAT', 'GraphSAGE'
 * @param {string} taskId - 'node_classification', 'link_prediction', etc.
 * @param {Array} frames - Training frames (delta format)
 * @param {number} totalEpochs - Total epochs
 */
const VisualizationRouter = ({
    modelId = 'GCN',
    taskId = 'node_classification',
    frames = [],
    totalEpochs = 100,
    showEmbedding = true,
    useModelOverlay = false // Toggle to switch between task viz and model overlay
}) => {
    const { c, isDark } = useThemeStyles();

    // Animation hook
    const animation = useTrainingAnimation(frames, totalEpochs);

    // Get task-specific component
    const TaskVisualization = useMemo(() => {
        switch (taskId) {
            case 'node_classification': return NodeClassificationViz;
            case 'link_prediction': return LinkPredictionViz;
            case 'graph_classification': return GraphClassificationViz;
            case 'node_regression': return NodeRegressionViz;
            case 'link_regression': return LinkRegressionViz;
            case 'community_detection': return CommunityDetectionViz;
            default: return NodeClassificationViz;
        }
    }, [taskId]);

    // Get model-specific overlay
    const ModelOverlay = useMemo(() => {
        switch (modelId) {
            case 'GAT': return GATAttentionView;
            case 'GraphSAGE': return SAGEComputationTree;
            default: return null;
        }
    }, [modelId]);

    // Model badge color
    const modelColors = {
        'GCN': isDark ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-red-100 text-red-700 border-red-200',
        'GAT': isDark ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : 'bg-blue-100 text-blue-700 border-blue-200',
        'GraphSAGE': isDark ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-green-100 text-green-700 border-green-200',
    };

    // Task labels
    const taskLabels = {
        'node_classification': 'Node Classification',
        'link_prediction': 'Link Prediction',
        'graph_classification': 'Graph Classification',
        'node_regression': 'Node Regression',
        'link_regression': 'Link Regression',
        'community_detection': 'Community Detection',
    };

    // Embedding placeholder
    const EmbeddingPlaceholder = () => (
        <div className={`w-full h-full flex items-center justify-center ${c.muted}`}>
            <div className="text-center">
                <div className="text-4xl mb-4">📊</div>
                <div className="text-lg font-medium">Embedding Space</div>
                <div className="text-sm mt-2">t-SNE / UMAP visualization</div>
                <div className="text-xs mt-4 opacity-60">Coming in Phase 5</div>
            </div>
        </div>
    );

    return (
        <div className="space-y-4">
            {/* Header with Model & Task badges */}
            <div className="flex items-center gap-3">
                <span className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${modelColors[modelId] || modelColors['GCN']}`}>
                    {modelId}
                </span>
                <span className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${isDark ? 'bg-zinc-800 text-zinc-300 border-zinc-700' : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}>
                    {taskLabels[taskId] || taskId}
                </span>
                <span className={`ml-auto text-sm ${c.muted}`}>
                    Epoch {animation.currentEpoch + 1} / {animation.totalEpochs}
                </span>
            </div>

            {/* Split View with Visualization */}
            <SplitView
                showEmbedding={showEmbedding}
                topologyContent={
                    <div className="relative w-full h-full">
                        <TaskVisualization
                            data={animation.currentState}
                            width={600}
                            height={400}
                        />
                        {ModelOverlay && <ModelOverlay data={animation.currentState} />}
                    </div>
                }
                embeddingContent={<EmbeddingPlaceholder />}
                metricsContent={
                    <MetricsPanel
                        metrics={animation.currentState?.metrics || {
                            loss: 0.5 + Math.random() * 0.5,
                            accuracy: 0.7 + Math.random() * 0.25,
                            f1: 0.65 + Math.random() * 0.3,
                            mad: 0.4 + Math.random() * 0.5
                        }}
                        showOverSmoothingAlert={true}
                    />
                }
                controlsContent={
                    <AnimationControls
                        currentEpoch={animation.currentEpoch}
                        totalEpochs={animation.totalEpochs}
                        isPlaying={animation.isPlaying}
                        speed={animation.speed}
                        onPlay={animation.play}
                        onPause={animation.pause}
                        onTogglePlay={animation.togglePlay}
                        onFirst={animation.first}
                        onLast={animation.last}
                        onNext={animation.next}
                        onPrev={animation.prev}
                        onGoToEpoch={animation.goToEpoch}
                        onSetSpeed={animation.setSpeed}
                    />
                }
            />
        </div>
    );
};

export default VisualizationRouter;
