import { useState, useRef, useEffect } from 'react';
import {
    User, Mail, Calendar, Building2, Star, Download, Activity,
    MapPin, Link as LinkIcon, Edit3, Camera, X, Check,
    ChevronRight, CheckCircle, AlertCircle, Play, Share2, Eye,
    Bookmark, Globe, Lock, BarChart3, ArrowLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';
import useThemeStyles from '../hooks/useThemeStyles';
import useStore from '../store/useStore';
import * as db from '../data/db';
import ExperimentDetailView from '../components/views/ExperimentDetailView';
import ProjectCard from '../components/ui/ProjectCard';

const Profile = () => {
    const { c, isDark } = useThemeStyles();
    const { user: authUser, updateProfile, getExperiments } = useStore();
    const [isEditing, setIsEditing] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');
    const [selectedExperiment, setSelectedExperiment] = useState(null);
    const [showFollowModal, setShowFollowModal] = useState(null); // 'followers' | 'following' | null
    const fileInputRef = useRef(null);

    // Profile Data - Initialize from authUser if available, otherwise use mock
    const [profile, setProfile] = useState({
        username: authUser?.username || 'admin13',
        displayName: authUser?.displayName || 'Nguyễn Thanh Huyền',
        bio: authUser?.bio || 'Nghiên cứu sinh về Graph Neural Networks | Đam mê AI và Deep Learning | DUT',
        email: authUser?.email || 'admin13@dut.udn.vn',
        institution: authUser?.institution || 'Đại học Bách khoa Đà Nẵng',
        location: authUser?.city || 'Đà Nẵng, Việt Nam',
        website: 'github.com/admin13',
        joinDate: authUser?.createdAt ? new Date(authUser.createdAt).toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' }) : 'Tháng 1, 2024',
        avatar: authUser?.avatarUrl || null,
        avatarInitial: (authUser?.displayName || authUser?.username || 'A').charAt(0).toUpperCase(),
        followers: 24,
        following: 12
    });

    const [editData, setEditData] = useState({ ...profile });
    const [avatarPreview, setAvatarPreview] = useState(null);

    // Update internal state if authUser changes
    useEffect(() => {
        if (authUser) {
            const updatedProfile = {
                ...profile,
                username: authUser.username,
                displayName: authUser.displayName,
                bio: authUser.bio,
                email: authUser.email,
                institution: authUser.institution,
                location: authUser.city,
                avatar: authUser.avatarUrl,
                avatarInitial: (authUser.displayName || authUser.username || 'A').charAt(0).toUpperCase(),
            };
            setProfile(updatedProfile);
            setEditData(updatedProfile);
        }
    }, [authUser]);

    // Stats
    const stats = authUser?.stats || {
        projects: 12,
        experiments: 45,
        stars: 128
    };

    // Mock Followers Data
    const followers = [
        { id: 1, name: 'Trần Văn Minh', username: 'tranminh', avatar: 'T', institution: 'ĐH Bách khoa HN' },
        { id: 2, name: 'Lê Thị Hạnh', username: 'lehanh', avatar: 'L', institution: 'ĐH Công nghệ TT' },
        { id: 3, name: 'Nguyễn Hoàng Nam', username: 'hoangnam', avatar: 'N', institution: 'ĐH KHTN HCM' },
        { id: 4, name: 'Phạm Thị Lan', username: 'phamlan', avatar: 'P', institution: 'ĐH Bách khoa ĐN' },
        { id: 5, name: 'Võ Quốc Dũng', username: 'vqdung', avatar: 'V', institution: 'FPT University' }
    ];

    // Mock Following Data
    const following = [
        { id: 1, name: 'Sarah Chen', username: 'sarahchen', avatar: 'S', institution: 'Stanford University' },
        { id: 2, name: 'Mike Ross', username: 'mikeross', avatar: 'M', institution: 'MIT' },
        { id: 3, name: 'Emily Dao', username: 'emilydao', avatar: 'E', institution: 'Google Research' }
    ];

    // Real data from store
    const userProjects = authUser ? db.getProjectsByUser(authUser.id) : [];
    const publicExperiments = userProjects.filter(p => p.isPublic);
    const privateExperiments = userProjects.filter(p => !p.isPublic);
    const experimentsList = getExperiments().filter(e => e.userId === authUser?.id);

    // Monthly experiment data
    const monthlyData = [
        { month: 'T1', count: 2 },
        { month: 'T2', count: 1 },
        { month: 'T3', count: 3 },
        { month: 'T4', count: 0 },
        { month: 'T5', count: 2 },
        { month: 'T6', count: 4 },
        { month: 'T7', count: 1 },
        { month: 'T8', count: 2 },
        { month: 'T9', count: 3 },
        { month: 'T10', count: 1 },
        { month: 'T11', count: 2 },
        { month: 'T12', count: 1 }
    ];
    const maxMonthlyCount = Math.max(...monthlyData.map(d => d.count), 1);

    const tabs = [
        { id: 'overview', label: 'Tổng quan' },
        { id: 'public', label: 'Công khai', count: publicExperiments.length },
        { id: 'private', label: 'Riêng tư', count: privateExperiments.length },
    ];

    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result);
                setEditData({ ...editData, avatar: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        const result = updateProfile({
            ...authUser,
            displayName: editData.displayName,
            bio: editData.bio,
            institution: editData.institution,
            city: editData.location,
            email: editData.email,
            avatarUrl: avatarPreview || editData.avatar
        });

        if (result.success) {
            setIsEditing(false);
            setAvatarPreview(null);
        }
    };

    const handleCancel = () => {
        setEditData({ ...profile });
        setAvatarPreview(null);
        setIsEditing(false);
    };

    const inputClass = `w-full px-3 py-2 rounded-lg border text-sm transition-all focus:outline-none focus:ring-2 ${isDark
        ? 'bg-[#1A1A24] border-violet-500/30 text-white focus:ring-violet-500/50'
        : 'bg-white border-slate-300 text-slate-900 focus:ring-red-500/50'}`;

    if (!authUser) {
        return (
            <div className={`text-center py-24 ${c.muted}`}>
                <User size={64} className="mx-auto mb-4 opacity-20" />
                <h2 className="text-xl font-bold mb-2">Chưa đăng nhập</h2>
                <p className="mb-6">Vui lòng đăng nhập để xem hồ sơ của bạn</p>
                <Link to="/login" className={`px-6 py-2 rounded-xl text-white font-medium ${c.primaryBg}`}>
                    Đăng nhập ngay
                </Link>
            </div>
        );
    }

    if (selectedExperiment) {
        return (
            <ExperimentDetailView
                experiment={selectedExperiment}
                onBack={() => setSelectedExperiment(null)}
                isCommunity={false}
            />
        );
    }

    return (
        <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Sidebar */}
            <div className="lg:w-80 flex-shrink-0 space-y-4">
                {/* Avatar */}
                <div className="relative">
                    <div className="relative group">
                        <div className={`w-full aspect-square max-w-[280px] mx-auto rounded-full overflow-hidden border-4 ${isDark
                            ? 'border-violet-500/30 shadow-[0_0_30px_rgba(139,92,246,0.2)]'
                            : 'border-slate-200 shadow-xl'}`}>
                            {(avatarPreview || profile.avatar) ? (
                                <img src={avatarPreview || profile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <div className={`w-full h-full flex items-center justify-center text-8xl font-bold text-white ${isDark
                                    ? 'bg-gradient-to-br from-violet-600 to-fuchsia-600'
                                    : 'bg-gradient-to-br from-red-500 to-red-600'}`}>
                                    {profile.avatarInitial}
                                </div>
                            )}
                        </div>
                        {isEditing && (
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className={`absolute bottom-4 right-4 p-3 rounded-full transition-all ${isDark
                                    ? 'bg-violet-600 hover:bg-violet-500 text-white shadow-lg'
                                    : 'bg-red-600 hover:bg-red-500 text-white shadow-lg'}`}
                            >
                                <Camera size={20} />
                            </button>
                        )}
                        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                    </div>
                </div>

                {/* Name & Username */}
                <div className="space-y-1">
                    {isEditing ? (
                        <input
                            type="text"
                            value={editData.displayName}
                            onChange={(e) => setEditData({ ...editData, displayName: e.target.value })}
                            className={`${inputClass} text-2xl font-bold`}
                            placeholder="Tên hiển thị"
                        />
                    ) : (
                        <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {profile.displayName}
                        </h1>
                    )}
                    <p className={`text-lg ${isDark ? 'text-zinc-500' : 'text-slate-500'}`}>
                        @{profile.username}
                    </p>
                </div>

                {/* Bio */}
                {isEditing ? (
                    <textarea
                        value={editData.bio}
                        onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                        rows={3}
                        className={inputClass}
                        placeholder="Giới thiệu bản thân..."
                    />
                ) : (
                    <p className={`text-sm ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                        {profile.bio || 'Chưa có giới thiệu'}
                    </p>
                )}

                {/* Edit/Save Buttons */}
                {!isEditing ? (
                    <button
                        onClick={() => { setEditData({ ...profile }); setIsEditing(true); }}
                        className={`w-full py-2 px-4 rounded-lg border font-medium transition-all ${isDark
                            ? 'border-violet-500/30 text-zinc-300 hover:border-violet-500 hover:bg-violet-500/10'
                            : 'border-slate-300 text-slate-700 hover:border-red-400 hover:bg-red-50'}`}
                    >
                        Chỉnh sửa hồ sơ
                    </button>
                ) : (
                    <div className="flex gap-2">
                        <button onClick={handleCancel} className={`flex-1 py-2 px-4 rounded-lg border ${isDark ? 'border-zinc-700 text-zinc-400' : 'border-slate-300 text-slate-500'}`}>
                            Hủy
                        </button>
                        <button onClick={handleSave} className={`flex-1 py-2 px-4 rounded-lg font-medium text-white ${isDark ? 'bg-violet-600 hover:bg-violet-500' : 'bg-red-600 hover:bg-red-500'}`}>
                            Lưu
                        </button>
                    </div>
                )}

                {/* Followers/Following - Clickable */}
                <div className={`flex items-center gap-4 text-sm ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                    <button
                        onClick={() => setShowFollowModal('followers')}
                        className={`flex items-center gap-1 hover:underline transition-colors ${isDark ? 'hover:text-white' : 'hover:text-slate-900'}`}
                    >
                        <User size={16} />
                        <strong className={isDark ? 'text-white' : 'text-slate-900'}>{profile.followers}</strong> người theo dõi
                    </button>
                    <span>·</span>
                    <button
                        onClick={() => setShowFollowModal('following')}
                        className={`hover:underline transition-colors ${isDark ? 'hover:text-white' : 'hover:text-slate-900'}`}
                    >
                        <strong className={isDark ? 'text-white' : 'text-slate-900'}>{profile.following}</strong> đang theo dõi
                    </button>
                </div>

                {/* Info Items */}
                <div className={`space-y-2 text-sm ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                    {isEditing ? (
                        <>
                            <div className="flex items-center gap-2">
                                <Building2 size={16} className="flex-shrink-0" />
                                <input type="text" value={editData.institution} onChange={(e) => setEditData({ ...editData, institution: e.target.value })} className={inputClass} placeholder="Tổ chức" />
                            </div>
                            <div className="flex items-center gap-2">
                                <MapPin size={16} className="flex-shrink-0" />
                                <input type="text" value={editData.location} onChange={(e) => setEditData({ ...editData, location: e.target.value })} className={inputClass} placeholder="Vị trí" />
                            </div>
                            <div className="flex items-center gap-2">
                                <Mail size={16} className="flex-shrink-0" />
                                <input type="email" value={editData.email} onChange={(e) => setEditData({ ...editData, email: e.target.value })} className={inputClass} placeholder="Email" />
                            </div>
                            <div className="flex items-center gap-2">
                                <LinkIcon size={16} className="flex-shrink-0" />
                                <input type="text" value={editData.website} onChange={(e) => setEditData({ ...editData, website: e.target.value })} className={inputClass} placeholder="Website" />
                            </div>
                        </>
                    ) : (
                        <>
                            {profile.institution && <div className="flex items-center gap-2"><Building2 size={16} /> {profile.institution}</div>}
                            {profile.location && <div className="flex items-center gap-2"><MapPin size={16} /> {profile.location}</div>}
                            <div className="flex items-center gap-2"><Mail size={16} /> {profile.email}</div>
                            {profile.website && <div className="flex items-center gap-2"><LinkIcon size={16} /> <a href={`https://${profile.website}`} className={isDark ? 'text-violet-400 hover:underline' : 'text-red-600 hover:underline'}>{profile.website}</a></div>}
                            <div className="flex items-center gap-2"><Calendar size={16} /> Tham gia {profile.joinDate}</div>
                        </>
                    )}
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 min-w-0 space-y-6">
                {/* Tabs */}
                <div className={`flex border-b ${isDark ? 'border-violet-500/20' : 'border-slate-200'}`}>
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-4 py-3 text-sm font-medium border-b-2 transition-all -mb-px ${activeTab === tab.id
                                ? isDark
                                    ? 'border-violet-500 text-white'
                                    : 'border-red-600 text-red-600'
                                : isDark
                                    ? 'border-transparent text-zinc-500 hover:text-zinc-300'
                                    : 'border-transparent text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            {tab.label}
                            {tab.count !== undefined && (
                                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${isDark ? 'bg-zinc-800' : 'bg-slate-200'}`}>
                                    {tab.count}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        {/* Featured Public Projects */}
                        <div>
                            <h2 className={`text-sm font-medium mb-3 flex items-center gap-2 ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                                <Globe size={16} /> Dự án công khai nổi bật
                            </h2>
                            {publicExperiments.length > 0 ? (
                                <div className="grid md:grid-cols-2 gap-4">
                                    {publicExperiments.slice(0, 4).map(exp => (
                                        <div
                                            key={exp.id}
                                            onClick={() => setSelectedExperiment(exp)}
                                            className={`p-4 rounded-xl border transition-all hover:-translate-y-0.5 cursor-pointer ${isDark
                                                ? 'bg-[#12121A]/60 border-violet-500/30 hover:border-violet-500/60'
                                                : 'bg-white border-slate-200 hover:border-red-300 hover:shadow-md'}`}
                                        >
                                            <div className="flex items-start justify-between mb-2">
                                                <h3 className={`font-semibold ${isDark ? 'text-violet-400' : 'text-red-600'}`}>{exp.name}</h3>
                                                <span className={`text-xs px-2 py-0.5 rounded ${isDark ? 'bg-violet-500/20 text-violet-300' : 'bg-red-50 text-red-600'}`}>
                                                    {exp.modelId}
                                                </span>
                                            </div>
                                            <p className={`text-xs mb-3 line-clamp-2 ${isDark ? 'text-zinc-500' : 'text-slate-500'}`}>{exp.description}</p>
                                            <div className={`flex items-center gap-4 text-xs ${isDark ? 'text-zinc-500' : 'text-slate-500'}`}>
                                                <span className={`font-medium ${isDark ? 'text-green-400' : 'text-green-600'}`}>{exp.accuracy}%</span>
                                                <span className="flex items-center gap-1"><Star size={12} /> {exp.stars}</span>
                                                <span className="flex items-center gap-1"><Download size={12} /> {exp.downloads}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className={`p-8 rounded-xl border ${c.card} text-center ${c.muted}`}>
                                    <Globe size={32} className="mx-auto mb-2 opacity-50" />
                                    <p>Chưa có dự án công khai</p>
                                </div>
                            )}
                        </div>

                        {/* Monthly Activity Chart */}
                        <div className={`p-4 rounded-xl border ${isDark ? 'bg-[#12121A]/60 border-violet-500/30' : 'bg-white border-slate-200'}`}>
                            <h2 className={`text-sm font-medium mb-4 flex items-center gap-2 ${isDark ? 'text-zinc-300' : 'text-slate-700'}`}>
                                <BarChart3 size={16} /> Hoạt động thí nghiệm theo tháng
                            </h2>
                            <div className="flex items-end gap-2" style={{ height: '160px' }}>
                                {monthlyData.map((item, idx) => {
                                    const barHeight = item.count > 0 ? (item.count / maxMonthlyCount) * 120 : 4;
                                    return (
                                        <div key={idx} className="flex-1 flex flex-col items-center gap-2 group relative">
                                            <div className={`absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 ${isDark
                                                ? 'bg-violet-600 text-white'
                                                : 'bg-slate-800 text-white'}`}>
                                                {item.count} thí nghiệm
                                            </div>
                                            <div
                                                className={`w-full max-w-8 rounded-t-md transition-all cursor-pointer hover:opacity-80 ${isDark
                                                    ? item.count > 0 ? 'bg-gradient-to-t from-violet-600 to-violet-400' : 'bg-zinc-800'
                                                    : item.count > 0 ? 'bg-gradient-to-t from-red-600 to-red-400' : 'bg-slate-200'}`}
                                                style={{ height: `${barHeight}px` }}
                                            />
                                            <span className={`text-xs ${isDark ? 'text-zinc-500' : 'text-slate-500'}`}>{item.month}</span>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className={`mt-4 text-center text-sm ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                                Tổng cộng <strong className={isDark ? 'text-white' : 'text-slate-900'}>{stats.experiments}</strong> thí nghiệm trong năm 2024
                            </div>
                        </div>
                    </div>
                )}

                {/* Public Projects Tab */}
                {activeTab === 'public' && (
                    <div className="space-y-3">
                        {publicExperiments.length > 0 ? (
                            publicExperiments.map(exp => (
                                <ProjectCard
                                    key={exp.id}
                                    project={{
                                        ...exp,
                                        taskName: db.TASKS.find(t => t.id === exp.taskId)?.name || exp.taskId
                                    }}
                                    variant="list"
                                />
                            ))
                        ) : (
                            <div className={`p-12 rounded-xl border ${c.card} text-center ${c.muted}`}>
                                <Globe size={48} className="mx-auto mb-4 opacity-50" />
                                <p>Chưa có dự án công khai nào</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Private Projects Tab */}
                {activeTab === 'private' && (
                    <div className="space-y-3">
                        {privateExperiments.length > 0 ? (
                            privateExperiments.map(exp => (
                                <ProjectCard
                                    key={exp.id}
                                    project={{
                                        ...exp,
                                        taskName: db.TASKS.find(t => t.id === exp.taskId)?.name || exp.taskId
                                    }}
                                    variant="list"
                                />
                            ))
                        ) : (
                            <div className={`p-12 rounded-xl border ${c.card} text-center ${c.muted}`}>
                                <Lock size={48} className="mx-auto mb-4 opacity-50" />
                                <p>Chưa có dự án riêng tư nào</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Followers/Following Modal */}
            {showFollowModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={() => setShowFollowModal(null)}
                    />
                    {/* Modal */}
                    <div className={`relative w-full max-w-md rounded-2xl border shadow-2xl ${isDark
                        ? 'bg-[#12121A] border-violet-500/30'
                        : 'bg-white border-slate-200'}`}>
                        {/* Header */}
                        <div className={`flex items-center justify-between p-4 border-b ${isDark ? 'border-violet-500/20' : 'border-slate-200'}`}>
                            <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                {showFollowModal === 'followers' ? 'Người theo dõi' : 'Đang theo dõi'}
                            </h3>
                            <button
                                onClick={() => setShowFollowModal(null)}
                                className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-slate-100 text-slate-500'}`}
                            >
                                <X size={20} />
                            </button>
                        </div>
                        {/* List */}
                        <div className="max-h-96 overflow-y-auto p-2">
                            {(showFollowModal === 'followers' ? followers : following).map(modalUser => (
                                <div
                                    key={modalUser.id}
                                    className={`flex items-center gap-3 p-3 rounded-xl transition-colors cursor-pointer ${isDark
                                        ? 'hover:bg-violet-500/10'
                                        : 'hover:bg-slate-50'}`}
                                >
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${isDark
                                        ? 'bg-gradient-to-br from-violet-600 to-fuchsia-600'
                                        : 'bg-gradient-to-br from-red-500 to-red-600'}`}>
                                        {modalUser.avatar}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className={`font-medium truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                            {modalUser.name}
                                        </div>
                                        <div className={`text-sm truncate ${isDark ? 'text-zinc-500' : 'text-slate-500'}`}>
                                            @{modalUser.username} · {modalUser.institution}
                                        </div>
                                    </div>
                                    <button className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${isDark
                                        ? 'bg-violet-600 hover:bg-violet-500 text-white'
                                        : 'bg-red-600 hover:bg-red-500 text-white'}`}>
                                        {showFollowModal === 'followers' ? 'Theo dõi lại' : 'Đang theo dõi'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;
