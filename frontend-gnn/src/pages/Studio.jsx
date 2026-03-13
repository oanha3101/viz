import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Upload, Settings, Play, Pause, Square, BarChart3, Network, Layers, Cpu,
    ChevronRight, Clock, TrendingDown, TrendingUp, Eye, Download,
    CheckCircle, AlertCircle, Loader2, SkipForward, SkipBack, Database
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter, Cell } from 'recharts';
import FileUploader from '../components/ui/FileUploader';
import useStore from '../store/useStore';
import useThemeStyles from '../hooks/useThemeStyles';
import { generateMockLogs } from '../data/mockData';
import { generateDemoGraph, DEMO_DATASETS } from '../data/demoGraphData';
import { VisualizationRouter } from '../components/visualization';

const Studio = () => {
    const navigate = useNavigate();
    const { training, startTraining, updateTraining, stopTraining, createProject, createExperiment, user } = useStore();
    const intervalRef = useRef(null);
    const { c: themeC, isDark } = useThemeStyles();

    const c = {
        ...themeC,
        iconBg: isDark
            ? 'bg-violet-500/20 shadow-[0_0_15px_rgba(139,92,246,0.3)]'
            : 'bg-red-100',
        // Cyan accent for variety
        cyanGlow: isDark ? 'text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]' : 'text-blue-600',
    };

    // Workflow step
    const [currentStep, setCurrentStep] = useState(1);

    // Data upload state
    const [nodesData, setNodesData] = useState(null);
    const [edgesData, setEdgesData] = useState(null);
    const [selectedDataset, setSelectedDataset] = useState(null);
    const [projectName, setProjectName] = useState('');

    // Configuration state
    const [config, setConfig] = useState({
        model: 'GCN',
        task: 'node_classification',
        epochs: 100,
        learningRate: 0.01,
        hiddenDim: 64,
        dropout: 0.5
    });

    // Training state
    const [isTraining, setIsTraining] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [chartData, setChartData] = useState([]);
    const [epochSnapshots, setEpochSnapshots] = useState([]);
    const [viewingEpoch, setViewingEpoch] = useState(0);
    const [currentEpoch, setCurrentEpoch] = useState(0);

    // Models data - theme aware colors
    const models = [
        { id: 'GCN', name: 'GCN', desc: 'Graph Convolutional Network', icon: Network, color: isDark ? '#8B5CF6' : '#dc2626' },
        { id: 'GAT', name: 'GAT', desc: 'Graph Attention Network', icon: Layers, color: isDark ? '#22D3EE' : '#2563eb' },
        { id: 'GraphSAGE', name: 'GraphSAGE', desc: 'Sample & Aggregate', icon: Cpu, color: '#059669' },
    ];

    const tasks = [
        { id: 'node_classification', name: 'Phân loại nút', desc: 'Phân loại nút vào các danh mục', num: '01' },
        { id: 'link_prediction', name: 'Dự đoán liên kết', desc: 'Dự đoán các cạnh mới giữa các nút', num: '02' },
        { id: 'graph_classification', name: 'Phân loại đồ thị', desc: 'Phân loại toàn bộ đồ thị', num: '03' },
        { id: 'node_regression', name: 'Hồi quy nút', desc: 'Dự đoán giá trị liên tục cho nút', num: '04' },
        { id: 'link_regression', name: 'Hồi quy liên kết', desc: 'Dự đoán trọng số cạnh', num: '05' },
        { id: 'community_detection', name: 'Phát hiện cộng đồng', desc: 'Khám phá các cụm nút', num: '06' },
    ];


    // Workflow steps definition
    const steps = [
        { num: 1, title: 'Tải dữ liệu', icon: Upload },
        { num: 2, title: 'Cấu hình', icon: Settings },
        { num: 3, title: 'Huấn luyện & Trực quan', icon: Play },
        { num: 4, title: 'Kết quả', icon: BarChart3 },
    ];

    // Generate mock graph nodes for visualization
    const generateGraphNodes = (epoch, totalEpochs) => {
        const numNodes = nodesData?.rows?.length || 10;
        const progress = epoch / totalEpochs;

        return Array.from({ length: Math.min(numNodes, 20) }, (_, i) => ({
            id: i,
            x: 50 + 150 * Math.cos((i / Math.min(numNodes, 20)) * 2 * Math.PI + progress * 0.5),
            y: 100 + 80 * Math.sin((i / Math.min(numNodes, 20)) * 2 * Math.PI + progress * 0.5),
            class: Math.floor(Math.random() * 3),
            confidence: 0.3 + progress * 0.6 + Math.random() * 0.1,
            prediction: Math.floor(Math.random() * 3),
            embedding: Array.from({ length: 4 }, () => (Math.random() - 0.5) * 2)
        }));
    };

    // Simulated training loop
    useEffect(() => {
        if (isTraining && !isPaused && currentStep === 3) {
            intervalRef.current = setInterval(() => {
                setCurrentEpoch(prev => {
                    const next = prev + 1;

                    if (next >= config.epochs) {
                        setIsTraining(false);
                        clearInterval(intervalRef.current);
                        setCurrentStep(4);
                        return prev;
                    }

                    const mockLog = generateMockLogs(next, config.epochs, config.task);

                    // Save snapshot every 10 epochs
                    if (next % 10 === 0 || next === 1) {
                        setEpochSnapshots(prev => [...prev, {
                            epoch: next,
                            loss: mockLog.loss,
                            accuracy: mockLog.accuracy,
                            nodes: generateGraphNodes(next, config.epochs)
                        }]);
                    }

                    setChartData(prev => [...prev, {
                        epoch: next,
                        trainLoss: mockLog.trainLoss,
                        valLoss: mockLog.valLoss,
                        trainAcc: mockLog.trainAcc,
                        valAcc: mockLog.valAcc
                    }].slice(-100));

                    setViewingEpoch(next);
                    return next;
                });
            }, 80);
        }

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isTraining, isPaused, currentStep, config.epochs, config.task]);

    const handleStartTraining = () => {
        setIsTraining(true);
        setIsPaused(false);
        setCurrentEpoch(0);
        setChartData([]);
        setEpochSnapshots([]);
        setCurrentStep(3);
        startTraining({
            ...config,
            totalEpochs: config.epochs
        });
    };

    const handlePauseResume = () => {
        setIsPaused(!isPaused);
    };

    const handleStop = () => {
        setIsTraining(false);
        setIsPaused(false);
        if (intervalRef.current) clearInterval(intervalRef.current);
        setCurrentStep(4);
    };

    // Load demo data for testing
    const handleLoadDemoData = (datasetKey = 'karate') => {
        const dataset = DEMO_DATASETS[datasetKey];
        const demoGraph = generateDemoGraph(dataset?.nodes || 30, 4);
        setNodesData(demoGraph.nodes);
        setEdgesData(demoGraph.edges);
        setSelectedDataset(datasetKey); // Track which dataset is selected
    };

    const canProceedToStep2 = nodesData && edgesData;
    const canProceedToStep3 = canProceedToStep2 && config.model && config.task;

    // Colors for embedding visualization - theme aware
    const classColors = isDark
        ? ['#8B5CF6', '#22D3EE', '#22c55e']
        : ['#dc2626', '#2563eb', '#059669'];

    // Get current snapshot for epoch viewer
    const getCurrentSnapshot = () => {
        if (epochSnapshots.length === 0) return null;
        const snapshotEpoch = Math.floor(viewingEpoch / 10) * 10 || 1;
        return epochSnapshots.find(s => s.epoch === snapshotEpoch) || epochSnapshots[epochSnapshots.length - 1];
    };

    // Handle save and navigate
    const handleSaveAndNavigate = () => {
        // 1. Create Project
        const timestamp = new Date().toISOString();
        const defaultName = selectedDataset 
            ? `Huấn luyện ${DEMO_DATASETS[selectedDataset]?.name || 'Demo'} với ${config.model}`
            : `Huấn luyện ${config.model} - ${new Date().toLocaleTimeString()}`;
            
        const finalProjectName = projectName.trim() || defaultName;
            
        const newProject = createProject({
            name: finalProjectName,
            description: `Thử nghiệm mô hình ${config.model} trên tác vụ ${tasks.find(t => t.id === config.task)?.name}`,
            taskId: config.task,
            modelId: config.model,
            status: 'Hoàn thành',
            isPublic: false,
            nodes: nodesData?.length || 0,
            edges: edgesData?.length || 0,
            features: 128,
            classes: 3,
            accuracy: chartData[chartData.length - 1]?.valAcc * 100 || 0,
            loss: chartData[chartData.length - 1]?.valLoss || 0,
            f1Score: 0.85,
            trainingTime: '1m 20s',
            epochs: currentEpoch,
            learningRate: config.learningRate,
            hiddenDim: config.hiddenDim,
            createdAt: timestamp,
            updatedAt: timestamp,
            completedAt: timestamp
        });

        if (newProject) {
            // 2. Create Experiment (Optional - linked to project)
            createExperiment({
                projectId: newProject.id,
                name: `Run 1 - ${config.model}`,
                description: 'Initial run',
                modelId: config.model,
                taskId: config.task,
                hyperparameters: config,
                accuracy: newProject.accuracy,
                loss: newProject.loss,
                epochs: currentEpoch,
                status: 'completed',
                createdAt: timestamp,
                completedAt: timestamp
            });

            // 3. Navigate
            navigate(`/experiment/${newProject.id}`);
        }
    };

    return (
        <div className="relative z-10">
            {/* Header */}
            <div className={`${c.header} border-b sticky top-0 z-40 backdrop-blur-md`}>
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className={`text-2xl font-bold ${c.title}`}>Studio huấn luyện</h1>
                            <p className={`text-sm ${c.subtitle}`}>Tải dữ liệu, cấu hình và huấn luyện mô hình GNN của bạn</p>
                        </div>

                        {/* Progress Steps */}
                        <div className="flex items-center gap-2">
                            {steps.map((step, idx) => {
                                const Icon = step.icon;
                                const isActive = currentStep === step.num;
                                const isCompleted = currentStep > step.num;
                                return (
                                    <div key={step.num} className="flex items-center">
                                        <button
                                            onClick={() => step.num < currentStep && setCurrentStep(step.num)}
                                            disabled={step.num > currentStep}
                                            className={`
                                                flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all
                                                ${isActive ? `${c.primaryBg} text-white shadow-lg ${c.primaryShadow}` : ''}
                                                ${isCompleted ? (isDark ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-700') : ''}
                                                ${!isActive && !isCompleted ? c.stepInactive : ''}
                                            `}
                                        >
                                            {isCompleted ? (
                                                <CheckCircle size={16} />
                                            ) : (
                                                <Icon size={16} />
                                            )}
                                            <span className="hidden md:inline">{step.title}</span>
                                        </button>
                                        {idx < steps.length - 1 && (
                                            <ChevronRight size={16} className={c.muted + " mx-1"} />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Step 1: Upload Data */}
                {currentStep === 1 && (
                    <div className="space-y-8">
                        <div>
                            <h2 className={`text-xl font-bold ${c.title} mb-2`}>Tải dữ liệu & Đặt tên</h2>
                            <p className={c.subtitle}>Đặt tên cho dự án và tải lên dữ liệu đồ thị của bạn</p>
                        </div>

                        {/* Project Name Input */}
                        <div className="space-y-2">
                             <label className={`block text-xs font-bold uppercase tracking-wider ${c.muted}`}>
                                 Tên dự án (Tùy chọn)
                             </label>
                             <input
                                 type="text"
                                 value={projectName}
                                 onChange={(e) => setProjectName(e.target.value)}
                                 className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 transition-all border ${c.input}`}
                                 placeholder="Ví dụ: Phân loại mạng xã hội..."
                             />
                        </div>

                        {/* Demo Data Section */}
                        <div className={`rounded-2xl border p-6 ${c.card}`}>
                            <div className="flex items-center gap-3 mb-4">
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isDark ? 'bg-green-500/20' : 'bg-green-100'}`}>
                                    <Database size={20} className={isDark ? 'text-green-400' : 'text-green-600'} />
                                </div>
                                <div>
                                    <h3 className={`font-semibold ${c.text}`}>Sử dụng dữ liệu demo</h3>
                                    <p className={`text-sm ${c.muted}`}>Chọn một dataset có sẵn để test nhanh</p>
                                </div>
                            </div>
                            <div className="grid md:grid-cols-3 gap-4">
                                {Object.entries(DEMO_DATASETS).map(([key, dataset]) => {
                                    const isSelected = selectedDataset === key;
                                    return (
                                        <button
                                            key={key}
                                            onClick={() => handleLoadDemoData(key)}
                                            className={`p-4 rounded-xl text-left transition-all duration-300 border-2 relative ${
                                                isSelected
                                                    ? isDark 
                                                        ? 'border-green-400 bg-green-500/20 shadow-[0_0_30px_rgba(34,197,94,0.4)]' 
                                                        : 'border-green-500 bg-green-100 shadow-lg'
                                                    : isDark 
                                                        ? 'border-green-500/30 bg-green-500/10 hover:border-green-500/60 hover:shadow-[0_0_20px_rgba(34,197,94,0.2)]' 
                                                        : 'border-green-200 bg-green-50 hover:border-green-400'
                                            }`}
                                        >
                                            {isSelected && (
                                                <div className="absolute top-2 right-2">
                                                    <CheckCircle size={18} className={isDark ? 'text-green-400' : 'text-green-600'} />
                                                </div>
                                            )}
                                            <div className={`font-semibold ${isSelected 
                                                ? (isDark ? 'text-green-300' : 'text-green-700') 
                                                : (isDark ? 'text-green-400' : 'text-green-600')}`}>
                                                {dataset.name}
                                            </div>
                                            <div className={`text-xs ${c.muted} mt-1`}>{dataset.description}</div>
                                            <div className={`text-xs mt-2 ${isSelected 
                                                ? (isDark ? 'text-green-400' : 'text-green-700') 
                                                : c.muted}`}>
                                                {dataset.nodes} nodes • {dataset.edges} edges
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Divider */}
                        <div className="flex items-center gap-4">
                            <div className={`flex-1 h-px ${isDark ? 'bg-zinc-700' : 'bg-slate-200'}`} />
                            <span className={`text-sm ${c.muted}`}>hoặc tải lên dữ liệu của bạn</span>
                            <div className={`flex-1 h-px ${isDark ? 'bg-zinc-700' : 'bg-slate-200'}`} />
                        </div>

                        <div className="grid md:grid-cols-2 gap-8">
                            <div className={`rounded-2xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover}`}>
                                <FileUploader
                                    label="Tệp nút (Nodes)"
                                    description="CSV với các cột: id, features..., label (tùy chọn)"
                                    onFileSelect={(file, data) => setNodesData(data)}
                                />
                            </div>

                            <div className={`rounded-2xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover}`}>
                                <FileUploader
                                    label="Tệp cạnh (Edges)"
                                    description="CSV với các cột: source, target, weight (tùy chọn)"
                                    onFileSelect={(file, data) => setEdgesData(data)}
                                />
                            </div>
                        </div>

                        {/* Data Summary */}
                        {(nodesData || edgesData) && (
                            <div className={`rounded-2xl border p-6 ${c.card}`}>
                                <h3 className={`font-semibold ${c.text} mb-4`}>Tóm tắt dữ liệu</h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className={`rounded-xl p-4 ${c.inputBg}`}>
                                        <div className={`text-3xl font-bold ${c.primary}`}>
                                            {nodesData?.rows?.length || 0}
                                        </div>
                                        <div className={`text-sm ${c.subtitle}`}>Nút (Nodes)</div>
                                    </div>
                                    <div className={`rounded-xl p-4 ${c.inputBg}`}>
                                        <div className={`text-3xl font-bold ${isDark ? 'text-cyan-400' : 'text-blue-600'}`}>
                                            {edgesData?.rows?.length || 0}
                                        </div>
                                        <div className={`text-sm ${c.subtitle}`}>Cạnh (Edges)</div>
                                    </div>
                                    <div className={`rounded-xl p-4 ${c.inputBg}`}>
                                        <div className="text-3xl font-bold text-green-500">
                                            {nodesData?.headers?.length - 1 || 0}
                                        </div>
                                        <div className={`text-sm ${c.subtitle}`}>Đặc trưng</div>
                                    </div>
                                    <div className={`rounded-xl p-4 ${c.inputBg}`}>
                                        <div className={`text-3xl font-bold ${isDark ? 'text-fuchsia-400' : 'text-purple-600'}`}>
                                            {nodesData?.headers?.includes('label') ? '✓' : '✗'}
                                        </div>
                                        <div className={`text-sm ${c.subtitle}`}>Có nhãn</div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end">
                            <button
                                onClick={() => setCurrentStep(2)}
                                disabled={!canProceedToStep2}
                                className={`
                                    inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all
                                    ${canProceedToStep2
                                        ? `${c.primaryBg} ${c.primaryBgHover} text-white shadow-lg ${c.primaryShadow}`
                                        : isDark ? 'bg-[#252532] text-zinc-500 cursor-not-allowed' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}
                                `}
                            >
                                Tiếp tục đến cấu hình <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 2: Configure */}
                {currentStep === 2 && (
                    <div className="space-y-8">
                        <div>
                            <h2 className={`text-xl font-bold ${c.title} mb-2`}>Cấu hình thử nghiệm</h2>
                            <p className={c.subtitle}>Chọn kiến trúc mô hình, loại tác vụ và siêu tham số</p>
                        </div>

                        <div className="grid lg:grid-cols-3 gap-8">
                            {/* Model Selection */}
                            <div className={`lg:col-span-2 rounded-2xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover}`}>
                                <h3 className={`font-semibold ${c.text} mb-4`}>Chọn kiến trúc mô hình</h3>
                                <div className="grid md:grid-cols-3 gap-4">
                                    {models.map((model) => {
                                        const Icon = model.icon;
                                        const isSelected = config.model === model.id;
                                        return (
                                            <button
                                                key={model.id}
                                                onClick={() => setConfig({ ...config, model: model.id })}
                                                className={`
                                                    p-6 rounded-xl text-left transition-all duration-300 border-2
                                                    ${isSelected
                                                        ? isDark
                                                            ? 'border-violet-400 bg-violet-500/20 shadow-[0_0_25px_rgba(139,92,246,0.3)]'
                                                            : 'border-red-500 bg-red-50'
                                                        : isDark
                                                            ? 'border-violet-500/20 bg-[#12121A]/50 hover:border-violet-400/50 hover:bg-violet-500/10 hover:shadow-[0_0_20px_rgba(139,92,246,0.2)]'
                                                            : 'border-slate-200 hover:border-red-200'}
                                                `}
                                            >
                                                <div
                                                    className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 ${isSelected && isDark ? 'shadow-[0_0_20px_rgba(139,92,246,0.5)]' : ''}`}
                                                    style={{ backgroundColor: `${model.color}25` }}
                                                >
                                                    <Icon size={24} style={{ color: model.color }} />
                                                </div>
                                                <div className={`font-bold ${c.text} mb-1`}>{model.name}</div>
                                                <div className={`text-xs ${c.muted}`}>{model.desc}</div>
                                                {isSelected && (
                                                    <div className={`mt-3 inline-flex items-center gap-1 text-xs font-medium ${isDark ? 'text-violet-300' : 'text-red-600'}`}>
                                                        <CheckCircle size={14} /> Đã chọn
                                                    </div>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Task Selection */}
                                <h3 className={`font-semibold ${c.text} mt-8 mb-4`}>Chọn loại tác vụ</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    {tasks.map((task) => {
                                        const isSelected = config.task === task.id;
                                        return (
                                            <button
                                                key={task.id}
                                                onClick={() => setConfig({ ...config, task: task.id })}
                                                className={`
                                                    flex items-center gap-4 p-4 rounded-xl text-left transition-all duration-300 border-2
                                                    ${isSelected
                                                        ? isDark
                                                            ? 'border-cyan-400/60 bg-cyan-500/10 shadow-[0_0_20px_rgba(34,211,238,0.2)]'
                                                            : 'border-red-500 bg-red-50'
                                                        : isDark
                                                            ? 'border-violet-500/20 bg-[#12121A]/50 hover:border-cyan-400/40 hover:shadow-[0_0_15px_rgba(34,211,238,0.15)]'
                                                            : 'border-slate-200 hover:border-red-200 bg-white'}
                                                `}
                                            >
                                                <div className={`
                                                    w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm transition-all duration-300
                                                    ${isSelected
                                                        ? isDark
                                                            ? 'bg-gradient-to-br from-cyan-500 to-cyan-600 text-white shadow-[0_0_15px_rgba(34,211,238,0.5)]'
                                                            : 'bg-red-600 text-white'
                                                        : isDark
                                                            ? 'bg-violet-500/20 text-violet-300'
                                                            : 'bg-slate-100 text-slate-500'}
                                                `}>
                                                    {task.num}
                                                </div>
                                                <div className="flex-1">
                                                    <div className={`font-semibold ${isSelected ? (isDark ? 'text-cyan-300' : 'text-red-600') : c.text}`}>
                                                        {task.name}
                                                    </div>
                                                    <div className={`text-xs ${c.muted}`}>{task.desc}</div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>


                            {/* Hyperparameters */}
                            <div className={`rounded-2xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover}`}>
                                <h3 className={`font-semibold ${c.text} mb-4 flex items-center gap-2`}>
                                    <Settings size={18} className={c.primary} />
                                    Siêu tham số
                                </h3>
                                <div className="space-y-6">
                                    {/* Epochs */}
                                    <div>
                                        <label className={`flex justify-between text-sm font-medium ${c.text} mb-2`}>
                                            <span>Số vòng lặp (Epochs)</span>
                                            <span className={c.primary}>{config.epochs}</span>
                                        </label>
                                        <input
                                            type="range"
                                            min="50"
                                            max="500"
                                            step="50"
                                            value={config.epochs}
                                            onChange={(e) => setConfig({ ...config, epochs: parseInt(e.target.value) })}
                                            className={`w-full ${c.accent}`}
                                        />
                                    </div>

                                    {/* Learning Rate */}
                                    <div>
                                        <label className={`flex justify-between text-sm font-medium ${c.text} mb-2`}>
                                            <span>Tốc độ học (Learning Rate)</span>
                                            <span className={c.primary}>{config.learningRate}</span>
                                        </label>
                                        <input
                                            type="range"
                                            min="0.001"
                                            max="0.1"
                                            step="0.001"
                                            value={config.learningRate}
                                            onChange={(e) => setConfig({ ...config, learningRate: parseFloat(e.target.value) })}
                                            className={`w-full ${c.accent}`}
                                        />
                                    </div>

                                    {/* Hidden Dimension */}
                                    <div>
                                        <label className={`flex justify-between text-sm font-medium ${c.text} mb-2`}>
                                            <span>Kích thước ẩn (Hidden Dim)</span>
                                            <span className={c.primary}>{config.hiddenDim}</span>
                                        </label>
                                        <input
                                            type="range"
                                            min="16"
                                            max="256"
                                            step="16"
                                            value={config.hiddenDim}
                                            onChange={(e) => setConfig({ ...config, hiddenDim: parseInt(e.target.value) })}
                                            className={`w-full ${c.accent}`}
                                        />
                                    </div>

                                    {/* Dropout */}
                                    <div>
                                        <label className={`flex justify-between text-sm font-medium ${c.text} mb-2`}>
                                            <span>Dropout</span>
                                            <span className={c.primary}>{config.dropout}</span>
                                        </label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="0.8"
                                            step="0.1"
                                            value={config.dropout}
                                            onChange={(e) => setConfig({ ...config, dropout: parseFloat(e.target.value) })}
                                            className={`w-full ${c.accent}`}
                                        />
                                    </div>
                                </div>

                                {/* Summary */}
                                <div className={`mt-8 p-4 rounded-xl border ${isDark ? 'bg-violet-500/10 border-violet-500/20' : 'bg-red-50 border-red-100'}`}>
                                    <h4 className={`text-sm font-semibold ${c.primary} mb-3`}>Tóm tắt cấu hình</h4>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className={c.subtitle}>Mô hình</span>
                                            <span className={`font-medium ${c.text}`}>{config.model}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className={c.subtitle}>Tác vụ</span>
                                            <span className={`font-medium ${c.text}`}>{tasks.find(t => t.id === config.task)?.name}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className={c.subtitle}>Dữ liệu</span>
                                            <span className={`font-medium ${c.text}`}>{nodesData?.rows?.length || 0} nút, {edgesData?.rows?.length || 0} cạnh</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-between">
                            <button
                                onClick={() => setCurrentStep(1)}
                                className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium ${c.subtitle} ${isDark ? 'hover:bg-[#252532]' : 'hover:bg-slate-100'} transition-all`}
                            >
                                <ChevronRight size={18} className="rotate-180" /> Quay lại tải lên
                            </button>
                            <button
                                onClick={handleStartTraining}
                                disabled={!canProceedToStep3}
                                className={`
                                    inline-flex items-center gap-2 px-8 py-3 rounded-lg font-medium transition-all
                                    ${canProceedToStep3
                                        ? `${c.primaryBg} ${c.primaryBgHover} text-white shadow-lg ${c.primaryShadow}`
                                        : isDark ? 'bg-[#252532] text-zinc-500 cursor-not-allowed' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}
                                `}
                            >
                                <Play size={18} fill="currentColor" /> Bắt đầu huấn luyện
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 3: Training & Visualization */}
                {currentStep === 3 && (
                    <div className="space-y-6">
                        {/* Controls & Progress */}
                        <div className={`rounded-2xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover}`}>
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h2 className={`text-xl font-bold ${c.title}`}>Đang huấn luyện</h2>
                                    <p className={`text-sm ${c.subtitle}`}>{config.model} • {tasks.find(t => t.id === config.task)?.name}</p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={handlePauseResume}
                                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${isDark
                                            ? 'bg-violet-500/20 hover:bg-violet-500/30 text-violet-300 border border-violet-500/30'
                                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                            }`}
                                    >
                                        {isPaused ? <Play size={16} /> : <Pause size={16} />}
                                        {isPaused ? 'Tiếp tục' : 'Tạm dừng'}
                                    </button>
                                    <button
                                        onClick={handleStop}
                                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${isDark
                                            ? 'bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30'
                                            : 'bg-red-100 hover:bg-red-200 text-red-700'
                                            }`}
                                    >
                                        <Square size={16} /> Dừng
                                    </button>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="relative">
                                <div className="flex justify-between text-sm mb-2">
                                    <span className={c.subtitle}>Tiến độ</span>
                                    <span className={`font-medium ${c.text}`}>{currentEpoch}/{config.epochs} epochs</span>
                                </div>
                                <div className={`h-3 rounded-full overflow-hidden ${isDark ? 'bg-violet-500/20' : 'bg-slate-100'}`}>
                                    <div
                                        className={`h-full rounded-full transition-all duration-100 ${isDark
                                            ? 'bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-500 shadow-[0_0_10px_rgba(139,92,246,0.5)]'
                                            : 'bg-gradient-to-r from-red-500 to-red-600'
                                            }`}
                                        style={{ width: `${(currentEpoch / config.epochs) * 100}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className={`rounded-xl border p-4 transition-all duration-300 ${isDark
                                ? 'bg-violet-500/10 border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.15)]'
                                : 'bg-white border-slate-200'
                                }`}>
                                <div className={`flex items-center gap-2 mb-2 ${c.subtitle}`}>
                                    <Clock size={16} />
                                    <span className="text-xs uppercase tracking-wider">Epoch</span>
                                </div>
                                <div className={`text-2xl font-bold ${c.primary}`}>{currentEpoch}</div>
                            </div>
                            <div className={`rounded-xl border p-4 transition-all duration-300 ${c.card} ${c.cardHover}`}>
                                <div className={`flex items-center gap-2 mb-2 ${c.subtitle}`}>
                                    <TrendingDown size={16} />
                                    <span className="text-xs uppercase tracking-wider">Loss</span>
                                </div>
                                <div className={`text-2xl font-bold ${c.text}`}>
                                    {chartData.length > 0 ? chartData[chartData.length - 1].trainLoss.toFixed(4) : '--'}
                                </div>
                            </div>
                            <div className={`rounded-xl border p-4 transition-all duration-300 ${isDark
                                ? 'bg-green-500/10 border-green-500/30 shadow-[0_0_15px_rgba(34,197,94,0.15)]'
                                : 'bg-white border-slate-200'
                                }`}>
                                <div className={`flex items-center gap-2 mb-2 ${c.subtitle}`}>
                                    <TrendingUp size={16} />
                                    <span className="text-xs uppercase tracking-wider">Train Acc</span>
                                </div>
                                <div className={`text-2xl font-bold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                                    {chartData.length > 0 ? `${(chartData[chartData.length - 1].trainAcc * 100).toFixed(1)}%` : '--'}
                                </div>
                            </div>
                            <div className={`rounded-xl border p-4 transition-all duration-300 ${isDark
                                ? 'bg-cyan-500/10 border-cyan-500/30 shadow-[0_0_15px_rgba(34,211,238,0.15)]'
                                : 'bg-white border-slate-200'
                                }`}>
                                <div className={`flex items-center gap-2 mb-2 ${c.subtitle}`}>
                                    <BarChart3 size={16} />
                                    <span className="text-xs uppercase tracking-wider">Độ chính xác (Val)</span>
                                </div>
                                <div className={`text-2xl font-bold ${isDark ? 'text-cyan-400' : 'text-blue-600'}`}>
                                    {chartData.length > 0 ? `${(chartData[chartData.length - 1].valAcc * 100).toFixed(1)}%` : '--'}
                                </div>
                            </div>
                        </div>

                        {/* Charts and Visualization */}
                        <div className="grid lg:grid-cols-2 gap-6">
                            {/* Loss Chart */}
                            <div className={`rounded-2xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover}`}>
                                <h3 className={`font-semibold ${c.text} mb-4`}>Biểu đồ Loss</h3>
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={chartData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke={c.chartGrid} />
                                            <XAxis dataKey="epoch" stroke={c.chartAxis} tick={{ fontSize: 11 }} />
                                            <YAxis stroke={c.chartAxis} tick={{ fontSize: 11 }} />
                                            <Tooltip
                                                contentStyle={{
                                                    background: isDark ? '#12121A' : 'white',
                                                    border: `1px solid ${isDark ? 'rgba(139,92,246,0.3)' : '#e2e8f0'}`,
                                                    borderRadius: '8px',
                                                    color: isDark ? '#fff' : '#000'
                                                }}
                                            />
                                            <Line type="monotone" dataKey="trainLoss" stroke={isDark ? '#8B5CF6' : '#dc2626'} strokeWidth={2} dot={false} name="Loss (Huấn luyện)" />
                                            <Line type="monotone" dataKey="valLoss" stroke={isDark ? '#22D3EE' : '#2563eb'} strokeWidth={2} dot={false} name="Loss (Kiểm thử)" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Accuracy Chart */}
                            <div className={`rounded-2xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover}`}>
                                <h3 className={`font-semibold ${c.text} mb-4`}>Độ chính xác</h3>
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={chartData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke={c.chartGrid} />
                                            <XAxis dataKey="epoch" stroke={c.chartAxis} tick={{ fontSize: 11 }} />
                                            <YAxis stroke={c.chartAxis} tick={{ fontSize: 11 }} domain={[0, 1]} />
                                            <Tooltip
                                                contentStyle={{
                                                    background: isDark ? '#12121A' : 'white',
                                                    border: `1px solid ${isDark ? 'rgba(139,92,246,0.3)' : '#e2e8f0'}`,
                                                    borderRadius: '8px',
                                                    color: isDark ? '#fff' : '#000'
                                                }}
                                            />
                                            <Line type="monotone" dataKey="trainAcc" stroke="#22c55e" strokeWidth={2} dot={false} name="Độ chính xác (Huấn luyện)" />
                                            <Line type="monotone" dataKey="valAcc" stroke={isDark ? '#F59E0B' : '#eab308'} strokeWidth={2} dot={false} name="Độ chính xác (Kiểm thử)" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>

                        {/* Epoch Viewer */}
                        <div className={`rounded-2xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover}`}>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className={`font-semibold ${c.text} flex items-center gap-2`}>
                                    <Eye size={18} className={c.primary} />
                                    Xem Epoch
                                </h3>
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => setViewingEpoch(Math.max(1, viewingEpoch - 10))}
                                        className={`p-2 rounded-lg transition-all duration-300 ${isDark
                                            ? 'hover:bg-violet-500/20 text-zinc-400 hover:text-violet-300'
                                            : 'hover:bg-slate-100'
                                            }`}
                                    >
                                        <SkipBack size={18} />
                                    </button>
                                    <span className={`text-sm font-medium ${c.subtitle}`}>
                                        Epoch: <span className={c.primary}>{viewingEpoch}</span>
                                    </span>
                                    <button
                                        onClick={() => setViewingEpoch(Math.min(currentEpoch, viewingEpoch + 10))}
                                        className={`p-2 rounded-lg transition-all duration-300 ${isDark
                                            ? 'hover:bg-violet-500/20 text-zinc-400 hover:text-violet-300'
                                            : 'hover:bg-slate-100'
                                            }`}
                                    >
                                        <SkipForward size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* Epoch Slider */}
                            <div className="mb-6">
                                <input
                                    type="range"
                                    min="1"
                                    max={Math.max(currentEpoch, 1)}
                                    value={viewingEpoch}
                                    onChange={(e) => setViewingEpoch(parseInt(e.target.value))}
                                    className={`w-full ${c.accent}`}
                                />
                            </div>

                            {/* Task-Specific Visualization - Uses VisualizationRouter */}
                            <div className={`rounded-xl p-4 min-h-[320px] ${
                                isDark ? 'bg-[#0A0A0F]/60 border border-violet-500/20' : 'bg-slate-50 border border-slate-200'
                            }`}>
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className={`text-sm font-semibold ${c.text} flex items-center gap-2`}>
                                        <Network size={16} className={c.primary} />
                                        Trực quan hóa theo Task: <span className={c.primary}>{config.task.replace('_', ' ').toUpperCase()}</span>
                                    </h4>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2 py-1 text-xs rounded-lg ${
                                            isDark ? 'bg-violet-500/20 text-violet-300' : 'bg-red-100 text-red-700'
                                        }`}>
                                            {config.model}
                                        </span>
                                    </div>
                                </div>
                                
                                {/* Import task-specific visualization based on config */}
                                {config.task === 'node_classification' && (
                                    <div className="relative w-full h-[250px]">
                                        <svg width="100%" height="100%" viewBox="0 0 500 250" className="overflow-visible">
                                            <defs>
                                                <filter id="glow-train" x="-50%" y="-50%" width="200%" height="200%">
                                                    <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                                                    <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
                                                </filter>
                                            </defs>
                                            {/* Demo edges */}
                                            {Array.from({length: 30}, (_, i) => {
                                                const s = Math.floor(Math.random() * 20);
                                                const t = (s + 1 + Math.floor(Math.random() * 5)) % 20;
                                                const nodes = Array.from({length: 20}, (_, j) => ({
                                                    x: 80 + 170 * Math.cos(j * Math.PI / 10),
                                                    y: 125 + 80 * Math.sin(j * Math.PI / 10)
                                                }));
                                                return (
                                                    <line key={i} 
                                                        x1={nodes[s].x} y1={nodes[s].y}
                                                        x2={nodes[t].x} y2={nodes[t].y}
                                                        stroke={isDark ? '#52525b' : '#cbd5e1'} strokeWidth="1"
                                                    />
                                                );
                                            })}
                                            {/* Demo nodes with class colors */}
                                            {Array.from({length: 20}, (_, i) => {
                                                const x = 80 + 170 * Math.cos(i * Math.PI / 10);
                                                const y = 125 + 80 * Math.sin(i * Math.PI / 10);
                                                const cls = Math.floor(Math.random() * 4);
                                                const colors = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b'];
                                                const changed = i < 3;
                                                return (
                                                    <circle key={i} cx={x} cy={y} r={changed ? 14 : 10}
                                                        fill={colors[cls]} opacity={0.8}
                                                        filter={changed ? "url(#glow-train)" : undefined}
                                                    />
                                                );
                                            })}
                                            {/* Legend */}
                                            {['Class 0', 'Class 1', 'Class 2', 'Class 3'].map((cls, i) => (
                                                <g key={i} transform={`translate(${360 + i * 35}, 230)`}>
                                                    <circle r={5} fill={['#ef4444', '#3b82f6', '#22c55e', '#f59e0b'][i]} />
                                                    <text x={10} y={3} fontSize="8" fill={isDark ? '#a1a1aa' : '#64748b'}>{i}</text>
                                                </g>
                                            ))}
                                        </svg>
                                    </div>
                                )}
                                
                                {config.task === 'link_prediction' && (
                                    <div className="relative w-full h-[250px]">
                                        <svg width="100%" height="100%" viewBox="0 0 500 250" className="overflow-visible">
                                            {Array.from({length: 15}, (_, i) => {
                                                const x = 80 + 170 * Math.cos(i * Math.PI / 7.5);
                                                const y = 125 + 80 * Math.sin(i * Math.PI / 7.5);
                                                return (
                                                    <g key={i}>
                                                        {/* Existing edges */}
                                                        <line x1={x} y1={y} 
                                                            x2={80 + 170 * Math.cos((i+1) * Math.PI / 7.5)} 
                                                            y2={125 + 80 * Math.sin((i+1) * Math.PI / 7.5)}
                                                            stroke={isDark ? '#6366f1' : '#3b82f6'} strokeWidth="2"
                                                        />
                                                        {/* Predicted edges (dashed) */}
                                                        {i % 3 === 0 && (
                                                            <line x1={x} y1={y} 
                                                                x2={80 + 170 * Math.cos((i+3) * Math.PI / 7.5)} 
                                                                y2={125 + 80 * Math.sin((i+3) * Math.PI / 7.5)}
                                                                stroke="#f59e0b" strokeWidth="2" strokeDasharray="5,5"
                                                            />
                                                        )}
                                                        <circle cx={x} cy={y} r={10} fill={isDark ? '#3f3f46' : '#e2e8f0'}
                                                            stroke={isDark ? '#71717a' : '#94a3b8'} strokeWidth="2"
                                                        />
                                                    </g>
                                                );
                                            })}
                                            <text x="360" y="220" fontSize="10" fill={isDark ? '#6366f1' : '#3b82f6'}>━ Existing</text>
                                            <text x="360" y="235" fontSize="10" fill="#f59e0b">┅ Predicted</text>
                                        </svg>
                                    </div>
                                )}
                                
                                {config.task === 'community_detection' && (
                                    <div className="relative w-full h-[250px]">
                                        <svg width="100%" height="100%" viewBox="0 0 500 250" className="overflow-visible">
                                            {/* Cluster backgrounds */}
                                            {[0, 1, 2].map(cluster => (
                                                <ellipse key={cluster}
                                                    cx={150 + cluster * 100} cy={125}
                                                    rx={60} ry={50}
                                                    fill={['#ef4444', '#3b82f6', '#22c55e'][cluster]}
                                                    opacity={0.15}
                                                    stroke={['#ef4444', '#3b82f6', '#22c55e'][cluster]}
                                                    strokeWidth="2" strokeDasharray="4,4"
                                                />
                                            ))}
                                            {/* Nodes per cluster */}
                                            {[0, 1, 2].map(cluster => (
                                                Array.from({length: 6}, (_, i) => {
                                                    const cx = 150 + cluster * 100;
                                                    const cy = 125;
                                                    const x = cx + 30 * Math.cos(i * Math.PI / 3);
                                                    const y = cy + 25 * Math.sin(i * Math.PI / 3);
                                                    return (
                                                        <circle key={`${cluster}-${i}`} cx={x} cy={y} r={8}
                                                            fill={['#ef4444', '#3b82f6', '#22c55e'][cluster]}
                                                        />
                                                    );
                                                })
                                            ))}
                                            {/* Legend */}
                                            {['Community A', 'Community B', 'Community C'].map((name, i) => (
                                                <g key={i} transform={`translate(${130 + i * 100}, 200)`}>
                                                    <circle r={5} fill={['#ef4444', '#3b82f6', '#22c55e'][i]} />
                                                    <text x={10} y={4} fontSize="9" fill={isDark ? '#a1a1aa' : '#64748b'}>{name}</text>
                                                </g>
                                            ))}
                                        </svg>
                                    </div>
                                )}
                                
                                {config.task === 'graph_classification' && (
                                    <div className="relative w-full h-[250px]">
                                        <div className="grid grid-cols-4 gap-2 h-full">
                                            {Array.from({length: 8}, (_, i) => {
                                                const cls = Math.floor(Math.random() * 3);
                                                const colors = ['#ef4444', '#3b82f6', '#22c55e'];
                                                return (
                                                    <div key={i} className={`rounded-lg p-2 flex flex-col items-center justify-center ${
                                                        isDark ? 'bg-zinc-800/50 border border-zinc-700' : 'bg-white border border-slate-200'
                                                    }`}>
                                                        <svg width="60" height="60" viewBox="0 0 60 60">
                                                            {Array.from({length: 5}, (_, j) => (
                                                                <circle key={j} 
                                                                    cx={30 + 15 * Math.cos(j * Math.PI * 0.4)}
                                                                    cy={30 + 15 * Math.sin(j * Math.PI * 0.4)}
                                                                    r={4} fill={colors[cls]}
                                                                />
                                                            ))}
                                                        </svg>
                                                        <span className={`text-xs mt-1 ${c.muted}`}>Graph {i+1}</span>
                                                        <span className="text-[10px] font-medium" style={{color: colors[cls]}}>
                                                            Class {cls}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                                
                                {(config.task === 'node_regression' || config.task === 'link_regression') && (
                                    <div className="relative w-full h-[250px]">
                                        <svg width="100%" height="100%" viewBox="0 0 500 250" className="overflow-visible">
                                            {/* Heatmap-style nodes */}
                                            {Array.from({length: 20}, (_, i) => {
                                                const x = 80 + 170 * Math.cos(i * Math.PI / 10);
                                                const y = 125 + 80 * Math.sin(i * Math.PI / 10);
                                                const value = Math.random();
                                                const color = `hsl(${240 - value * 240}, 70%, 50%)`; // Blue to Red
                                                return (
                                                    <circle key={i} cx={x} cy={y} r={8 + value * 6}
                                                        fill={color} opacity={0.8}
                                                    />
                                                );
                                            })}
                                            {/* Gradient legend */}
                                            <defs>
                                                <linearGradient id="heatmap-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                                                    <stop offset="0%" stopColor="#3b82f6" />
                                                    <stop offset="100%" stopColor="#ef4444" />
                                                </linearGradient>
                                            </defs>
                                            <rect x="350" y="200" width="100" height="10" rx="2" fill="url(#heatmap-grad)" />
                                            <text x="350" y="225" fontSize="9" fill={isDark ? '#a1a1aa' : '#64748b'}>Low</text>
                                            <text x="430" y="225" fontSize="9" fill={isDark ? '#a1a1aa' : '#64748b'}>High</text>
                                        </svg>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 4: Results */}
                {currentStep === 4 && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className={`text-xl font-bold ${c.title}`}>Huấn luyện hoàn tất!</h2>
                                <p className={`text-sm ${c.subtitle}`}>Mô hình của bạn đã hoàn tất huấn luyện. Xem kết quả bên dưới.</p>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => handleSaveAndNavigate()}
                                    className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-white transition-all duration-300 ${isDark
                                        ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 shadow-[0_0_25px_rgba(139,92,246,0.4)]'
                                        : 'bg-red-600 hover:bg-red-700 shadow-lg shadow-red-600/20'
                                        }`}
                                >
                                    <BarChart3 size={18} /> Lưu & Xem phân tích
                                </button>
                                <button className={`inline-flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-all duration-300 ${isDark
                                    ? 'bg-violet-500/20 hover:bg-violet-500/30 text-violet-300 border border-violet-500/30'
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                    }`}>
                                    <Download size={18} /> Xuất mô hình
                                </button>
                            </div>
                        </div>

                        {/* Final Metrics */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className={`rounded-xl border p-6 transition-all duration-300 ${isDark
                                ? 'bg-green-500/10 border-green-500/30 shadow-[0_0_20px_rgba(34,197,94,0.15)]'
                                : 'bg-white border-green-200'
                                }`}>
                                <div className={`text-sm mb-1 ${c.subtitle}`}>Độ chính xác cuối cùng</div>
                                <div className={`text-3xl font-bold ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                                    {chartData.length > 0 ? `${(chartData[chartData.length - 1].valAcc * 100).toFixed(1)}%` : '--'}
                                </div>
                            </div>
                            <div className={`rounded-xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover}`}>
                                <div className={`text-sm mb-1 ${c.subtitle}`}>Loss cuối cùng</div>
                                <div className={`text-3xl font-bold ${c.text}`}>
                                    {chartData.length > 0 ? chartData[chartData.length - 1].valLoss.toFixed(4) : '--'}
                                </div>
                            </div>
                            <div className={`rounded-xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover}`}>
                                <div className={`text-sm mb-1 ${c.subtitle}`}>Tổng số Epoch</div>
                                <div className={`text-3xl font-bold ${isDark ? 'text-cyan-400' : 'text-slate-800'}`}>{currentEpoch}</div>
                            </div>
                            <div className={`rounded-xl border p-6 transition-all duration-300 ${isDark
                                ? 'bg-violet-500/10 border-violet-500/30 shadow-[0_0_20px_rgba(139,92,246,0.15)]'
                                : 'bg-white border-slate-200'
                                }`}>
                                <div className={`text-sm mb-1 ${c.subtitle}`}>Mô hình</div>
                                <div className={`text-3xl font-bold ${c.primary}`}>{config.model}</div>
                            </div>
                        </div>

                        {/* Final Charts */}
                        <div className="grid lg:grid-cols-2 gap-6">
                            <div className={`rounded-2xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover}`}>
                                <h3 className={`font-semibold ${c.text} mb-4`}>Lịch sử huấn luyện</h3>
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={chartData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke={c.chartGrid} />
                                            <XAxis dataKey="epoch" stroke={c.chartAxis} tick={{ fontSize: 11 }} />
                                            <YAxis stroke={c.chartAxis} tick={{ fontSize: 11 }} />
                                            <Tooltip
                                                contentStyle={{
                                                    background: isDark ? '#12121A' : 'white',
                                                    border: `1px solid ${isDark ? 'rgba(139,92,246,0.3)' : '#e2e8f0'}`,
                                                    borderRadius: '8px',
                                                    color: isDark ? '#fff' : '#000'
                                                }}
                                            />
                                            <Line type="monotone" dataKey="trainLoss" stroke={isDark ? '#8B5CF6' : '#dc2626'} strokeWidth={2} dot={false} name="Train Loss" />
                                            <Line type="monotone" dataKey="valLoss" stroke={isDark ? '#22D3EE' : '#2563eb'} strokeWidth={2} dot={false} name="Val Loss" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className={`rounded-2xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover}`}>
                                <h3 className={`font-semibold ${c.text} mb-4`}>Không gian Embedding cuối cùng</h3>
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke={c.chartGrid} />
                                            <XAxis type="number" dataKey="x" stroke={c.chartAxis} tick={{ fontSize: 11 }} />
                                            <YAxis type="number" dataKey="y" stroke={c.chartAxis} tick={{ fontSize: 11 }} />
                                            <Tooltip
                                                contentStyle={{
                                                    background: isDark ? '#12121A' : 'white',
                                                    border: `1px solid ${isDark ? 'rgba(139,92,246,0.3)' : '#e2e8f0'}`,
                                                    borderRadius: '8px',
                                                    color: isDark ? '#fff' : '#000'
                                                }}
                                            />
                                            <Scatter data={epochSnapshots[epochSnapshots.length - 1]?.nodes?.map(n => ({ ...n, x: n.embedding[0] * 50 + 100, y: n.embedding[1] * 50 + 100 })) || []}>
                                                {(epochSnapshots[epochSnapshots.length - 1]?.nodes || []).map((node, i) => (
                                                    <Cell key={i} fill={classColors[node.class]} />
                                                ))}
                                            </Scatter>
                                        </ScatterChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="flex gap-4 justify-center mt-4">
                                    {['Class A', 'Class B', 'Class C'].map((cls, i) => (
                                        <div key={i} className={`flex items-center gap-2 text-sm ${c.subtitle}`}>
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: classColors[i] }} />
                                            {cls}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Epoch Snapshots Timeline */}
                        <div className={`rounded-2xl border p-6 transition-all duration-300 ${c.card} ${c.cardHover}`}>
                            <h3 className={`font-semibold ${c.text} mb-4`}>Dòng thời gian huấn luyện (Snapshots)</h3>
                            <div className="flex gap-3 overflow-x-auto pb-4">
                                {epochSnapshots.map((snapshot, i) => (
                                    <div
                                        key={i}
                                        className={`flex-shrink-0 w-32 rounded-xl p-4 border transition-all duration-300 cursor-pointer ${isDark
                                            ? 'bg-violet-500/10 border-violet-500/20 hover:border-violet-400/50 hover:shadow-[0_0_15px_rgba(139,92,246,0.2)]'
                                            : 'bg-slate-50 border-slate-100 hover:border-red-200'
                                            }`}
                                    >
                                        <div className={`text-xs mb-1 ${c.muted}`}>Epoch {snapshot.epoch}</div>
                                        <div className={`text-lg font-bold ${c.primary}`}>{(snapshot.accuracy * 100).toFixed(1)}%</div>
                                        <div className={`text-xs ${c.muted}`}>Loss: {snapshot.loss.toFixed(3)}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Studio;
