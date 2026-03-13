import * as db from '../../data/db';

// Notification Slice - Quản lý notifications
const createNotificationSlice = (set, get) => ({
    getNotifications: () => {
        const user = get().user;
        if (!user) return [];
        return db.getNotifications(user.id);
    },

    getUnreadNotifications: () => {
        const user = get().user;
        if (!user) return [];
        return db.getUnreadNotifications(user.id);
    },

    markNotificationRead: (id) => {
        return db.markNotificationRead(id);
    },

    markAllNotificationsRead: () => {
        const user = get().user;
        if (user) {
            db.markAllNotificationsRead(user.id);
        }
    },
});

export default createNotificationSlice;
