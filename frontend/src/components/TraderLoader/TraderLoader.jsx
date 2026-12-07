import React, { useState, useEffect } from 'react';
import './TraderLoader.css';

const TraderLoader = () => {
  const [status, setStatus] = useState('Initializing secure connection...');

  // Cycle through intuitive status messages to keep the user informed
  useEffect(() => {
    const statuses = [
      'Establishing secure connection...',
      'Syncing market data streams...',
      'Loading portfolio metrics...',
      'Finalizing dashboard...'
    ];
    
    let currentIndex = 0;
    const interval = setInterval(() => {
      currentIndex = (currentIndex + 1) % statuses.length;
      setStatus(statuses[currentIndex]);
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="trader-loader-overlay">
      <div className="loader-content">
        
        {/* Animated Candlestick Chart */}
        <div className="chart-loader">
          <div className="candle c1"></div>
          <div className="candle c2"></div>
          <div className="candle c3"></div>
          <div className="candle c4"></div>
          <div className="candle c5"></div>
          <div className="candle c6"></div>
          <div className="candle c7"></div>
          <div className="candle c8"></div>
        </div>

        {/* Status Text */}
        <h2 className="status-label">System Status</h2>
        <p className="status-text">{status}</p>

        {/* Sleek Progress Bar */}
        <div className="progress-track">
          <div className="progress-fill"></div>
        </div>

        {/* Footer Detail */}
        <p className="footer-text">v2.4.0 • Secure Encrypted Connection</p>
      </div>
    </div>
  );
};

export default TraderLoader;