import { Link } from 'react-router-dom';
import { ArrowRight, Network, Layers, Cpu, Globe, Lock, Calendar, Share2, Database, Activity } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import useThemeStyles from '../../hooks/useThemeStyles';

// --- HELPERS ---
const getAccuracyColor = (acc, isDark) => {
  if (!acc && acc !== 0) return isDark ? 'text-slate-500' : 'text-slate-400';
  if (acc >= 90) return isDark ? 'text-emerald-400' : 'text-emerald-600';
  if (acc >= 75) return isDark ? 'text-blue-400' : 'text-blue-600';
  return isDark ? 'text-amber-400' : 'text-amber-600';
};

const ModelIcon = ({ model }) => {
  const modelUpper = model?.toUpperCase() || '';
  if (modelUpper.includes('GCN')) return <Network size={14} />;
  if (modelUpper.includes('GAT')) return <Layers size={14} />;
  return <Cpu size={14} />;
};

const getModelColor = (model, isDark) => {
  const modelUpper = model?.toUpperCase() || '';
  if (modelUpper.includes('GCN')) return isDark ? 'bg-red-500/10 text-red-400 border-red-500/30' : 'bg-red-50 text-red-600 border-red-200';
  if (modelUpper.includes('GAT')) return isDark ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' : 'bg-blue-50 text-blue-600 border-blue-200';
  if (modelUpper.includes('SAGE')) return isDark ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'bg-green-50 text-green-600 border-green-200';
  return isDark ? 'bg-violet-500/10 text-violet-400 border-violet-500/30' : 'bg-slate-100 text-slate-700 border-slate-200';
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('vi-VN', { day: 'numeric', month: 'short', year: 'numeric' });
};

// --- COMPONENT CHÍNH ---
export const ProjectCard = ({ project, variant = 'list', linkTo, showStats, onShare }) => {
  const { isDark } = useThemeStyles();
  const isGrid = variant === 'grid';
  
  // Data extraction
  const name = project.name || 'Untitled';
  const accuracy = project.accuracy ? project.accuracy.toFixed(1) : '--';
  const model = project.modelId || project.model || 'GCN';
  const task = project.taskName || project.task || 'Phân loại nút';
  const description = project.description || '';
  const status = project.status || 'Bản nháp';
  const isPublic = project.isPublic || false; // Kiểm tra trạng thái Public/Private
  const createdAt = project.createdAt;
  const nodes = project.nodes;
  const edges = project.edges;
  
  const displayStats = showStats !== undefined ? showStats : isGrid;
  const to = linkTo || `/experiment/${project.id}`;

  // Styles
  const bgClass = isDark ? 'bg-[#1A1A24]' : 'bg-white';
  const borderClass = isDark ? 'border-[#2A2A3C]' : 'border-slate-200';
  const hoverClass = isDark 
    ? 'hover:border-violet-500/50 hover:shadow-[0_0_20px_rgba(139,92,246,0.1)]' 
    : 'hover:border-red-200 hover:shadow-lg';

  // Layout container styles
  const containerLayout = isGrid
    ? `rounded-2xl p-6 flex flex-col h-full hover:-translate-y-1`
    : `rounded-xl p-5 flex items-center gap-6`; 

  return (
    <Link to={to} className={`relative group transition-all duration-300 border ${bgClass} ${borderClass} ${hoverClass} ${containerLayout}`}>
      
      {/* === GRID VIEW: SHARE BUTTON (Fixed Top Right) === */}
      {/* Chỉ hiện khi: Grid View AND Có hàm onShare AND Private (!isPublic) AND Đã hoàn thành */}
      {isGrid && onShare && !isPublic && status === 'Hoàn thành' && (
        <button 
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onShare(project); }}
          className={`absolute top-4 right-4 z-20 p-2 rounded-lg transition-all
            ${isDark 
              ? 'bg-zinc-800 text-violet-400 hover:bg-violet-600 hover:text-white border border-zinc-700' 
              : 'bg-white text-slate-500 hover:bg-red-600 hover:text-white border border-slate-200 shadow-sm'
            }`}
          title="Chia sẻ dự án"
        >
          <Share2 size={16} />
        </button>
      )}

      {/* === ICON AREA === */}
      <div className="flex-shrink-0">
        <div className={`
          flex items-center justify-center font-bold text-white rounded-2xl shadow-sm
          ${isDark ? 'bg-gradient-to-br from-violet-500 to-violet-700' : 'bg-gradient-to-br from-red-500 to-red-600'}
          ${isGrid ? 'w-14 h-14 text-xl mb-4' : 'w-14 h-14 text-xl'}
        `}>
          {name.charAt(0).toUpperCase()}
        </div>
      </div>

      {/* === MAIN INFO AREA === */}
      <div className={`flex-1 min-w-0 flex flex-col ${isGrid ? 'h-full' : 'justify-center'}`}>
        
        {/* Title Row */}
        <div className="flex items-center gap-2 mb-1.5">
          <h3 className={`font-bold truncate text-lg leading-tight ${isDark ? 'text-zinc-100' : 'text-slate-900'}`}>
            {name}
          </h3>
          
          {/* Privacy Icon */}
          <div className={`flex-shrink-0 p-1 rounded-md ${isDark ? 'bg-zinc-800/80' : 'bg-slate-100'}`} title={isPublic ? "Công khai" : "Riêng tư"}>
            {isPublic 
              ? <Globe size={12} className={isDark ? 'text-green-400' : 'text-green-600'} /> 
              : <Lock size={12} className={isDark ? 'text-zinc-500' : 'text-slate-400'} />
            }
          </div>
        </div>

        {/* --- GRID VIEW CONTENT --- */}
        {isGrid && (
          <div className="flex flex-col h-full">
             {/* Tags Row: Model + Task */}
             <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded border text-xs font-medium ${getModelColor(model, isDark)}`}>
                  <ModelIcon model={model} /> {model}
                </span>

                {/* Task Badge Riêng biệt */}
                <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded border text-xs font-medium
                  ${isDark 
                    ? 'bg-zinc-800 border-zinc-700 text-zinc-300' 
                    : 'bg-slate-100 border-slate-200 text-slate-600'}
                `}>
                  <Activity size={12} /> {task}
                </span>
             </div>

             {/* Description & Date */}
             <div className={`text-xs mb-4 ${isDark ? 'text-zinc-500' : 'text-slate-500'}`}>
                <div className="flex items-center gap-2 mb-2 opacity-80">
                  <Calendar size={12} /> {formatDate(createdAt)}
                </div>
                {description && <p className="line-clamp-2 opacity-90">{description}</p>}
             </div>

             {/* Stats Box */}
             {displayStats && (nodes !== undefined || edges !== undefined) && (
              <div className={`
                mt-auto flex items-center justify-between py-2 px-3 rounded-lg text-xs border
                ${isDark ? 'bg-zinc-900/50 border-zinc-800 text-zinc-400' : 'bg-slate-50 border-slate-100 text-slate-500'}
              `}>
                <div className="flex items-center gap-2">
                   <Database size={12} className="opacity-70"/>
                   <span>{nodes?.toLocaleString()} nút</span>
                </div>
                <div className="w-px h-3 bg-current opacity-20"></div>
                <span>{edges?.toLocaleString()} cạnh</span>
              </div>
            )}
          </div>
        )}

        {/* --- LIST VIEW CONTENT --- */}
        {!isGrid && (
          <div className="flex flex-col gap-1">
             <div className={`text-sm font-medium ${isDark ? 'text-zinc-300' : 'text-slate-600'}`}>
               {task}
             </div>
             <div className="flex items-center gap-3 text-xs opacity-80 mt-0.5">
                <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border ${getModelColor(model, isDark)}`}>
                  {model}
                </span>
                <span className={`flex items-center gap-1 ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>
                  <Calendar size={12}/> {formatDate(createdAt)}
                </span>
             </div>
          </div>
        )}
      </div>

      {/* === ACTION / STATUS AREA === */}
      <div className={`
        flex items-center flex-shrink-0
        ${isGrid 
          ? `mt-4 pt-3 border-t w-full justify-between items-end ${isDark ? 'border-[#2A2A3C]' : 'border-slate-100'}` 
          : 'gap-6 pl-6 ml-2 sm:border-l border-transparent sm:border-slate-100 sm:dark:border-zinc-800' 
        }
      `}>
        
        {/* Accuracy */}
        <div className={isGrid ? '' : 'text-right min-w-[80px]'}>
          <div className={`text-xl font-bold leading-none ${getAccuracyColor(project.accuracy, isDark)}`}>
            {accuracy}%
          </div>
          <div className={`text-[10px] uppercase font-bold tracking-wider mt-1 opacity-60 ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>
            Accuracy
          </div>
        </div>

        {/* List View Actions Row */}
        {!isGrid && (
            <div className="flex items-center gap-4">
                {/* Share Button: Chỉ hiện khi Private (!isPublic) */}
                {onShare && !isPublic && status === 'Hoàn thành' && (
                    <button 
                      onClick={(e) => {e.preventDefault(); e.stopPropagation(); onShare(project)}} 
                      className={`
                        p-2 rounded-lg transition-all
                        ${isDark 
                          ? 'text-zinc-500 hover:bg-zinc-800 hover:text-violet-400' 
                          : 'text-slate-400 hover:bg-red-50 hover:text-red-600'
                        }
                      `}
                      title="Chia sẻ"
                    >
                        <Share2 size={18} />
                    </button>
                )}
                
                <StatusBadge status={status} />
                
                <div className={`
                  p-2 rounded-full transition-transform group-hover:translate-x-1
                  ${isDark ? 'text-zinc-600 group-hover:text-violet-400' : 'text-slate-300 group-hover:text-red-600'}
                `}>
                  <ArrowRight size={20} />
                </div>
            </div>
        )}

        {/* Grid View Status Only */}
        {isGrid && <StatusBadge status={status} />}
      </div>
    </Link>
  );
};

export default ProjectCard;