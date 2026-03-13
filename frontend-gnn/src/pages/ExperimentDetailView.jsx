import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    ArrowLeft, Play, Download, Share2, Settings2, Clock, Target,
    TrendingDown, Layers, BarChart3, Eye
} from 'lucide-react';
import useThemeStyles from '../hooks/useThemeStyles';
import useStore from '../store/useStore';
import { VisualizationRouter } from '../components/visualization';
import CountUp from '../components/ui/CountUp';

/**
 * Experiment Detail View
 * 
 * Shows detailed results for a completed training experiment
 * with model × task specific visualization
 */
const ExperimentDetailView = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const { c, isDark } = useThemeStyles();
    const { getProjectById } = useStore();

    // Find project by ID
    const project = useMemo(() => {
        return getProjectById(projectId);
    }, [getProjectById, projectId]);

    // Mock project data if not found (for demo)
    const demoProject = useMemo(() => ({
        id: projectId || 'demo',
        name: 'Demo Experiment',
        modelId: 'GCN',
        taskId: 'node_classification',
        status: 'completed',
        createdAt: new Date().toISOString(),
        config: {
            epochs: 100,
            learningRate: 0.01,
            hiddenDim: 64,
            dropout: 0.5
        },
        results: {
            finalAccuracy: 0.92,
            finalLoss: 0.23,
            f1Score: 0.89,
            trainingTime: '2m 34s',
            frames: [] // Training frames for animation
        }
    }), [projectId]);

    const currentProject = project || demoProject;

    // Model labels
    const modelLabels = {
        'GCN': { name: 'Graph Convolutional Network', color: isDark ? 'text-red-400' : 'text-red-600' },
        'GAT': { name: 'Graph Attention Network', color: isDark ? 'text-blue-400' : 'text-blue-600' },
        'GraphSAGE': { name: 'Sample & Aggregate', color: isDark ? 'text-green-400' : 'text-green-600' },
    };

    const taskLabels = {
        'node_classification': 'Phân loại nút',
        'link_prediction': 'Dự đoán liên kết',
        'graph_classification': 'Phân loại đồ thị',
        'node_regression': 'Hồi quy nút',
        'link_regression': 'Hồi quy liên kết',
        'community_detection': 'Phát hiện cộng đồng',
    };

    return (
        <div className="relative z-10 min-h-screen">
            {/* Header */}
            <div className={`${c.header} border-b sticky top-0 z-40 backdrop-blur-md`}>
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => navigate(-1)}
                                className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-zinc-800' : 'hover:bg-slate-100'}`}
                            >
                                <ArrowLeft size={20} className={c.muted} />
                            </button>
                            <div>
                                <h1 className={`text-xl font-bold ${c.title}`}>{currentProject.name}</h1>
                                <div className="flex items-center gap-3 mt-1">
                                    <span className={`text-sm font-medium ${modelLabels[currentProject.modelId]?.color || c.muted}`}>
                                        {currentProject.modelId}
                                    </span>
                                    <span className={`text-xs ${c.muted}`}>•</span>
                                    <span className={`text-sm ${c.subtitle}`}>
                                        {taskLabels[currentProject.taskId] || currentProject.taskId}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <button className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${isDark ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                }`}>
                                <Download size={16} /> Xuất
                            </button>
                            <button className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${isDark ? 'bg-violet-600 hover:bg-violet-700 text-white' : 'bg-red-600 hover:bg-red-700 text-white'
                                }`}>
                                <Share2 size={16} /> Chia sẻ
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Stats Row */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                    <div className={`rounded-xl border p-4 ${c.card}`}>
                        <div className={`flex items-center gap-2 mb-2 ${c.muted}`}>
                            <Target size={16} />
                            <span className="text-xs uppercase">Độ chính xác</span>
                        </div>
                        <div className={`text-2xl font-bold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                            <CountUp end={currentProject.results?.finalAccuracy * 100 || 92} duration={1000} decimals={1} />%
                        </div>
                    </div>

                    <div className={`rounded-xl border p-4 ${c.card}`}>
                        <div className={`flex items-center gap-2 mb-2 ${c.muted}`}>
                            <TrendingDown size={16} />
                            <span className="text-xs uppercase">Loss</span>
                        </div>
                        <div className={`text-2xl font-bold ${c.title}`}>
                            <CountUp end={currentProject.results?.finalLoss || 0.23} duration={1000} decimals={4} />
                        </div>
                    </div>

                    <div className={`rounded-xl border p-4 ${c.card}`}>
                        <div className={`flex items-center gap-2 mb-2 ${c.muted}`}>
                            <BarChart3 size={16} />
                            <span className="text-xs uppercase">F1 Score</span>
                        </div>
                        <div className={`text-2xl font-bold ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                            <CountUp end={currentProject.results?.f1Score * 100 || 89} duration={1000} decimals={1} />%
                        </div>
                    </div>

                    <div className={`rounded-xl border p-4 ${c.card}`}>
                        <div className={`flex items-center gap-2 mb-2 ${c.muted}`}>
                            <Layers size={16} />
                            <span className="text-xs uppercase">Epochs</span>
                        </div>
                        <div className={`text-2xl font-bold ${c.title}`}>
                            {currentProject.config?.epochs || 100}
                        </div>
                    </div>

                    <div className={`rounded-xl border p-4 ${c.card}`}>
                        <div className={`flex items-center gap-2 mb-2 ${c.muted}`}>
                            <Clock size={16} />
                            <span className="text-xs uppercase">Thời gian</span>
                        </div>
                        <div className={`text-2xl font-bold ${c.title}`}>
                            {currentProject.results?.trainingTime || '2m 34s'}
                        </div>
                    </div>
                </div>

                {/* Main Visualization */}
                <div className={`rounded-2xl border p-6 ${c.card}`}>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <Eye size={20} className={c.primary} />
                            <h2 className={`text-lg font-bold ${c.title}`}>Trực quan hóa Training</h2>
                        </div>
                        <div className={`text-sm ${c.muted}`}>
                            Sử dụng controls để phát lại quá trình training
                        </div>
                    </div>

                    <VisualizationRouter
                        modelId={currentProject.modelId}
                        taskId={currentProject.taskId}
                        frames={currentProject.results?.frames || []}
                        totalEpochs={currentProject.config?.epochs || 100}
                        showEmbedding={true}
                    />
                </div>

                {/* Configuration Panel */}
                <div className={`mt-8 rounded-2xl border p-6 ${c.card}`}>
                    <div className="flex items-center gap-2 mb-4">
                        <Settings2 size={20} className={c.primary} />
                        <h2 className={`text-lg font-bold ${c.title}`}>Cấu hình thử nghiệm</h2>
                    </div>

                    <div className="grid md:grid-cols-4 gap-6">
                        <div>
                            <div className={`text-sm ${c.muted} mb-1`}>Mô hình</div>
                            <div className={`font-medium ${c.title}`}>{currentProject.modelId}</div>
                            <div className={`text-xs ${c.muted}`}>{modelLabels[currentProject.modelId]?.name}</div>
                        </div>
                        <div>
                            <div className={`text-sm ${c.muted} mb-1`}>Tác vụ</div>
                            <div className={`font-medium ${c.title}`}>{taskLabels[currentProject.taskId]}</div>
                        </div>
                        <div>
                            <div className={`text-sm ${c.muted} mb-1`}>Learning Rate</div>
                            <div className={`font-medium ${c.title}`}>{currentProject.config?.learningRate || 0.01}</div>
                        </div>
                        <div>
                            <div className={`text-sm ${c.muted} mb-1`}>Hidden Dim</div>
                            <div className={`font-medium ${c.title}`}>{currentProject.config?.hiddenDim || 64}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExperimentDetailView;
