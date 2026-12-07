import React, { useEffect, useState } from 'react';
import './PrecisionToolsShowcase.css';

const PrecisionToolsShowcase = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [backtestProgress, setBacktestProgress] = useState(0);

  useEffect(() => {
    // Trigger entrance animations
    setTimeout(() => setIsLoaded(true), 200);
    
    // Animate the backtest progress bar
    const timer = setTimeout(() => {
      setBacktestProgress(87); // Simulate 87% completion
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="pt-section">
      <div className="pt-container">
        
        {/* LEFT: TEXT CONTENT */}
        <div className="pt-text-content">
          <span className="pt-eyebrow">Advanced Tooling</span>
          <h2 className="pt-headline">
            Built for <br />
            <span className="pt-highlight">Absolute Precision.</span>
          </h2>
          <p className="pt-description">
            Amateurs guess. Professionals calculate. Our integrated backtesting engine 
            and statistical matrix give you the exact data you need to refine your edge 
            and eliminate emotional decision-making.
          </p>
          
          <div className="pt-features">
            <div className="pt-feature">
              <div className="pt-feature-line"></div>
              <span>10-Year Historical Data Simulation</span>
            </div>
            <div className="pt-feature">
              <div className="pt-feature-line"></div>
              <span>Advanced Risk & Drawdown Metrics</span>
            </div>
            <div className="pt-feature">
              <div className="pt-feature-line"></div>
              <span>Multi-Timeframe Strategy Validation</span>
            </div>
          </div>
        </div>

        {/* RIGHT: TERMINAL SHOWCASE */}
        <div className="pt-terminal-wrapper">
          
          {/* CARD 1: Backtesting Engine */}
          <div className={`pt-card pt-backtest-card ${isLoaded ? 'pt-slide-up' : ''}`}>
            <div className="pt-card-header">
              <div className="pt-header-left">
                <div className="pt-status-dot"></div>
                <span className="pt-card-title">BACKTESTING ENGINE</span>
              </div>
              <span className="pt-card-badge">v2.4.0</span>
            </div>

            <div className="pt-backtest-visual">
              {/* Simulated Candlestick Chart */}
              <div className="pt-mini-chart">
                {[30, 45, 20, 60, 40, 70, 50, 80, 65, 90, 75, 95].map((h, i) => (
                  <div key={i} className={`pt-candle ${i % 3 === 0 ? 'up' : 'down'}`} style={{ height: `${h}%` }}></div>
                ))}
                {/* Scanning Line */}
                <div className="pt-scan-line"></div>
              </div>
            </div>

            <div className="pt-backtest-data">
              <div className="pt-data-row">
                <span className="pt-data-label">SIMULATING</span>
                <span className="pt-data-value mono">EURUSD • 1H • 2014-2024</span>
              </div>
              <div className="pt-data-row">
                <span className="pt-data-label">TRADES</span>
                <span className="pt-data-value mono">14,203</span>
              </div>
              <div className="pt-progress-container">
                <div className="pt-progress-bar" style={{ width: isLoaded ? `${backtestProgress}%` : '0%' }}></div>
              </div>
              <div className="pt-progress-text mono">
                <span>Processing data...</span>
                <span>{backtestProgress}%</span>
              </div>
            </div>
          </div>

          {/* CARD 2: Stats Matrix */}
          <div className={`pt-card pt-stats-card ${isLoaded ? 'pt-slide-up-delay' : ''}`}>
            <div className="pt-card-header">
              <span className="pt-card-title">PERFORMANCE MATRIX</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 3v18h18"/>
                <path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3"/>
              </svg>
            </div>

            <div className="pt-stats-grid">
              <div className="pt-stat-item">
                <span className="pt-stat-label">Sharpe Ratio</span>
                <span className="pt-stat-value mono positive">2.45</span>
              </div>
              <div className="pt-stat-item">
                <span className="pt-stat-label">Max Drawdown</span>
                <span className="pt-stat-value mono negative">-8.2%</span>
              </div>
              <div className="pt-stat-item">
                <span className="pt-stat-label">Expectancy</span>
                <span className="pt-stat-value mono positive">$14.50</span>
              </div>
              <div className="pt-stat-item">
                <span className="pt-stat-label">Profit Factor</span>
                <span className="pt-stat-value mono">1.85</span>
              </div>
            </div>

            <div className="pt-stats-footer">
              <span className="pt-footer-label">STRATEGY RATING</span>
              <div className="pt-rating-bar">
                <div className="pt-rating-fill" style={{ width: isLoaded ? '85%' : '0%' }}></div>
              </div>
              <span className="pt-rating-text mono">A+</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default PrecisionToolsShowcase;