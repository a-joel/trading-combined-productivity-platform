import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import axios from 'axios';
import './Profile.css';
import { getCurrentUser, getCurrentUserId } from '../../utils/userInstance';

const Profile = () => {
  const navigate = useNavigate();
  const user = getCurrentUser() || {};

  // --- Data States ---
  const [tasks, setTasks] = useState(() => {
    try {
      const cached = localStorage.getItem("tasks");
      return cached ? JSON.parse(cached) : [];
    } catch { return []; }
  });
  
  const [totalWorkTime, setTotalWorkTime] = useState(0); // Stored in minutes
  const [isLoading, setIsLoading] = useState(true);

  // --- Password Modal States ---
  const [showPassModal, setShowPassModal] = useState(false);
  const [passForm, setPassForm] = useState({ current: '', newPass: '', confirm: '' });
  const [passErrors, setPassErrors] = useState({});
  const [isPassLoading, setIsPassLoading] = useState(false);

  const id = getCurrentUserId();

  // --- Fetch Profile Data ---
  useEffect(() => {
    const fetchProfileData = async () => {
      setIsLoading(true);
      try {
        // 1. Fetch Tasks
        const tasksRes = await axios.get(`${import.meta.env.VITE_BASE_API_URL}/api/todos/user/${id}`);
        setTasks(tasksRes.data);
        localStorage.setItem("tasks", JSON.stringify(tasksRes.data));

        // 2. Fetch Total Work Time 
        // NOTE: Change '/api/workhours/total' to your actual backend endpoint!
        // We assume it returns an object like { totalMinutes: 1450 }
        const timeRes = await axios.get(`${import.meta.env.VITE_BASE_API_URL}/api/workhours/total`);
        setTotalWorkTime(timeRes.data.totalMinutes || 0);

      } catch (err) {
        console.error("Failed to load profile data:", err);
        toast.error("Failed to load some profile data.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  // --- Logout Logic ---
  const handleLogout = () => {
    // Clear all local data
    localStorage.clear(); 
    toast.success("Logged out successfully!");
    
    // Redirect after a short delay so the user sees the toast
    setTimeout(() => navigate('/auth/signin'), 1000);
  };

  // --- Password Change Logic ---
  const handlePassSubmit = async (e) => {
    e.preventDefault();
    let errs = {};

    // Client-side validation
    if (!passForm.current) errs.current = "Current password is required";
    if (passForm.newPass.length < 6) errs.newPass = "Min 6 characters";
    if (passForm.newPass !== passForm.confirm) errs.confirm = "Passwords do not match";

    if (Object.keys(errs).length > 0) return setPassErrors(errs);

    setIsPassLoading(true);
    try {
      // NOTE: Change '/api/users/auth/change-password' to your actual endpoint!
      await axios.post(`${import.meta.env.VITE_BASE_API_URL}/api/users/auth/change-password`, {
        currentPassword: passForm.current,
        newPassword: passForm.newPass
      });

      toast.success("Password updated successfully!");
      setShowPassModal(false);
      setPassForm({ current: '', newPass: '', confirm: '' }); // Reset form
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update password");
    } finally {
      setIsPassLoading(false);
    }
  };

  // --- Helper: Format Minutes to "Xh Ym" ---
  const formatTime = (mins) => {
    if (!mins) return "0h 0m";
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}m`;
  };

  // Get user initials for the avatar
  const initials = user.name 
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) 
    : 'U';

  return (
    <div className="prof-wrapper">
      <ToastContainer />
      
      <div className="prof-container">
        
        {/* HEADER SECTION */}
        <div className="prof-header-card">
          <div className="prof-avatar">{initials}</div>
          <div className="prof-user-info">
            <h2 className="prof-name">{user.name || 'Guest User'}</h2>
            <p className="prof-email">{user.email || 'No email provided'}</p>
          </div>
        </div>

        {/* STATS GRID */}
        <div className="prof-stats-grid">
          <div className="prof-stat-card">
            <span className="prof-stat-icon">📋</span>
            <div className="prof-stat-data">
              <span className="prof-stat-value">{isLoading ? '...' : tasks.length}</span>
              <span className="prof-stat-label">Total Tasks</span>
            </div>
          </div>

          <div className="prof-stat-card">
            <span className="prof-stat-icon">⏱️</span>
            <div className="prof-stat-data">
              <span className="prof-stat-value">{isLoading ? '...' : formatTime(totalWorkTime)}</span>
              <span className="prof-stat-label">Tracked Work Time</span>
            </div>
          </div>
        </div>

        {/* RECENT TASKS PREVIEW */}
        <div className="prof-section-card">
          <h3 className="prof-section-title">Recent Tasks</h3>
          {tasks.length === 0 ? (
            <p className="prof-empty-text">No tasks found. Create one in the To-Do tool!</p>
          ) : (
            <ul className="prof-task-list">
                        {/* Added Array.isArray(tasks) to prevent the crash */}
          {!isLoading && Array.isArray(tasks) && tasks.length > 0 && (
            <ul className="prof-task-list">
              {tasks.slice(0, 5).map((task) => (
                <li key={task._id || task.id} className="prof-task-item">
                  <span className="prof-task-bullet">•</span>
                  <span>{task.title || task.name || 'Untitled Task'}</span>
                </li>
              ))}
            </ul>
          )}
            </ul>
          )}
        </div>

        {/* ACTIONS SECTION */}
        <div className="prof-actions">
          <button 
            className="prof-btn prof-btn-secondary" 
            onClick={() => setShowPassModal(true)}
          >
            🔒 Change Password
          </button>
          
          <button 
            className="prof-btn prof-btn-danger" 
            onClick={handleLogout}
          >
            🚪 Logout
          </button>
        </div>

      </div>

      {/* ==========================================
          PASSWORD CHANGE MODAL
          ========================================== */}
      {showPassModal && (
        <div className="prof-modal-overlay" onClick={() => setShowPassModal(false)}>
          <div className="prof-modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 className="prof-modal-title">Change Password</h3>
            <p className="prof-modal-subtitle">Enter your current password and choose a new one.</p>
            
            <form onSubmit={handlePassSubmit} className="prof-modal-form">
              <div className="prof-input-group">
                <input 
                  type="password" 
                  placeholder="Current Password"
                  className="prof-input"
                  value={passForm.current}
                  onChange={(e) => setPassForm({...passForm, current: e.target.value})}
                />
                {passErrors.current && <span className="prof-error">{passErrors.current}</span>}
              </div>

              <div className="prof-input-group">
                <input 
                  type="password" 
                  placeholder="New Password"
                  className="prof-input"
                  value={passForm.newPass}
                  onChange={(e) => setPassForm({...passForm, newPass: e.target.value})}
                />
                {passErrors.newPass && <span className="prof-error">{passErrors.newPass}</span>}
              </div>

              <div className="prof-input-group">
                <input 
                  type="password" 
                  placeholder="Confirm New Password"
                  className="prof-input"
                  value={passForm.confirm}
                  onChange={(e) => setPassForm({...passForm, confirm: e.target.value})}
                />
                {passErrors.confirm && <span className="prof-error">{passErrors.confirm}</span>}
              </div>

              <div className="prof-modal-actions">
                <button 
                  type="button" 
                  className="prof-btn prof-btn-ghost" 
                  onClick={() => setShowPassModal(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="prof-btn prof-btn-primary" 
                  disabled={isPassLoading}
                >
                  {isPassLoading ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Profile;