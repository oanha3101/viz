import { useState } from 'react';
import { Download, BarChart3, Network, Layers, ChevronRight, ArrowLeft, Star, FileSpreadsheet, FileCode, Database, Save, ChevronDown } from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LineChart, Line } from 'recharts';
import useThemeStyles from '../../hooks/useThemeStyles';
import { generateMockEmbeddings } from '../../data/mockData';

const ExperimentDetailView = ({ experiment, onBack, isCommunity = false }) => {
    const { c, isDark } = useThemeStyles();
    const [showDownloads, setShowDownloads] = useState(false);

    // Mock confusion matrix (if not in experiment object, use default)
    const confusionMatrix = experiment.confusionMatrix || [
        [42, 3, 2],
        [5, 38, 4],
        [1, 2, 45]
    ];
    const classes = ['Class A', 'Class B', 'Class C'];
    const colors = isDark
        ? ['#8B5CF6', '#22D3EE', '#22c55e']
        : ['#dc2626', '#2563eb', '#22c55e'];

    // Mock embeddings
    const embeddings = generateMockEmbeddings(100, 3);

    // Mock training curve data
    const trainingCurve = Array.from({ length: 50 }, (_, i) => ({
        epoch: (i + 1) * 4,
        trainLoss: 1.5 * Math.exp(-0.03 * i) + 0.2 + Math.random() * 0.05,
        valLoss: 1.6 * Math.exp(-0.025 * i) + 0.25 + Math.random() * 0.08,
        trainAcc: 0.4 + 0.5 * (1 - Math.exp(-0.04 * i)) + Math.random() * 0.02,
        valAcc: 0.35 + 0.45 * (1 - Math.exp(-0.035 * i)) + Math.random() * 0.03
    }));

    return (
        <div className="space-y-6 animate-in fade-in zoom-in duration-300">
            {isCommunity ? (
                <div className="space-y-6">
                    {/* Navigation & Actions */}
                    <div className="flex justify-between items-center">
                        <button
                            onClick={onBack}
                            className={`flex items-center gap-2 p-2 rounded-lg ${c.bgHover} ${c.text} transition-colors`}
                        >
                            <ArrowLeft size={20} /> Back to Community
                        </button>
                        <div className="flex gap-3">
                            <button className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${isDark ? 'bg-[#252532] text-white hover:bg-[#2A2A3C]' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'}`}>
                                <Star size={18} className={experiment.liked ? 'fill-yellow-400 text-yellow-400' : ''} />
                                Star ({experiment.stars})
                            </button>
                            <div className="relative">
                                <button
                                    onClick={() => setShowDownloads(!showDownloads)}
                                    className={`flex items-center gap-2 px-4 py-2 ${c.btnPrimary} text-white font-medium rounded-xl shadow-lg transition-all`}
                                >
                                    <Download size={18} /> Downloads <ChevronDown size={16} />
                                </button>

                                {showDownloads && (
                                    <div className={`absolute right-0 top-full mt-2 w-64 ${c.card} rounded-xl border ${c.border} shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2`}>
                                        <div className="p-2 space-y-1">
                                            <button className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg ${c.bgHover} transition-colors text-left group`}>
                                                <div className={`p-2 rounded-lg ${isDark ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-600'}`}>
                                                    <FileSpreadsheet size={18} />
                                                </div>
                                                <div>
                                                    <div className={`text-sm font-medium ${c.text}`}>Input Dataset</div>
                                                    <div className={`text-xs ${c.muted}`}>.xlsx / .csv</div>
                                                </div>
                                            </button>
                                            <button className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg ${c.bgHover} transition-colors text-left group`}>
                                                <div className={`p-2 rounded-lg ${isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                                                    <FileCode size={18} />
                                                </div>
                                                <div>
                                                    <div className={`text-sm font-medium ${c.text}`}>Trained Model</div>
                                                    <div className={`text-xs ${c.muted}`}>model_final.pt</div>
                                                </div>
                                            </button>
                                            <button className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg ${c.bgHover} transition-colors text-left group`}>
                                                <div className={`p-2 rounded-lg ${isDark ? 'bg-violet-500/20 text-violet-400' : 'bg-violet-100 text-violet-600'}`}>
                                                    <Database size={18} />
                                                </div>
                                                <div>
                                                    <div className={`text-sm font-medium ${c.text}`}>All Checkpoints</div>
                                                    <div className={`text-xs ${c.muted}`}>checkpoints.zip</div>
                                                </div>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Rich Header Card */}
                    <div className={`p-8 rounded-3xl border ${c.card} ${isDark ? c.cardNeon : ''} relative overflow-hidden`}>
                        <div className="relative z-10">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className={`w-12 h-12 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg`}>
                                        {experiment.avatar}
                                    </div>
                                    <div>
                                        <div className={`font-bold ${c.title} text-lg`}>{experiment.author}</div>
                                        <div className={`text-sm ${c.subtitle}`}>{experiment.authorRole}</div>
                                    </div>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-xs font-medium border ${isDark ? 'border-zinc-700 bg-zinc-800/50 text-zinc-400' : 'border-slate-200 bg-slate-100 text-slate-600'}`}>
                                    Public Model
                                </div>
                            </div>

                            <h1 className={`text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>{experiment.title || experiment.name}</h1>
                            <p className={`text-lg ${c.subtitle} max-w-3xl mb-6`}>{experiment.description}</p>

                            <div className="flex flex-wrap gap-3">
                                {experiment.tags && experiment.tags.map(tag => (
                                    <span key={tag} className={`px-3 py-1 rounded-full text-sm font-medium ${c.primaryLight}`}>
                                        #{tag}
                                    </span>
                                ))}
                            </div>

                            {/* Dataset Info */}
                            <div className={`mt-6 pt-6 border-t ${isDark ? 'border-zinc-800' : 'border-slate-200'}`}>
                                <div className={`flex flex-wrap gap-6 text-sm ${c.subtitle}`}>
                                    <span><strong className={c.title}>Dataset:</strong> {experiment.dataset || 'Cora'}</span>
                                    <span><strong className={c.title}>Nodes:</strong> {experiment.nodes || '2,708'}</span>
                                    <span><strong className={c.title}>Edges:</strong> {experiment.edges || '5,429'}</span>
                                    <span><strong className={c.title}>Features:</strong> {experiment.features || '1,433'}</span>
                                </div>

                                {/* Data Preview */}
                                <details className="mt-4">
                                    <summary className={`cursor-pointer text-sm font-medium ${isDark ? 'text-violet-400 hover:text-violet-300' : 'text-red-600 hover:text-red-700'}`}>
                                        Xem dữ liệu mẫu
                                    </summary>
                                    <div className="mt-3 grid md:grid-cols-2 gap-4">
                                        {/* Sample Nodes */}
                                        <div className={`p-3 rounded-xl text-xs font-mono overflow-x-auto ${isDark ? 'bg-zinc-900/80' : 'bg-slate-50'}`}>
                                            <div className={`font-semibold mb-2 ${c.title}`}>Nodes (mẫu):</div>
                                            <pre className={c.subtitle}>{`node_id | features        | label
--------|-----------------|-------
0       | [0.1, 0.0, ...] | 0
1       | [0.0, 0.2, ...] | 2
2       | [0.3, 0.1, ...] | 1
...`}</pre>
                                        </div>
                                        {/* Sample Edges */}
                                        <div className={`p-3 rounded-xl text-xs font-mono overflow-x-auto ${isDark ? 'bg-zinc-900/80' : 'bg-slate-50'}`}>
                                            <div className={`font-semibold mb-2 ${c.title}`}>Edges (mẫu):</div>
                                            <pre className={c.subtitle}>{`source | target
-------|-------
0      | 1
0      | 5
1      | 2
...`}</pre>
                                        </div>
                                    </div>
                                </details>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onBack}
                            className={`p-2 ${c.bgHover} rounded-lg transition-colors`}
                        >
                            <ArrowLeft size={20} className={c.subtitle} />
                        </button>
                        <div>
                            <h1 className={`text-2xl font-bold ${c.title}`}>{experiment.name}</h1>
                            <div className={`flex items-center gap-2 ${c.subtitle}`}>
                                <span>{experiment.model}</span>
                                <span>•</span>
                                <span>{experiment.task}</span>
                                <span>•</span>
                                <span>{experiment.date} {experiment.time && `at ${experiment.time}`}</span>
                            </div>
                        </div>
                    </div>
                    <button className={`inline-flex items-center gap-2 px-5 py-2.5 ${c.btnPrimary} text-white font-medium rounded-xl shadow-lg transition-all`}>
                        <Download size={16} /> Export Report
                    </button>
                </div>
            )}

            {/* Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className={`bg-gradient-to-br ${c.primaryGradient} rounded-2xl p-5 text-white shadow-lg`}>
                    <div className="text-sm text-white/80 mb-1">Test Accuracy</div>
                    <div className="text-3xl font-bold">{experiment.accuracy || (experiment.metrics?.accuracy)}%</div>
                    <div className="text-xs text-white/60">Final</div>
                </div>
                <div className={`${c.card} rounded-2xl border p-5 transition-all duration-300 ${c.bgHover}`}>
                    <div className={`text-sm ${c.subtitle} mb-1`}>Test Loss</div>
                    <div className={`text-3xl font-bold ${c.title}`}>{experiment.loss || (experiment.metrics?.loss)}</div>
                    <div className={`text-xs ${c.muted}`}>Final</div>
                </div>
                <div className={`${c.card} rounded-2xl border p-5 transition-all duration-300 ${c.bgHover}`}>
                    <div className={`text-sm ${c.subtitle} mb-1`}>F1 Score</div>
                    <div className={`text-3xl font-bold ${c.title}`}>{experiment.f1 || 0.85}</div>
                    <div className={`text-xs ${c.muted}`}>Macro</div>
                </div>
                <div className={`${c.card} rounded-2xl border p-5 transition-all duration-300 ${c.bgHover}`}>
                    <div className={`text-sm ${c.subtitle} mb-1`}>Precision</div>
                    <div className={`text-3xl font-bold ${c.title}`}>{experiment.precision || 0.88}</div>
                    <div className={`text-xs ${c.muted}`}>Weighted</div>
                </div>
            </div>

            {/* Training Info + Chart */}
            <div className="grid lg:grid-cols-3 gap-6">
                <div className={`${c.card} rounded-2xl border p-6 transition-all duration-300 ${c.bgHover}`}>
                    <h3 className={`font-semibold ${c.text} mb-4`}>Training Info</h3>
                    <div className="space-y-3">
                        {[
                            ['Model', experiment.model],
                            ['Task', experiment.task],
                            ['Epochs', experiment.epochs || 100],
                            ['Nodes', (experiment.nodes || 2000).toLocaleString()],
                            ['Edges', (experiment.edges || 5000).toLocaleString()],
                        ].map(([label, value]) => (
                            <div key={label} className="flex justify-between text-sm">
                                <span className={c.subtitle}>{label}</span>
                                <span className={`font-medium ${c.text}`}>{value}</span>
                            </div>
                        ))}
                        <div className="flex justify-between text-sm">
                            <span className={c.subtitle}>Training Time</span>
                            <span className={`font-medium ${c.primary}`}>{experiment.trainingTime || '5m 20s'}</span>
                        </div>
                    </div>
                </div>

                <div className={`lg:col-span-2 ${c.card} rounded-2xl border p-6 transition-all duration-300 ${c.bgHover}`}>
                    <h3 className={`font-semibold ${c.text} mb-4`}>Training Curves</h3>
                    <div className="h-56">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trainingCurve}>
                                <CartesianGrid strokeDasharray="3 3" stroke={c.chartGrid} />
                                <XAxis dataKey="epoch" stroke={c.chartAxis} tick={{ fontSize: 10 }} />
                                <YAxis stroke={c.chartAxis} tick={{ fontSize: 10 }} />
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
            </div>

            {/* Confusion Matrix + Embedding */}
            <div className="grid lg:grid-cols-2 gap-6">
                <div className={`${c.card} rounded-2xl border overflow-hidden transition-all duration-300 ${c.bgHover}`}>
                    <div className={`p-4 border-b ${c.borderLight} flex items-center gap-2`}>
                        <BarChart3 size={18} className={c.primary} />
                        <h3 className={`font-semibold ${c.text}`}>Confusion Matrix</h3>
                    </div>
                    <div className="p-6">
                        <div className="grid grid-cols-4 gap-1 mb-4">
                            <div className="p-2" />
                            {classes.map((cls, i) => (
                                <div key={i} className={`p-2 text-center text-xs font-medium ${c.primary}`}>
                                    {cls}
                                </div>
                            ))}
                            {confusionMatrix.map((row, i) => (
                                <>
                                    <div key={`label-${i}`} className={`p-2 text-xs font-medium ${c.primary} flex items-center`}>
                                        {classes[i]}
                                    </div>
                                    {row.map((cell, j) => {
                                        const isCorrect = i === j;
                                        return (
                                            <div
                                                key={`cell-${cell}-${i}-${j}`}
                                                className={`p-4 text-center font-bold rounded-lg ${isCorrect
                                                    ? isDark ? 'bg-violet-500 text-white' : 'bg-red-500 text-white'
                                                    : isDark ? 'bg-[#252532] text-zinc-300' : 'bg-slate-100 text-slate-700'
                                                    }`}
                                            >
                                                {cell}
                                            </div>
                                        );
                                    })}
                                </>
                            ))}
                        </div>
                        <div className={`text-xs ${c.muted} text-center`}>
                            Predicted (columns) vs Actual (rows)
                        </div>
                    </div>
                </div>

                <div className={`${c.card} rounded-2xl border overflow-hidden transition-all duration-300 ${c.bgHover}`}>
                    <div className={`p-4 border-b ${c.borderLight} flex items-center gap-2`}>
                        <Layers size={18} className={c.primary} />
                        <h3 className={`font-semibold ${c.text}`}>Embedding Space (2D)</h3>
                    </div>
                    <div className="p-4 h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke={c.chartGrid} />
                                <XAxis type="number" dataKey="x" stroke={c.chartAxis} tick={{ fontSize: 10 }} />
                                <YAxis type="number" dataKey="y" stroke={c.chartAxis} tick={{ fontSize: 10 }} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: isDark ? '#12121A' : 'white',
                                        border: `1px solid ${isDark ? 'rgba(139,92,246,0.3)' : '#e2e8f0'}`,
                                        borderRadius: '8px',
                                        color: isDark ? '#fff' : '#000'
                                    }}
                                    formatter={(value, name, props) => [`Node ${props.payload.id}`, `Class ${props.payload.class}`]}
                                />
                                <Scatter name="Nodes" data={embeddings}>
                                    {embeddings.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={colors[entry.class]} />
                                    ))}
                                </Scatter>
                            </ScatterChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="px-4 pb-4 flex gap-4 justify-center">
                        {classes.map((cls, i) => (
                            <div key={i} className="flex items-center gap-2 text-sm">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors[i] }} />
                                <span className={c.subtitle}>{cls}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Node Inspector */}
            <div className={`${c.card} rounded-2xl border overflow-hidden transition-all duration-300 ${c.bgHover}`}>
                <div className={`p-4 border-b ${c.borderLight} flex items-center gap-2`}>
                    <Network size={18} className={c.primary} />
                    <h3 className={`font-semibold ${c.text}`}>Node Inspector</h3>
                </div>
                <div className="p-6">
                    <p className={`text-sm ${c.subtitle} mb-6`}>
                        Click on a node in the embedding plot to see detailed information.
                    </p>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className={`${isDark ? 'bg-[#252532]' : 'bg-slate-50 border border-slate-100'} rounded-xl p-4`}>
                            <div className={`text-xs ${c.muted} mb-1`}>Node ID</div>
                            <div className={`text-2xl font-bold ${c.title}`}>42</div>
                        </div>
                        <div className={`${isDark ? 'bg-[#252532]' : 'bg-slate-50 border border-slate-100'} rounded-xl p-4`}>
                            <div className={`text-xs ${c.muted} mb-1`}>True Label</div>
                            <div className={`text-2xl font-bold ${c.title}`}>Class A</div>
                        </div>
                        <div className={`${isDark ? 'bg-green-500/10' : 'bg-green-50 border border-green-100'} rounded-xl p-4`}>
                            <div className={`text-xs ${c.muted} mb-1`}>Predicted</div>
                            <div className="text-2xl font-bold text-green-500">Class A ✓</div>
                        </div>
                        <div className={`${c.primaryBg} rounded-xl p-4`}>
                            <div className="text-xs text-white/80 mb-1">Confidence</div>
                            <div className="text-2xl font-bold text-white">94.2%</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Error Analysis */}
            <div className={`${c.card} rounded-2xl border overflow-hidden transition-all duration-300 ${c.bgHover}`}>
                <div className={`p-4 border-b ${c.borderLight}`}>
                    <h3 className={`font-semibold ${c.text}`}>Error Analysis - Misclassified Nodes</h3>
                </div>
                <div className={`divide-y ${c.divider}`}>
                    {[
                        { id: 15, true: 'Class A', pred: 'Class B', conf: 0.52 },
                        { id: 27, true: 'Class B', pred: 'Class C', conf: 0.48 },
                        { id: 43, true: 'Class C', pred: 'Class A', conf: 0.55 },
                    ].map((error, i) => (
                        <div key={i} className={`flex items-center justify-between p-4 ${c.bgHover} transition-colors`}>
                            <div className="flex items-center gap-6">
                                <div className={`font-bold ${c.primary}`}>Node {error.id}</div>
                                <div className="text-sm">
                                    <span className={c.subtitle}>True:</span>{' '}
                                    <span className={`${c.text} font-medium`}>{error.true}</span>
                                    <ChevronRight size={14} className={`inline mx-2 ${c.muted}`} />
                                    <span className={c.subtitle}>Pred:</span>{' '}
                                    <span className={`${c.primary} font-medium`}>{error.pred}</span>
                                </div>
                            </div>
                            <div className="text-sm">
                                <span className={c.subtitle}>Confidence:</span>{' '}
                                <span className={`${c.text} font-medium`}>{(error.conf * 100).toFixed(1)}%</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ExperimentDetailView;
