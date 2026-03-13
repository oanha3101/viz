import * as db from '../../data/db';

// Experiment Slice - Quản lý experiments/training history
const createExperimentSlice = (set, get) => ({
    getExperiments: (filters = {}) => {
        const user = get().user;
        if (!user) return [];

        // Get experiments for projects user has access to
        if (user.role === db.ROLES.ADMIN) {
            return db.getExperiments(filters);
        }

        return db.getExperimentsByUser(user.id);
    },

    getExperimentById: (id) => {
        const user = get().user;
        const experiment = db.getExperimentById(id);

        if (!experiment) return null;

        // Check access via project
        const project = db.getProjectById(experiment.projectId);
        if (!project) return null;

        if (project.isPublic) return experiment;
        if (user && (user.role === db.ROLES.ADMIN || project.userId === user.id)) {
            return experiment;
        }

        return null;
    },

    createExperiment: (experimentData) => {
        const user = get().user;
        if (!user) return null;

        // Verify user has access to the project
        const project = db.getProjectById(experimentData.projectId);
        if (!project) return null;
        if (user.role !== db.ROLES.ADMIN && project.userId !== user.id) return null;

        return db.createExperiment({
            ...experimentData,
            userId: user.id,
        });
    },

    updateExperiment: (id, updates) => {
        const user = get().user;
        if (!user) return null;

        const experiment = db.getExperimentById(id);
        if (!experiment) return null;

        // Check permission via project
        const project = db.getProjectById(experiment.projectId);
        if (!project) return null;
        if (user.role !== db.ROLES.ADMIN && project.userId !== user.id) return null;

        return db.updateExperiment(id, updates);
    },
});

export default createExperimentSlice;
