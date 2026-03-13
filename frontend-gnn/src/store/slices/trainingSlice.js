// Training Slice - Quản lý real-time training state
// Slice này update thường xuyên nhất, tách riêng để tránh re-render toàn bộ app
const createTrainingSlice = (set, get) => ({
    training: {
        status: 'idle', // 'idle' | 'running' | 'paused' | 'completed'
        epoch: 0,
        totalEpochs: 0,
        loss: 0,
        accuracy: 0,
        logs: [],
        startTime: null,
        model: null,
        task: null,
        projectId: null,
        experimentId: null,
    },

    startTraining: (config) =>
        set((state) => ({
            training: {
                ...state.training,
                status: 'running',
                epoch: 0,
                totalEpochs: config.epochs,
                loss: 0,
                accuracy: 0,
                logs: [
                    {
                        type: 'system',
                        message: `Bắt đầu huấn luyện ${config.model} cho ${config.task}...`,
                        timestamp: new Date().toLocaleTimeString(),
                    },
                ],
                startTime: Date.now(),
                model: config.model,
                task: config.task,
                projectId: config.projectId,
                experimentId: config.experimentId,
            },
        })),

    updateTraining: (data) =>
        set((state) => ({
            training: {
                ...state.training,
                ...data,
                logs: data.log ? [...state.training.logs, data.log] : state.training.logs,
            },
        })),

    stopTraining: () =>
        set((state) => ({
            training: {
                ...state.training,
                status: 'completed',
                logs: [
                    ...state.training.logs,
                    {
                        type: 'success',
                        message: 'Huấn luyện hoàn tất!',
                        timestamp: new Date().toLocaleTimeString(),
                    },
                ],
            },
        })),

    pauseTraining: () =>
        set((state) => ({
            training: {
                ...state.training,
                status: 'paused',
                logs: [
                    ...state.training.logs,
                    {
                        type: 'warning',
                        message: 'Huấn luyện tạm dừng',
                        timestamp: new Date().toLocaleTimeString(),
                    },
                ],
            },
        })),

    resumeTraining: () =>
        set((state) => ({
            training: {
                ...state.training,
                status: 'running',
                logs: [
                    ...state.training.logs,
                    {
                        type: 'info',
                        message: 'Tiếp tục huấn luyện...',
                        timestamp: new Date().toLocaleTimeString(),
                    },
                ],
            },
        })),

    resetTraining: () =>
        set({
            training: {
                status: 'idle',
                epoch: 0,
                totalEpochs: 0,
                loss: 0,
                accuracy: 0,
                logs: [],
                startTime: null,
                model: null,
                task: null,
                projectId: null,
                experimentId: null,
            },
        }),
});

export default createTrainingSlice;
