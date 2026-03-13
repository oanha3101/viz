import { create } from 'zustand';
import createThemeSlice from './slices/themeSlice';
import createAuthSlice from './slices/authSlice';
import createProjectSlice from './slices/projectSlice';
import createExperimentSlice from './slices/experimentSlice';
import createTrainingSlice from './slices/trainingSlice';
import createNotificationSlice from './slices/notificationSlice';
import * as db from '../data/db';

// ============================================================================
// COMBINED STORE - Kết hợp tất cả slices
// ============================================================================

const useStore = create((set, get) => ({
  // Combine all slices
  ...createThemeSlice(set, get),
  ...createAuthSlice(set, get),
  ...createProjectSlice(set, get),
  ...createExperimentSlice(set, get),
  ...createTrainingSlice(set, get),
  ...createNotificationSlice(set, get),

  // -------------------------------------------------------------------------
  // DATABASE UTILITIES (For debugging/admin)
  // -------------------------------------------------------------------------
  resetDatabase: () => {
    db.resetDatabase();
    set({
      user: null,
      isAuthenticated: false,
      currentProject: null,
    });
  },

  getDbState: () => db.getDbState(),
}));

export default useStore;
