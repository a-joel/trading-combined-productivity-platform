import React, { useState, useEffect, useRef } from 'react';
import './Timer.css';

const Timer = () => {
  // Timer States
  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  
  // Workflow States
  const [isWaitingToSave, setIsWaitingToSave] = useState(false);
  const [description, setDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Project & Timezone States
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(''); // Empty string = "No Project"
  const [timezone, setTimezone] = useState('');

  const intervalRef = useRef(null);

  // 1. Fetch Projects & Timezone on Mount
  useEffect(() => {
    const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setTimezone(userTimezone);

    const fetchProjects = async () => {
      try {
        // Replace with your actual endpoint
        const response = await fetch('http://localhost:5000/api/workinghours/projects');
        const result = await response.json();
        if (result.success || result.message) {
          setProjects(result.data || []);
        }
      } catch (error) {
        console.error('Failed to fetch projects:', error);
      }
    };

    fetchProjects();
  }, []);

  // 2. Interval Logic
  useEffect(() => {
    if (isRunning && startTime) {
      intervalRef.current = setInterval(() => {
        setElapsedMs(Date.now() - startTime.getTime());
      }, 100);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, startTime]);

  // --- Handlers ---
  const handleStart = () => {
    const now = new Date();
    setStartTime(now);
    setEndTime(null);
    setElapsedMs(0);
    setIsRunning(true);
    setIsWaitingToSave(false);
  };

  const handleStop = () => {
    const now = new Date();
    setEndTime(now);
    setIsRunning(false);
    setIsWaitingToSave(true);
    clearInterval(intervalRef.current);
  };

  const handleReset = () => {
    setStartTime(null);
    setEndTime(null);
    setElapsedMs(0);
    setIsRunning(false);
    setIsWaitingToSave(false);
    setDescription('');
  };

  // 3. API Call to Backend
    const handleSaveEntry = async () => {

    setIsSaving(true);
    try {
      const payload = {
        startTime: startTime ? startTime.toISOString() : null,
        endTime: endTime ? endTime.toISOString() : null,
        description: description.trim(),
        project: selectedProject === "" ? null : selectedProject, // Ensures empty string becomes null
        timezone: timezone
      };

      console.log("📦 Payload being sent to backend:", payload); // <-- ADD THIS

      const token = localStorage.getItem('auth_token'); // Make sure this matches your actual token key

      const response = await fetch('http://localhost:5000/api/workinghours/entries', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` })
        },
        body: JSON.stringify(payload)
      });

      const responseData = await response.json(); // <-- ADD THIS to read backend response

      if (!response.ok) {
        console.error("❌ Backend rejected the request:", responseData); // <-- ADD THIS
        throw new Error(responseData.error || 'Failed to save time entry');
      }

      console.log("✅ Success:", responseData);
      alert("Time entry saved successfully!");
      handleReset(); 

    } catch (error) {
      console.error('Error saving entry:', error);
      alert(`Error: ${error.message}`); // Shows the exact backend error to the user
    } finally {
      setIsSaving(false);
    }
  };

  // --- Formatting Helpers ---
  const formatClock = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const formatTimestamp = (date) => {
    if (!date) return '--:--:--';
    return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="trader-timer-container">
      <div className="timer-header">
        <span className="timer-label">SESSION TIMER</span>
        <span className="timezone-badge">{timezone}</span>
      </div>

      {/* Project Selector */}
      <div className="project-selector-wrapper">
        <label className="desc-label">Track Time For</label>
        <select 
          className="project-select"
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          disabled={isRunning} // Prevent changing project while timer is running
        >
          <option value="">No Project (Unassigned)</option>
          {projects.map((proj) => (
            <option key={proj._id} value={proj._id}>
              {proj.name}
            </option>
          ))}
        </select>
      </div>

      {/* Main Clock Display */}
      <div className="clock-display">
        {formatClock(elapsedMs)}
      </div>

      {/* Timestamp Details */}
      <div className="timestamp-row">
        <div className="timestamp-item">
          <span className="ts-label">START</span>
          <span className="ts-value">{formatTimestamp(startTime)}</span>
        </div>
        <div className="timestamp-divider"></div>
        <div className="timestamp-item">
          <span className="ts-label">END</span>
          <span className="ts-value">{formatTimestamp(endTime)}</span>
        </div>
      </div>

      {/* Description Input (Only shows when timer is stopped) */}
      {isWaitingToSave && (
        <div className="description-section">
          <label className="desc-label">Task Description</label>
          <textarea 
            className="desc-input"
            placeholder="What did you work on? (Max 5 lines)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            maxLength={300}
          />
        </div>
      )}

      {/* Dynamic Controls */}
      <div className="timer-controls">
        {!isRunning && !isWaitingToSave && (
          <>
            <button className="btn btn-start" onClick={handleStart}>
              {startTime ? 'RESUME' : 'START'}
            </button>
            <button className="btn btn-reset" onClick={handleReset} disabled={!startTime}>
              RESET
            </button>
          </>
        )}

        {isRunning && (
          <>
            <button className="btn btn-stop" onClick={handleStop}>STOP</button>
            <button className="btn btn-reset" onClick={handleReset}>CANCEL</button>
          </>
        )}

        {!isRunning && isWaitingToSave && (
          <>
            <button className="btn btn-start" onClick={handleSaveEntry} disabled={isSaving}>
              {isSaving ? 'SAVING...' : 'END TIMER'}
            </button>
            <button className="btn btn-reset" onClick={handleReset}>DISCARD</button>
          </>
        )}
      </div>
    </div>
  );
};

export default Timer;