/**
 * Authentication Service for GNN VIZ Platform
 * 
 * Handles user authentication, session management, and authorization.
 * Uses the in-memory database (db.js) for credential verification.
 */

import { verifyCredentials, getUserById, createUser, updateUser } from '../data/db';

const SESSION_KEY = 'gnn_viz_session';

// ============================================================================
// SESSION MANAGEMENT
// ============================================================================

/**
 * Get current session from localStorage
 */
const getSession = () => {
    try {
        const session = localStorage.getItem(SESSION_KEY);
        return session ? JSON.parse(session) : null;
    } catch (error) {
        console.warn('Failed to get session:', error);
        return null;
    }
};

/**
 * Save session to localStorage
 */
const setSession = (user) => {
    try {
        const sessionData = {
            userId: user.id,
            username: user.username,
            role: user.role,
            loginAt: new Date().toISOString()
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
        return sessionData;
    } catch (error) {
        console.warn('Failed to save session:', error);
        return null;
    }
};

/**
 * Clear session from localStorage
 */
const clearSession = () => {
    try {
        localStorage.removeItem(SESSION_KEY);
    } catch (error) {
        console.warn('Failed to clear session:', error);
    }
};

// ============================================================================
// AUTHENTICATION FUNCTIONS
// ============================================================================

/**
 * Login with username/email and password
 * @param {string} usernameOrEmail - Username or email
 * @param {string} password - Password
 * @returns {{ success: boolean, user?: object, error?: string }}
 */
export const login = (usernameOrEmail, password) => {
    if (!usernameOrEmail || !password) {
        return { success: false, error: 'Vui lòng nhập tên đăng nhập và mật khẩu' };
    }

    const user = verifyCredentials(usernameOrEmail, password);

    if (!user) {
        return { success: false, error: 'Tên đăng nhập hoặc mật khẩu không đúng' };
    }

    if (!user.isActive) {
        return { success: false, error: 'Tài khoản đã bị vô hiệu hóa' };
    }

    // Create session
    setSession(user);

    // Return user without password
    const { password: _, ...safeUser } = user;
    return { success: true, user: safeUser };
};

/**
 * Logout current user
 */
export const logout = () => {
    clearSession();
    return { success: true };
};

/**
 * Get currently logged in user
 * @returns {object|null} - Current user or null if not logged in
 */
export const getCurrentUser = () => {
    const session = getSession();
    if (!session) return null;

    const user = getUserById(session.userId);
    if (!user) {
        // Session exists but user not found - clear invalid session
        clearSession();
        return null;
    }

    // Return user without password
    const { password: _, ...safeUser } = user;
    return safeUser;
};

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
export const isAuthenticated = () => {
    return getCurrentUser() !== null;
};

/**
 * Check if current user is admin
 * @returns {boolean}
 */
export const isAdmin = () => {
    const user = getCurrentUser();
    return user?.role === 'admin';
};

// ============================================================================
// REGISTRATION
// ============================================================================

/**
 * Register a new user
 * @param {object} userData - User registration data
 * @returns {{ success: boolean, user?: object, error?: string }}
 */
export const register = (userData) => {
    const { username, email, password, confirmPassword, ...profile } = userData;

    // Validation
    if (!username || !email || !password) {
        return { success: false, error: 'Vui lòng điền đầy đủ thông tin bắt buộc' };
    }

    if (password.length < 6) {
        return { success: false, error: 'Mật khẩu phải có ít nhất 6 ký tự' };
    }

    if (password !== confirmPassword) {
        return { success: false, error: 'Mật khẩu xác nhận không khớp' };
    }

    // Check if username already exists
    const { getUserByUsername, getUserByEmail } = require('../data/db');

    if (getUserByUsername(username)) {
        return { success: false, error: 'Tên đăng nhập đã tồn tại' };
    }

    if (getUserByEmail(email)) {
        return { success: false, error: 'Email đã được sử dụng' };
    }

    // Create user
    try {
        const newUser = createUser({
            username,
            email,
            password, // In real app, this would be hashed
            displayName: username, // Use username as display name
            firstName: profile.firstName || '',
            lastName: profile.lastName || '',
            gender: profile.gender || '',
            dateOfBirth: profile.dateOfBirth || null,
            city: profile.city || '',
            institution: profile.institution || '',
            bio: profile.bio || '',
            avatarUrl: null
        });

        // Auto-login after registration
        setSession(newUser);

        const { password: _, ...safeUser } = newUser;
        return { success: true, user: safeUser };
    } catch (error) {
        return { success: false, error: 'Đã xảy ra lỗi khi tạo tài khoản' };
    }
};

// ============================================================================
// PROFILE MANAGEMENT
// ============================================================================

/**
 * Update current user's profile
 * @param {object} updates - Profile updates
 * @returns {{ success: boolean, user?: object, error?: string }}
 */
export const updateProfile = (updates) => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        return { success: false, error: 'Chưa đăng nhập' };
    }

    // Don't allow updating sensitive fields through this function
    const { id, username, email, password, role, isActive, ...safeUpdates } = updates;

    const updated = updateUser(currentUser.id, safeUpdates);
    if (!updated) {
        return { success: false, error: 'Không thể cập nhật hồ sơ' };
    }

    const { password: _, ...safeUser } = updated;
    return { success: true, user: safeUser };
};

/**
 * Change password
 * @param {string} currentPassword - Current password
 * @param {string} newPassword - New password
 * @returns {{ success: boolean, error?: string }}
 */
export const changePassword = (currentPassword, newPassword) => {
    const session = getSession();
    if (!session) {
        return { success: false, error: 'Chưa đăng nhập' };
    }

    const user = getUserById(session.userId);
    if (!user || user.password !== currentPassword) {
        return { success: false, error: 'Mật khẩu hiện tại không đúng' };
    }

    if (newPassword.length < 6) {
        return { success: false, error: 'Mật khẩu mới phải có ít nhất 6 ký tự' };
    }

    updateUser(user.id, { password: newPassword });
    return { success: true };
};

export default {
    login,
    logout,
    register,
    getCurrentUser,
    isAuthenticated,
    isAdmin,
    updateProfile,
    changePassword
};
