import { useState, useMemo } from 'react';
import { Search, Star, Download, Eye, Users, Globe, Filter } from 'lucide-react';
import useThemeStyles from '../hooks/useThemeStyles';
import useStore from '../store/useStore';
import * as db from '../data/db';
import ExperimentDetailView from '../components/views/ExperimentDetailView';
import StatCard from '../components/ui/StatCard';

const Community = () => {
    const { c, isDark } = useThemeStyles();
    const { user, starProject, downloadProject } = useStore();

    const [searchQuery, setSearchQuery] = useState('');
    const [filter, setFilter] = useState('popular');
    const [modelFilter, setModelFilter] = useState('all');
    const [taskFilter, setTaskFilter] = useState('all');
    const [selectedProject, setSelectedProject] = useState(null);

    // Get all public projects
    const publicProjects = db.getPublicProjects();

    // Sort and filter projects
    const filteredProjects = useMemo(() => {
        let results = publicProjects.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.tags?.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
            
            const matchesModel = modelFilter === 'all' || p.modelId === modelFilter;
            const matchesTask = taskFilter === 'all' || p.taskId === taskFilter;
            
            return matchesSearch && matchesModel && matchesTask;
        });

        // Sort based on filter
        switch (filter) {
            case 'popular':
                results.sort((a, b) => (b.stars || 0) - (a.stars || 0));
                break;
            case 'recent':
                results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
            case 'accuracy':
                results.sort((a, b) => (b.accuracy || 0) - (a.accuracy || 0));
                break;
            default:
                break;
        }

        return results;
    }, [publicProjects, searchQuery, filter, modelFilter, taskFilter]);

    // Get author info
    const getAuthor = (userId) => {
        return db.getUserById(userId);
    };

    const handleStar = (e, projectId) => {
        e.preventDefault();
        e.stopPropagation();
        if (user) {
            starProject(projectId);
        }
    };

    const handleDownload = (e, projectId) => {
        e.preventDefault();
        e.stopPropagation();
        if (user) {
            const result = downloadProject(projectId);
            if (result) {
                alert('Bắt đầu tải xuống dự án!');
            }
        }
    };

    if (selectedProject) {
        return (
            <ExperimentDetailView
                experiment={selectedProject}
                onBack={() => setSelectedProject(null)}
                isCommunity={true}
            />
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex justify-between items-start">
                <div>
                    <h1 className={`text-3xl font-bold ${c.title} mb-2`}>
                        Cộng đồng
                    </h1>
                    <p className={c.subtitle}>
                        Khám phá {publicProjects.length} dự án được chia sẻ bởi cộng đồng
                    </p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard icon={Users} label="Người dùng" value={db.getUsers().length} iconColor="primary" />
                <StatCard icon={Globe} label="Dự án công khai" value={publicProjects.length} iconColor="green" />
                <StatCard icon={Star} label="Tổng Stars" value={publicProjects.reduce((sum, p) => sum + (p.stars || 0), 0)} iconColor="amber" />
                <StatCard icon={Download} label="Tổng Downloads" value={publicProjects.reduce((sum, p) => sum + (p.downloads || 0), 0)} iconColor="blue" />
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col gap-4">
                {/* Search + Sort */}
                <div className="flex gap-4 items-center flex-wrap">
                    <div className="flex-1 min-w-[200px] relative">
                        <Search size={18} className={`absolute left-4 top-1/2 -translate-y-1/2 ${c.muted}`} />
                        <input
                            type="text"
                            placeholder="Tìm kiếm dự án, tác giả, tags..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className={`w-full pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 transition-all border ${c.input}`}
                        />
                    </div>

                    <div className={`flex border rounded-xl overflow-hidden ${c.border}`}>
                        {[
                            { value: 'popular', label: 'Phổ biến' },
                            { value: 'recent', label: 'Mới nhất' },
                            { value: 'accuracy', label: 'Accuracy' }
                        ].map(option => (
                            <button
                                key={option.value}
                                onClick={() => setFilter(option.value)}
                                className={`px-4 py-2 text-sm font-medium transition-colors ${filter === option.value
                                    ? c.primaryBg + ' text-white'
                                    : `${c.bgSolid} ${c.muted}`
                                    } ${option.value !== 'popular' ? `border-l ${c.border}` : ''}`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Model + Task Filters */}
                <div className="flex gap-3 items-center flex-wrap">
                    <div className="flex items-center gap-2">
                        <Filter size={16} className={c.muted} />
                        <span className={`text-sm ${c.muted}`}>Lọc theo:</span>
                    </div>
                    
                    {/* Model Filter */}
                    <select
                        value={modelFilter}
                        onChange={(e) => setModelFilter(e.target.value)}
                        className={`px-3 py-2 rounded-lg border text-sm font-medium ${c.input} cursor-pointer`}
                    >
                        <option value="all">Tất cả Model</option>
                        {db.MODELS.map(m => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                    </select>

                    {/* Task Filter */}
                    <select
                        value={taskFilter}
                        onChange={(e) => setTaskFilter(e.target.value)}
                        className={`px-3 py-2 rounded-lg border text-sm font-medium ${c.input} cursor-pointer`}
                    >
                        <option value="all">Tất cả Task</option>
                        {db.TASKS.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                    </select>

                    {/* Clear filters */}
                    {(modelFilter !== 'all' || taskFilter !== 'all') && (
                        <button
                            onClick={() => { setModelFilter('all'); setTaskFilter('all'); }}
                            className={`px-3 py-2 rounded-lg text-sm font-medium ${isDark ? 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'} transition-colors`}
                        >
                            Xóa bộ lọc
                        </button>
                    )}
                </div>
            </div>

            {/* Projects Grid */}
            {filteredProjects.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredProjects.map((project) => {
                        const author = getAuthor(project.userId);
                        return (
                            <div
                                key={project.id}
                                onClick={() => setSelectedProject(project)}
                                className={`rounded-2xl border p-6 cursor-pointer transition-all duration-300 hover:-translate-y-1 ${c.card} ${c.cardHover}`}
                            >
                                {/* Author */}
                                <div className="flex items-center gap-3 mb-4">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold ${isDark ? 'bg-gradient-to-br from-violet-500 to-fuchsia-500' : 'bg-gradient-to-br from-red-500 to-red-600'}`}>
                                        {author?.displayName?.charAt(0) || author?.username?.charAt(0) || '?'}
                                    </div>
                                    <div>
                                        <div className={`font-medium ${c.title}`}>{author?.displayName || author?.username || 'Unknown'}</div>
                                        <div className={`text-xs ${c.muted}`}>{author?.institution || '—'}</div>
                                    </div>
                                </div>

                                {/* Project Info */}
                                <h3 className={`text-lg font-bold ${c.title} mb-2 group-hover:${c.primaryText}`}>
                                    {project.name}
                                </h3>
                                <p className={`text-sm ${c.subtitle} mb-4 line-clamp-2`}>
                                    {project.description}
                                </p>

                                {/* Model Tag */}
                                <div className="flex items-center gap-2 mb-4">
                                    <span className={`text-xs px-2 py-1 rounded ${isDark ? 'bg-violet-500/10 text-violet-400' : 'bg-red-50 text-red-600'}`}>
                                        {project.modelId}
                                    </span>
                                    <span className={`text-xs px-2 py-1 rounded ${isDark ? 'bg-zinc-800 text-zinc-400' : 'bg-slate-100 text-slate-600'}`}>
                                        {db.TASKS.find(t => t.id === project.taskId)?.name || project.taskId}
                                    </span>
                                </div>

                                {/* Tags */}
                                {project.tags && project.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {project.tags.slice(0, 3).map(tag => (
                                            <span key={tag} className={`text-xs px-2 py-1 rounded ${isDark ? 'bg-zinc-800/50 text-zinc-400' : 'bg-slate-50 text-slate-500'}`}>
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                {/* Footer Stats */}
                                <div className={`pt-4 border-t flex items-center justify-between ${c.divider}`}>
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={(e) => handleStar(e, project.id)}
                                            className={`flex items-center gap-1.5 text-sm transition-colors ${isDark ? 'hover:text-amber-400' : 'hover:text-amber-600'} ${c.muted}`}
                                        >
                                            <Star size={14} /> {project.stars || 0}
                                        </button>
                                        <button
                                            onClick={(e) => handleDownload(e, project.id)}
                                            className={`flex items-center gap-1.5 text-sm transition-colors ${isDark ? 'hover:text-blue-400' : 'hover:text-blue-600'} ${c.muted}`}
                                        >
                                            <Download size={14} /> {project.downloads || 0}
                                        </button>
                                    </div>
                                    <div className={`font-bold ${c.primaryText}`}>
                                        {project.accuracy?.toFixed(1) || '—'}% Accuracy
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className={`rounded-2xl border ${c.card} p-12 text-center`}>
                    <Users size={48} className={`mx-auto mb-4 ${c.muted} opacity-50`} />
                    <p className={`text-lg font-medium ${c.title} mb-2`}>
                        {searchQuery ? 'Không tìm thấy dự án' : 'Chưa có dự án công khai'}
                    </p>
                    <p className={`text-sm ${c.muted}`}>
                        {searchQuery ? 'Thử tìm kiếm với từ khóa khác' : 'Hãy là người đầu tiên chia sẻ dự án!'}
                    </p>
                </div>
            )}
        </div>
    );
};

export default Community;
