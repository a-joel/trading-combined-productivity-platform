import React, { useEffect, useState } from 'react';
import './StatsShowcase.css';

const StatsShowcase = () => {
  const [isAnimated, setIsAnimated] = useState(false);

  // Trigger animations when component mounts
  useEffect(() => {
    const timer = setTimeout(() => setIsAnimated(true), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="ts-section">
      <div className="ts-container">
        
        {/* LEFT: TEXT CONTENT */}
        <div className="ts-text-content">
          <span className="ts-eyebrow">Performance Analytics</span>
          <h2 className="ts-headline">
            Your Edge, <br />
            <span className="ts-gradient-text">Quantified.</span>
          </h2>
          <p className="ts-description">
            Stop guessing if you're profitable. Our dashboard aggregates every trade, 
            calculates your true win rate, and visualizes your equity curve so you can 
            focus purely on execution.
          </p>
          
          <div className="ts-cta-group">
            <button className="ts-primary-btn">View Live Dashboard</button>
            <button className="ts-secondary-btn">See all features &rarr;</button>
          </div>
        </div>

        {/* RIGHT: BENTO GRID SHOWCASE */}
        <div className="ts-bento-grid">
          
          {/* CARD 1: Equity Curve (Spans 2 columns) */}
          <div className="ts-card ts-equity-card">
            <div className="ts-card-header">
              <span className="ts-card-title">Net Equity</span>
              <span className="ts-card-badge live">● LIVE</span>
            </div>
            <div className="ts-equity-value">
              <span className="ts-currency">$</span>
              <span className="ts-amount">24,592</span>
              <span className="ts-change positive">+18.4%</span>
            </div>
            
            {/* Animated SVG Chart */}
            <div className="ts-chart-container">
              <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="ts-svg-chart">
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Fill Area */}
                <path 
                  d="M0,35 L10,32 L20,34 L30,25 L40,28 L50,15 L60,18 L70,10 L80,12 L90,5 L100,8 L100,40 L0,40 Z" 
                  fill="url(#chartGradient)" 
                />
                {/* Line */}
                <path 
                  d="M0,35 L10,32 L20,34 L30,25 L40,28 L50,15 L60,18 L70,10 L80,12 L90,5 L100,8" 
                  fill="none" 
                  stroke="#10b981" 
                  strokeWidth="1.5" 
                  vectorEffect="non-scaling-stroke"
                  className={`ts-chart-line ${isAnimated ? 'drawn' : ''}`}
                />
              </svg>
            </div>
          </div>

          {/* CARD 2: Win Rate */}
          <div className="ts-card ts-winrate-card">
            <span className="ts-card-title">Win Rate</span>
            <div className="ts-winrate-value">
              <span className="ts-big-number">68</span>
              <span className="ts-percent">%</span>
            </div>
            <div className="ts-winrate-bar">
              <div className="ts-winrate-fill" style={{ width: isAnimated ? '68%' : '0%' }}></div>
            </div>
            <span className="ts-card-subtext">Last 50 trades</span>
          </div>

          {/* CARD 3: Profit Factor */}
          <div className="ts-card ts-profit-card">
            <span className="ts-card-title">Profit Factor</span>
            <div className="ts-profit-value">
              2.45
            </div>
            <span className="ts-card-subtext positive">Excellent</span>
          </div>

          {/* CARD 4: Winning Streak (Spans 2 columns) */}
          <div className="ts-card ts-streak-card">
            <div className="ts-streak-icon">🔥</div>
            <div className="ts-streak-info">
              <span className="ts-card-title">Current Streak</span>
              <span className="ts-streak-count">7 Consecutive Wins</span>
            </div>
            <div className="ts-streak-dots">
              {[...Array(7)].map((_, i) => (
                <div key={i} className={`ts-dot win ${isAnimated ? 'pop' : ''}`} style={{ transitionDelay: `${i * 100}ms` }}></div>
              ))}
              <div className="ts-dot pending"></div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default StatsShowcase;