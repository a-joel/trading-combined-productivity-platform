import React, { useState, useEffect, useMemo } from 'react';
import './WorkHoursDashboard.css';

const WorkHoursDashboard = () => {
  const [workData, setWorkData] = useState(null);
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [dateRange, setDateRange] = useState('this_month');
  const [selectedProject, setSelectedProject] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    fetchData();
    fetchProjects();
  }, [dateRange, selectedProject]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('auth_token');
      let url = `http://localhost:5000/api/workinghours/entries?range=${dateRange}`;
      if (selectedProject) url += `&projectId=${selectedProject}`;

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      const result = await response.json();
      if (result.success) setWorkData(result.data);
    } catch (error) {
      console.error('Error fetching work hours:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('http://localhost:5000/api/workinghours/projects', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await response.json();
      if (result.success) setProjects(result.data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  // Calculate Statistics & Chart Data
  const stats = useMemo(() => {
    if (!workData) return null;

    const projectStats = {};
    workData.dailyBreakdown.forEach(day => {
      day.entries.forEach(entry => {
        const name = entry.projectName || 'No Project';
        const color = entry.projectColor || '#9ca3af';
        if (!projectStats[name]) projectStats[name] = { hours: 0, color, entries: 0 };
        projectStats[name].hours += entry.durationHours;
        projectStats[name].entries += 1;
      });
    });

    return {
      totalHours: workData.grandTotalHours,
      totalDays: workData.dailyBreakdown.length,
      totalEntries: workData.dailyBreakdown.reduce((sum, day) => sum + day.entries.length, 0),
      avgPerDay: workData.dailyBreakdown.length > 0 ? (workData.grandTotalHours / workData.dailyBreakdown.length) : 0,
      projectBreakdown: Object.entries(projectStats)
        .map(([name, data]) => ({ name, ...data }))
        .sort((a, b) => b.hours - a.hours)
    };
  }, [workData]);

  // Prepare Bar Chart Data
  const chartData = useMemo(() => {
    if (!workData) return [];
    const maxHours = Math.max(...workData.dailyBreakdown.map(d => d.totalHours), 1); // Prevent div by zero
    
    return workData.dailyBreakdown.map(day => {
      const dateObj = new Date(day.date);
      return {
        date: day.date,
        dayLabel: dateObj.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
        hours: day.totalHours,
        // Calculate height percentage (max 100%)
        heightPercent: Math.max((day.totalHours / maxHours) * 100, 5) 
      };
    });
  }, [workData]);

  const selectedDateEntries = useMemo(() => {
    if (!selectedDate || !workData) return [];
    const dayData = workData.dailyBreakdown.find(d => d.date === selectedDate);
    return dayData?.entries || [];
  }, [selectedDate, workData]);

  if (isLoading) {
    return (
      <div className="workhours-loading">
        <div className="loading-spinner"></div>
        <p>Syncing work hours data...</p>
      </div>
    );
  }

  return (
    <div className="workhours-dashboard">
      {/* Header & Filters */}
      <div className="dashboard-header">
        <h1 className="dashboard-title">Work Hours Analytics</h1>
        <div className="filters-container">
          <div className="filter-group">
            <label className="filter-label">Time Range</label>
            <select className="filter-select" value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
              <option value="today">Today</option>
              <option value="this_week">This Week</option>
              <option value="this_month">This Month</option>
              <option value="previous_month">Previous Month</option>
              <option value="this_year">This Year</option>
            </select>
          </div>
          <div className="filter-group">
            <label className="filter-label">Project</label>
            <select className="filter-select" value={selectedProject} onChange={(e) => setSelectedProject(e.target.value)}>
              <option value="">All Projects</option>
              {projects.map(proj => <option key={proj._id} value={proj._id}>{proj.name}</option>)}
            </select>
          </div>
          <button className="refresh-btn" onClick={fetchData}>↻ Refresh</button>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{stats.totalHours.toFixed(1)}h</div>
            <div className="stat-label">Total Hours</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.totalDays}</div>
            <div className="stat-label">Active Days</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.totalEntries}</div>
            <div className="stat-label">Time Entries</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.avgPerDay.toFixed(1)}h</div>
            <div className="stat-label">Avg per Day</div>
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        
        {/* 1. Daily Activity Bar Chart */}
        <div className="chart-section">
          <h2 className="section-title">Daily Activity</h2>
          {chartData.length > 0 ? (
            <div className="bar-chart-container">
              <div className="bar-chart">
                {chartData.map((item, index) => (
                  <div key={index} className="bar-wrapper" onClick={() => setSelectedDate(item.date)}>
                    <div className="bar-tooltip">{item.hours.toFixed(1)}h</div>
                    <div 
                      className="bar" 
                      style={{ height: `${item.heightPercent}%` }}
                    ></div>
                    <div className="bar-label">{item.dayLabel}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="no-data">No activity data for this period</div>
          )}
        </div>

        {/* 2. Project Breakdown Chart */}
        <div className="projects-section">
          <h2 className="section-title">Project Distribution</h2>
          <div className="project-list">
            {stats?.projectBreakdown.map((proj, index) => {
              const percentage = stats.totalHours > 0 ? ((proj.hours / stats.totalHours) * 100).toFixed(1) : 0;
              return (
                <div key={index} className="project-item">
                  <div className="project-info">
                    <div className="project-color-dot" style={{ backgroundColor: proj.color }}></div>
                    <div className="project-name">{proj.name}</div>
                  </div>
                  <div className="project-stats">
                    <div className="project-hours">{proj.hours.toFixed(1)}h</div>
                    <div className="project-percentage">{percentage}%</div>
                  </div>
                  <div className="project-bar-bg">
                    <div className="project-bar-fill" style={{ width: `${percentage}%`, backgroundColor: proj.color }}></div>
                  </div>
                </div>
              );
            })}
            {(!stats?.projectBreakdown || stats.projectBreakdown.length === 0) && (
              <div className="no-data">No project data available</div>
            )}
          </div>
        </div>
      </div>

      {/* Selected Date Entries Detail */}
      {selectedDate && (
        <div className="entries-section">
          <div className="entries-header">
            <h2 className="section-title">
              Entries for {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </h2>
            <button className="close-btn" onClick={() => setSelectedDate(null)}>✕</button>
          </div>
          <div className="entries-list">
            {selectedDateEntries.length > 0 ? (
              selectedDateEntries.map((entry, index) => (
                <div key={index} className="entry-card">
                  <div className="entry-project-indicator" style={{ backgroundColor: entry.projectColor || '#9ca3af' }}></div>
                  <div className="entry-content">
                    <div className="entry-time">
                      {new Date(entry.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} - 
                      {new Date(entry.endTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className="entry-description">{entry.description}</div>
                    <div className="entry-project">{entry.projectName || 'No Project'}</div>
                  </div>
                  <div className="entry-duration">{entry.durationHours.toFixed(2)}h</div>
                </div>
              ))
            ) : (
              <div className="no-data">No entries for this date</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkHoursDashboard;