// utils/userInstance.js

/**
 * Returns the current logged-in user's ID from localStorage.
 * Returns null if no user is found.
 */
export const getCurrentUserId = () => {
    try {
        const userData = localStorage.getItem("user");
        
        // If nothing is stored, return null
        if (!userData) return null;
        
        const user = JSON.parse(userData);
        return user.userId || null;
    } catch (error) {
        console.error("Error reading user from localStorage:", error);
        return null;
    }
};

/**
 * Returns the full user object (useful for getting name, email, etc.)
 */
export const getCurrentUser = () => {
    try {
        const userData = localStorage.getItem("user");
        if (!userData) return null;
        return JSON.parse(userData);
    } catch (error) {
        console.error("Error reading user from localStorage:", error);
        return null;
    }
};