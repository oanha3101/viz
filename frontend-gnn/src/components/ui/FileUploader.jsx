import { useState, useRef } from 'react';
import { Upload, FileText, X, CheckCircle, AlertCircle, FileJson, Table } from 'lucide-react';
import * as XLSX from 'xlsx';
import useStore from '../../store/useStore';

const FileUploader = ({
    label,
    accept = '.csv,.xlsx,.xls,.json',
    onFileSelect,
    description,
    previewRows = 5
}) => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [error, setError] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const inputRef = useRef(null);

    const { theme } = useStore();
    const isDark = theme === 'dark';

    // Theme colors - matching Studio's neon glow style
    const c = {
        label: isDark ? 'text-zinc-300' : 'text-slate-700',
        removeBtn: isDark ? 'text-red-400 hover:text-red-300' : 'text-red-500 hover:text-red-700',
        dropZone: isDark
            ? 'border-violet-500/30 bg-[#12121A]/80 backdrop-blur-sm hover:border-violet-500/50 hover:bg-violet-500/10 hover:shadow-[0_0_15px_rgba(139,92,246,0.15)] transition-all duration-300'
            : 'border-slate-200 hover:border-red-300 hover:bg-red-50/50 transition-all duration-300',
        dropZoneDragging: isDark
            ? 'border-violet-500 bg-violet-500/20 shadow-[0_0_20px_rgba(139,92,246,0.3)]'
            : 'border-red-500 bg-red-50',
        dropZoneError: isDark ? 'border-red-500/50 bg-red-500/10' : 'border-red-400 bg-red-50',
        iconBg: isDark ? 'bg-violet-500/10' : 'bg-slate-100',
        iconDragging: isDark ? 'bg-violet-500/20' : 'bg-red-100',
        icon: isDark ? 'text-violet-400' : 'text-slate-400',
        iconActive: isDark ? 'text-violet-300' : 'text-red-500',
        text: isDark ? 'text-zinc-300' : 'text-slate-700',
        textMuted: isDark ? 'text-zinc-500' : 'text-slate-500',
        browse: isDark ? 'text-violet-400 font-medium hover:text-violet-300' : 'text-red-600 hover:text-red-700',
        fileCard: isDark
            ? 'border-violet-500/30 bg-[#12121A]/80 backdrop-blur-sm shadow-[0_0_15px_rgba(139,92,246,0.15)] transition-all duration-300'
            : 'border-slate-200 bg-slate-50',
        fileInfo: isDark ? 'bg-[#12121A] border-[#2A2A3C]' : 'bg-white border-slate-200',
        fileName: isDark ? 'text-white' : 'text-slate-800',
        tableBorder: isDark ? 'border-violet-500/20' : 'border-slate-200',
        tableHeader: isDark ? 'bg-violet-500/10' : 'bg-slate-100',
        tableHeaderText: isDark ? 'text-zinc-300' : 'text-slate-700',
        tableRow: isDark ? 'bg-[#12121A]/50 border-violet-500/10 hover:bg-violet-500/5 transition-colors' : 'bg-white border-slate-100',
        tableCell: isDark ? 'text-zinc-400' : 'text-slate-600',
        tableFooter: isDark ? 'bg-[#12121A] border-[#2A2A3C]' : 'bg-slate-50 border-slate-200',
        error: isDark ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-red-50 border-red-100 text-red-600',
    };

    const parseCSV = (text) => {
        const lines = text.trim().split('\n');
        const headers = lines[0].split(',').map(h => h.trim());
        const rows = lines.slice(1).map(line => {
            const values = line.split(',').map(v => v.trim());
            const row = {};
            headers.forEach((h, i) => row[h] = values[i] || '');
            return row;
        });
        return { headers, rows };
    };

    const parseJSON = (text) => {
        try {
            const data = JSON.parse(text);
            if (!Array.isArray(data)) throw new Error('JSON data must be an array of objects');
            if (data.length === 0) return { headers: [], rows: [] };

            const headers = Object.keys(data[0]);
            return { headers, rows: data };
        } catch (e) {
            throw new Error('Invalid JSON format');
        }
    };

    const parseExcel = async (file) => {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data);
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (jsonData.length === 0) return { headers: [], rows: [] };

        const headers = jsonData[0];
        const rows = jsonData.slice(1).map(row => {
            const rowObj = {};
            headers.forEach((h, i) => rowObj[h] = row[i]);
            return rowObj;
        });

        return { headers, rows };
    };

    const handleFile = async (selectedFile) => {
        if (!selectedFile) return;

        if (!selectedFile.name.match(/\.(csv|xlsx|xls|json)$/i)) {
            setError('Please upload a CSV, Excel, or JSON file');
            return;
        }

        setError(null);

        try {
            let parsed;
            if (selectedFile.name.endsWith('.json')) {
                const text = await selectedFile.text();
                parsed = parseJSON(text);
            } else if (selectedFile.name.match(/\.(xlsx|xls)$/i)) {
                parsed = await parseExcel(selectedFile);
            } else {
                const text = await selectedFile.text();
                parsed = parseCSV(text);
            }

            setFile(selectedFile);
            setPreview(parsed);
            onFileSelect?.(selectedFile, parsed);
        } catch (err) {
            console.error(err);
            setError('Failed to parse file: ' + err.message);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files[0];
        handleFile(droppedFile);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const clearFile = () => {
        setFile(null);
        setPreview(null);
        setError(null);
        if (inputRef.current) inputRef.current.value = '';
        onFileSelect?.(null, null);
    };

    const getFileIcon = () => {
        if (file?.name.endsWith('.json')) return <FileJson size={20} className="text-orange-500" />;
        if (file?.name.match(/\.(xlsx|xls)$/i)) return <Table size={20} className="text-green-500" />;
        return <FileText size={20} className={isDark ? 'text-cyan-400' : 'text-blue-600'} />;
    };

    return (
        <div className="space-y-4">
            {/* Label */}
            <div className="flex items-center justify-between">
                <label className={`text-sm font-medium ${c.label}`}>{label}</label>
                {file && (
                    <button
                        onClick={clearFile}
                        className={`text-xs ${c.removeBtn} flex items-center gap-1`}
                    >
                        <X size={14} /> Remove
                    </button>
                )}
            </div>

            {/* Drop Zone */}
            {!file ? (
                <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onClick={() => inputRef.current?.click()}
                    className={`
                        relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
                        transition-all duration-200
                        ${isDragging ? c.dropZoneDragging : c.dropZone}
                        ${error ? c.dropZoneError : ''}
                    `}
                >
                    <input
                        ref={inputRef}
                        type="file"
                        accept={accept}
                        onChange={(e) => handleFile(e.target.files[0])}
                        className="hidden"
                    />

                    <div className="flex flex-col items-center gap-3">
                        <div className={`
                            w-12 h-12 rounded-xl flex items-center justify-center
                            ${isDragging ? c.iconDragging : c.iconBg}
                        `}>
                            <Upload size={24} className={isDragging ? c.iconActive : c.icon} />
                        </div>
                        <div>
                            <p className={`text-sm font-medium ${c.text}`}>
                                Drop your file here or <span className={c.browse}>browse</span>
                            </p>
                            <p className={`text-xs ${c.textMuted} mt-1`}>
                                Supports CSV, Excel, JSON
                            </p>
                        </div>
                    </div>
                </div>
            ) : (
                /* File Selected */
                <div className={`border rounded-xl p-4 ${c.fileCard}`}>
                    <div className="flex items-center gap-3 mb-4">
                        <div className={`w-10 h-10 border rounded-lg flex items-center justify-center shadow-sm ${c.fileInfo}`}>
                            {getFileIcon()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium ${c.fileName} truncate`}>{file.name}</p>
                            <p className={`text-xs ${c.textMuted}`}>
                                {(file.size / 1024).toFixed(1)} KB • {preview?.rows.length || 0} rows
                            </p>
                        </div>
                        <CheckCircle size={20} className="text-green-500" />
                    </div>

                    {/* Preview Table */}
                    {preview && preview.rows.length > 0 && (
                        <div className={`overflow-x-auto rounded-lg border ${c.tableBorder}`}>
                            <table className="w-full text-xs">
                                <thead>
                                    <tr className={`border-b ${c.tableHeader} ${c.tableBorder}`}>
                                        {preview.headers.map((h, i) => (
                                            <th key={i} className={`px-3 py-2 text-left font-medium ${c.tableHeaderText} whitespace-nowrap`}>
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {preview.rows.slice(0, previewRows).map((row, i) => (
                                        <tr key={i} className={`border-b last:border-0 ${c.tableRow}`}>
                                            {preview.headers.map((h, j) => (
                                                <td key={j} className={`px-3 py-2 ${c.tableCell} whitespace-nowrap`}>
                                                    {row[h] !== undefined ? String(row[h]) : '-'}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {preview.rows.length > previewRows && (
                                <p className={`text-xs ${c.textMuted} text-center py-2 border-t ${c.tableFooter}`}>
                                    ... and {preview.rows.length - previewRows} more rows
                                </p>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Error */}
            {error && (
                <div className={`flex items-center gap-2 text-sm p-3 rounded-lg border ${c.error}`}>
                    <AlertCircle size={16} />
                    <span>{error}</span>
                </div>
            )}
        </div>
    );
};

export default FileUploader;
