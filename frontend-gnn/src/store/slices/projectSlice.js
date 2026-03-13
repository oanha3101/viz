import * as db from '../../data/db';

// Project Slice - Quản lý projects CRUD
const createProjectSlice = (set, get) => ({
    currentProject: null,

    setCurrentProject: (project) => set({ currentProject: project }),

    getProjects: (filters = {}) => {
        const user = get().user;

        // If not logged in, only show public projects
        if (!user) {
            return db.getPublicProjects();
        }

        // Admin sees all projects
        if (user.role === db.ROLES.ADMIN) {
            return db.getProjects(filters);
        }

        // Regular users see their own + public projects
        const ownProjects = db.getProjectsByUser(user.id);
        const publicProjects = db.getPublicProjects().filter(p => p.userId !== user.id);

        return [...ownProjects, ...publicProjects];
    },

    getProjectById: (id) => {
        const user = get().user;
        const project = db.getProjectById(id);

        if (!project) return null;

        // Check access permission
        if (project.isPublic) return project;
        if (user && (user.role === db.ROLES.ADMIN || project.userId === user.id)) {
            return project;
        }

        return null; // No access
    },

    createProject: (projectData) => {
        const user = get().user;
        if (!user) return null;

        return db.createProject({
            ...projectData,
            userId: user.id,
        });
    },

    updateProject: (id, updates) => {
        const user = get().user;
        if (!user) return null;

        // Check permission
        const project = db.getProjectById(id);
        if (!project) return null;
        if (user.role !== db.ROLES.ADMIN && project.userId !== user.id) return null;

        return db.updateProject(id, updates);
    },

    deleteProject: (id) => {
        const user = get().user;
        if (!user) return false;

        // Check permission
        const project = db.getProjectById(id);
        if (!project) return false;
        if (user.role !== db.ROLES.ADMIN && project.userId !== user.id) return false;

        return db.deleteProject(id);
    },

    starProject: (id) => {
        const user = get().user;
        if (!user) return null;
        return db.starProject(id, user.id);
    },

    downloadProject: (id) => {
        const user = get().user;
        if (!user) return null;
        return db.downloadProject(id);
    },

    publishProject: (id, noteContent) => {
        const user = get().user;
        if (!user) return null;

        const project = db.getProjectById(id);
        if (!project || project.userId !== user.id) return null;

        return db.updateProject(id, {
            isPublic: true,
            noteContent: noteContent,
            publishedAt: new Date().toISOString(),
        });
    },
});

export default createProjectSlice;
