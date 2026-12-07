import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';
import { getCurrentUserId } from '../../utils/userInstance';

const NotificationContext = createContext();

// Helper to get user from localStorage safely
const getCurrentUser = () => {
  try {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  } catch (error) {
    return null;
  }
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const API_URL = import.meta.env.VITE_BASE_API_URL;
  
  // Get the current user's ID (handles both _id and id just in case)
  const currentUser = getCurrentUser();
  const userId = getCurrentUserId(); 
  console.log(userId);
  

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return; // Don't fetch if no user is logged in
    }

    try {
      // 👇 Send userId as a query parameter
      const res = await axios.get(`${API_URL}/api/notifications?userId=${userId}`);
      setNotifications(res.data.data || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    } finally {
      setIsLoading(false);
    }
  }, [API_URL, userId]);

  // Mark one as read
  const markAsRead = async (id) => {
    try {
      // 👇 Send userId in the request body
      await axios.patch(`${API_URL}/api/notifications/${id}/read`, { userId });
      setNotifications(prev => 
        prev.map(n => n._id === id ? { ...n, isRead: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Failed to mark as read", error);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      // 👇 Send userId in the request body
      await axios.patch(`${API_URL}/api/notifications/read-all`, { userId });
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all as read", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  return (
    <NotificationContext.Provider value={{ 
      notifications, unreadCount, isLoading, markAsRead, markAllAsRead, refresh: fetchNotifications 
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);