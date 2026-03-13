import { useState } from 'react';
import { Download, Film, Image, Loader2, CheckCircle } from 'lucide-react';
import useThemeStyles from '../../../hooks/useThemeStyles';

/**
 * ExportPanel Component
 * 
 * Provides export functionality for training visualizations.
 * Supports GIF, MP4, and PNG exports.
 */
const ExportPanel = ({
    frames = [],
    currentFrame = 0,
    totalFrames = 100,
    onExportStart = () => { },
    onExportComplete = () => { },
    isExporting = false
}) => {
    const { c, isDark } = useThemeStyles();
    const [exportFormat, setExportFormat] = useState('gif');
    const [exportStatus, setExportStatus] = useState('idle'); // 'idle' | 'exporting' | 'done'
    const [exportProgress, setExportProgress] = useState(0);

    const exportFormats = [
        { id: 'gif', label: 'GIF', icon: Film, desc: 'Animation trọn vẹn' },
        { id: 'mp4', label: 'MP4', icon: Film, desc: 'Video chất lượng cao' },
        { id: 'png', label: 'PNG', icon: Image, desc: 'Screenshot hiện tại' }
    ];

    // Simulated export function (in real app would use html2canvas + gif.js)
    const handleExport = async () => {
        setExportStatus('exporting');
        setExportProgress(0);
        onExportStart();

        // Simulate export progress
        for (let i = 0; i <= 100; i += 10) {
            await new Promise(resolve => setTimeout(resolve, 200));
            setExportProgress(i);
        }

        setExportStatus('done');

        // Create a download
        if (exportFormat === 'png') {
            // For PNG, would capture current canvas
            const link = document.createElement('a');
            link.download = `gnn-epoch-${currentFrame}.png`;
            // In real implementation: link.href = canvas.toDataURL('image/png');
            link.href = 'data:image/png;base64,'; // Placeholder
            console.log('PNG export: Frame', currentFrame);
        } else {
            // For GIF/MP4, would compile frames
            console.log(`${exportFormat.toUpperCase()} export: ${frames.length || totalFrames} frames`);
        }

        onExportComplete(exportFormat);

        // Reset after 2s
        setTimeout(() => {
            setExportStatus('idle');
            setExportProgress(0);
        }, 2000);
    };

    return (
        <div className={`rounded-xl border p-4 ${c.card}`}>
            <div className="flex items-center gap-2 mb-4">
                <Download size={18} className={c.primary} />
                <h4 className={`font-semibold ${c.text}`}>Xuất trực quan hóa</h4>
            </div>

            {/* Format Selection */}
            <div className="grid grid-cols-3 gap-2 mb-4">
                {exportFormats.map(format => {
                    const Icon = format.icon;
                    const isSelected = exportFormat === format.id;

                    return (
                        <button
                            key={format.id}
                            onClick={() => setExportFormat(format.id)}
                            disabled={exportStatus === 'exporting'}
                            className={`p-3 rounded-lg text-center transition-all ${isSelected
                                    ? isDark
                                        ? 'bg-violet-500/20 border-2 border-violet-500 text-violet-300'
                                        : 'bg-red-50 border-2 border-red-500 text-red-700'
                                    : isDark
                                        ? 'bg-zinc-800 border border-zinc-700 text-zinc-400 hover:border-zinc-600'
                                        : 'bg-slate-50 border border-slate-200 text-slate-600 hover:border-slate-300'
                                }`}
                        >
                            <Icon size={20} className="mx-auto mb-1" />
                            <div className="text-sm font-medium">{format.label}</div>
                        </button>
                    );
                })}
            </div>

            {/* Format description */}
            <p className={`text-xs ${c.muted} mb-4`}>
                {exportFormats.find(f => f.id === exportFormat)?.desc}
                {exportFormat !== 'png' && ` (${frames.length || totalFrames} epochs)`}
            </p>

            {/* Export Progress */}
            {exportStatus === 'exporting' && (
                <div className="mb-4">
                    <div className="flex justify-between text-xs mb-1">
                        <span className={c.muted}>Đang xuất...</span>
                        <span className={c.text}>{exportProgress}%</span>
                    </div>
                    <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-zinc-700' : 'bg-slate-200'}`}>
                        <div
                            className={`h-full rounded-full transition-all ${isDark ? 'bg-violet-500' : 'bg-red-500'
                                }`}
                            style={{ width: `${exportProgress}%` }}
                        />
                    </div>
                </div>
            )}

            {/* Export Button */}
            <button
                onClick={handleExport}
                disabled={exportStatus === 'exporting'}
                className={`w-full py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${exportStatus === 'done'
                        ? 'bg-green-500 text-white'
                        : exportStatus === 'exporting'
                            ? isDark ? 'bg-zinc-700 text-zinc-400' : 'bg-slate-200 text-slate-500'
                            : isDark
                                ? 'bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-500/30'
                                : 'bg-red-600 hover:bg-red-700 text-white shadow-lg'
                    }`}
            >
                {exportStatus === 'exporting' && <Loader2 size={18} className="animate-spin" />}
                {exportStatus === 'done' && <CheckCircle size={18} />}
                {exportStatus === 'idle' && <Download size={18} />}

                {exportStatus === 'exporting' && 'Đang xuất...'}
                {exportStatus === 'done' && 'Hoàn thành!'}
                {exportStatus === 'idle' && `Xuất ${exportFormat.toUpperCase()}`}
            </button>

            {/* Quick PNG button */}
            {exportFormat !== 'png' && exportStatus === 'idle' && (
                <button
                    onClick={() => {
                        setExportFormat('png');
                        handleExport();
                    }}
                    className={`w-full mt-2 py-2 rounded-lg text-sm transition-all ${isDark
                            ? 'text-zinc-400 hover:bg-zinc-800'
                            : 'text-slate-500 hover:bg-slate-100'
                        }`}
                >
                    Hoặc chụp màn hình hiện tại
                </button>
            )}
        </div>
    );
};

export default ExportPanel;
