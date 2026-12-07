import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from './NotificationContext'; // Adjust path
import './NotificationBell.css';
import { Bell, BellDot } from 'lucide-react';

const NotificationBell = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (notif) => {
    if (!notif.isRead) markAsRead(notif._id);
    if (notif.link && notif.link !== '#') {
      navigate(notif.link);
      setIsOpen(false);
    }
  };

  const getTimeAgo = (dateString) => {
    const seconds = Math.floor((new Date() - new Date(dateString)) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  return (
    <div className="notif-wrapper" ref={dropdownRef}>
      {/* The Bell Button */}
      <button className={`notif-bell-btn ${isOpen ? 'active' : ''}`} onClick={() => setIsOpen(!isOpen)}>
  {!notifications.unRead ? <Bell size={30} /> : <BellDot size={30} />}
  {unreadCount > 0 && <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
</button>

      {/* The Dropdown Panel */}
      {isOpen && (
        <div className="notif-dropdown">
          <div className="notif-header">
            <h4>Notifications</h4>
            {unreadCount > 0 && (
              <button className="notif-mark-all" onClick={markAllAsRead}>
                Mark all as read
              </button>
            )}
          </div>

          <div className="notif-list">
            {notifications.length === 0 ? (
              <div className="notif-empty">
                <Bell />
                <p>No notifications yet</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div 
                  key={notif._id} 
                  className={`notif-item ${!notif.isRead ? 'unread' : ''} type-${notif.type}`}
                  onClick={() => handleNotificationClick(notif)}
                >
                  <div className="notif-item-icon">
                    {notif.type === 'success' ? '✅' : 
                     notif.type === 'warning' ? '⚠️' : 
                     notif.type === 'error' ? '❌' : 'ℹ️'}
                  </div>
                  <div className="notif-item-content">
                    <p className="notif-item-title">{notif.title}</p>
                    <p className="notif-item-msg">{notif.message}</p>
                    <span className="notif-item-time">{getTimeAgo(notif.createdAt)}</span>
                  </div>
                  {!notif.isRead && <div className="notif-unread-dot"></div>}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;