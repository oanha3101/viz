import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Grid, List, Search, Filter, Network, Globe, Share2, X } from 'lucide-react';
import useThemeStyles from '../hooks/useThemeStyles';
import useStore from '../store/useStore';
import * as db from '../data/db';
import StatusBadge from '../components/ui/StatusBadge';
import ProjectCard from '../components/ui/ProjectCard';

const History = () => {
    const { c, isDark } = useThemeStyles();
    const { user, getProjects } = useStore();
    const [viewMode, setViewMode] = useState('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'Hoàn thành', 'Đang huấn luyện', 'Thất bại', 'Bản nháp'

    // Publish Modal State
    const { publishProject } = useStore();
    const [showPublishModal, setShowPublishModal] = useState(false);
    const [publishingProject, setPublishingProject] = useState(null);
    const [noteContent, setNoteContent] = useState('');

    const handlePublishClick = (e, project) => {
        e.preventDefault();
        e.stopPropagation();
        setPublishingProject(project);
        setNoteContent(project.noteContent || `# ${project.name}\n\n## Giới thiệu\nViết mô tả ngắn gọn về dự án...\n\n## Phương pháp\nMô tả cách tiếp cận...\n\n## Kết quả\nPhân tích kết quả đạt được...`);
        setShowPublishModal(true);
    };

    const confirmPublish = () => {
        if (publishingProject && publishProject) {
            publishProject(publishingProject.id, noteContent);
            setShowPublishModal(false);
            setPublishingProject(null);
        }
    };

    // Get projects based on filter
    const allProjects = getProjects();

    const filteredProjects = allProjects.filter(p => {
        // User filter (My Projects only)
        if (!user || p.userId !== user.id) return false;

        // Search filtering
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            db.TASKS.find(t => t.id === p.taskId)?.name.toLowerCase().includes(searchQuery.toLowerCase());

        if (!matchesSearch) return false;

        // Status filtering (only for my projects)
        if (statusFilter !== 'all' && p.status !== statusFilter) return false;

        return true;
    });



    return (
        <div className="space-y-8 min-h-screen">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className={`text-3xl font-bold ${c.title} mb-2`}>
                        Dự án của tôi
                    </h1>
                    <p className={c.subtitle}>
                        Quản lý, theo dõi và chia sẻ các dự án huấn luyện của bạn
                    </p>
                </div>

                <Link
                    to="/studio"
                    className={`inline-flex items-center gap-2 px-5 py-2.5 ${c.primaryBg} text-white font-medium rounded-xl shadow-lg transition-all hover:opacity-90`}
                >
                    <Plus size={18} /> Dự án mới
                </Link>
            </div>

            {/* Sub-filters for My Projects */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="flex-1 w-full md:w-auto relative">
                    <Search size={18} className={`absolute left-4 top-1/2 -translate-y-1/2 ${c.muted}`} />
                    <input
                        type="text"
                        placeholder="Tìm kiếm dự án..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`w-full pl-12 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 transition-all border ${c.input}`}
                    />
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto scrollbar-hide">
                    {[
                        { id: 'all', label: 'Tất cả' },
                        { id: 'Hoàn thành', label: 'Hoàn thành' },
                        { id: 'Đang huấn luyện', label: 'Running' },
                        { id: 'Thất bại', label: 'Thất bại' },
                        { id: 'Bản nháp', label: 'Bản nháp' }
                    ].map(filter => (
                        <button
                            key={filter.id}
                            onClick={() => setStatusFilter(filter.id)}
                            className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors whitespace-nowrap ${statusFilter === filter.id
                                    ? isDark
                                        ? 'bg-violet-500/20 text-violet-300 border-violet-500/50'
                                        : 'bg-red-50 text-red-600 border-red-200'
                                    : isDark
                                        ? 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-zinc-500'
                                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                                }`}
                        >
                            {filter.label}
                        </button>
                    ))}
                </div>

                <div className={`flex border rounded-xl overflow-hidden ${c.border} shrink-0`}>
                    <button
                        onClick={() => setViewMode('grid')}
                        className={`p-2 transition-colors ${viewMode === 'grid' ? c.primaryBg + ' text-white' : `${c.bgSolid} ${c.muted}`}`}
                    >
                        <Grid size={18} />
                    </button>
                    <button
                        onClick={() => setViewMode('list')}
                        className={`p-2 border-l transition-colors ${c.border} ${viewMode === 'list' ? c.primaryBg + ' text-white' : `${c.bgSolid} ${c.muted}`}`}
                    >
                        <List size={18} />
                    </button>
                </div>
            </div>

            {/* View Mode & Count */}
            <div className={`text-sm ${c.subtitle}`}>
                Hiển thị <strong>{filteredProjects.length}</strong> dự án
            </div>

            {/* Projects Grid/List */}
            {filteredProjects.length > 0 ? (
                viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {filteredProjects.map((project) => {
                            const isOwn = user && project.userId === user.id;
                            return (
                                <ProjectCard
                                    key={project.id}
                                    project={project}
                                    variant="grid"
                                    showStats={true}
                                    onShare={isOwn ? (p) => handlePublishClick(null, p) : undefined}
                                />
                            );
                        })}
                    </div>
                ) : (
                    <div className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {filteredProjects.map((project) => {
                            const isOwn = user && project.userId === user.id;
                            return (
                                <ProjectCard
                                    key={project.id}
                                    project={project}
                                    variant="list"
                                    showStats={true}
                                    onShare={isOwn ? (p) => handlePublishClick(null, p) : undefined}
                                />
                            );
                        })}
                    </div>
                )
            ) : (
                <div className={`rounded-2xl border ${c.card} p-12 text-center`}>
                    <Network size={48} className={`mx-auto mb-4 ${c.muted} opacity-50`} />
                    <p className={`text-lg font-medium ${c.title} mb-2`}>
                        {searchQuery ? 'Không tìm thấy dự án' : 'Bạn chưa có dự án nào'}
                    </p>
                    <p className={`text-sm ${c.muted} mb-6`}>
                        {searchQuery ? 'Thử tìm kiếm với từ khóa khác' : 'Bắt đầu bằng cách tạo dự án đầu tiên của bạn'}
                    </p>
                    {!searchQuery && (
                        <Link
                            to="/studio"
                            className={`inline-flex items-center gap-2 px-5 py-2.5 ${c.primaryBg} text-white font-medium rounded-xl shadow-lg transition-all`}
                        >
                            <Plus size={18} /> Tạo dự án mới
                        </Link>
                    )}
                </div>
            )}
            {/* Publish Modal */}
            {showPublishModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowPublishModal(false)} />
                    <div className={`relative w-full max-w-2xl rounded-2xl border shadow-2xl flex flex-col max-h-[90vh] ${c.card} ${c.border} animate-in fade-in zoom-in-95 duration-200`}>
                        <div className={`p-4 border-b flex justify-between items-center ${c.border}`}>
                            <h3 className={`text-lg font-bold ${c.title}`}>Chia sẻ dự án với cộng đồng</h3>
                            <button onClick={() => setShowPublishModal(false)} className={`p-2 rounded-lg ${c.bgHover} ${c.muted}`}>
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto flex-1">
                            <div className={`bg-blue-500/10 border border-blue-500/20 text-blue-500 p-4 rounded-xl text-sm mb-6 flex gap-3`}>
                                <Globe size={20} className="flex-shrink-0" />
                                <div>
                                    <p className="font-bold mb-1">Dự án sẽ được công khai</p>
                                    <p>Mọi người trong cộng đồng sẽ có thể xem, tải xuống và đánh giá dự án của bạn. Hãy thêm ghi chú chi tiết để mọi người hiểu rõ hơn về nghiên cứu của bạn.</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className={`block text-sm font-medium ${c.title}`}>Ghi chú nghiên cứu (Markdown)</label>
                                <textarea
                                    value={noteContent}
                                    onChange={(e) => setNoteContent(e.target.value)}
                                    className={`w-full h-64 p-4 rounded-xl border font-mono text-sm resize-none focus:outline-none focus:ring-2 ${c.input}`}
                                    placeholder="# Tiêu đề..."
                                />
                                <p className={`text-xs ${c.muted}`}>Hỗ trợ định dạng Markdown cơ bản (tiêu đề, in đậm, danh sách...)</p>
                            </div>
                        </div>

                        <div className={`p-4 border-t flex justify-end gap-3 ${c.border}`}>
                            <button
                                onClick={() => setShowPublishModal(false)}
                                className={`px-4 py-2 rounded-xl font-medium ${c.bgHover} ${c.text}`}
                            >
                                Hủy
                            </button>
                            <button
                                onClick={confirmPublish}
                                className={`flex items-center gap-2 px-6 py-2 rounded-xl text-white font-medium shadow-lg transition-all ${c.primaryBg} hover:opacity-90`}
                            >
                                <Globe size={18} /> Chia sẻ ngay
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default History;
