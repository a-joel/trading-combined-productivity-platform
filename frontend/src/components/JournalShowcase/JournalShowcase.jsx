import React from 'react';
import './JournalShowcase.css';

const JournalShowcase = () => {
  return (
    <section className="js-section">
      <div className="js-container">
        
        {/* TEXT CONTENT */}
        <div className="js-text-content">
          <span className="js-eyebrow">Trade Journaling</span>
          <h2 className="js-headline">
            Turn Your Losses <br />
            Into <span className="js-highlight">Lessons.</span>
          </h2>
          <p className="js-description">
            A trade isn't just about P&L. It's about psychology. Log your emotional state, 
            tag your mistakes, and uncover the hidden patterns that are costing you money.
          </p>
          
          <div className="js-features-list">
            <div className="js-feature-item">
              <div className="js-check-icon">✓</div>
              <span>Tag recurring mistakes (FOMO, Revenge, Over-leverage)</span>
            </div>
            <div className="js-feature-item">
              <div className="js-check-icon">✓</div>
              <span>Track emotional state before and after execution</span>
            </div>
            <div className="js-feature-item">
              <div className="js-check-icon">✓</div>
              <span>Visualize your psychological blind spots</span>
            </div>
          </div>
        </div>

        {/* VISUAL SHOWCASE */}
        <div className="js-visual-wrapper">
          
          {/* Background decorative grid */}
          <div className="js-bg-grid"></div>

          {/* CARD 1: The Raw Data (Dark Theme) */}
          <div className="js-card js-data-card">
            <div className="js-card-header">
              <span className="js-card-label">TRADE #042</span>
              <span className="js-card-status loss">-1.5R</span>
            </div>
            
            <div className="js-data-row">
              <span className="js-data-label">PAIR</span>
              <span className="js-data-value mono">BTC/USD</span>
            </div>
            <div className="js-data-row">
              <span className="js-data-label">DIRECTION</span>
              <span className="js-data-value mono long">LONG</span>
            </div>
            <div className="js-data-row">
              <span className="js-data-label">P&L</span>
              <span className="js-data-value mono negative">-$145.00</span>
            </div>

            <div className="js-chart-placeholder">
              <div className="js-candle down"></div>
              <div className="js-candle down"></div>
              <div className="js-candle up"></div>
              <div className="js-candle down big"></div>
              <div className="js-candle down"></div>
            </div>
          </div>

          {/* CARD 2: The Reflection (Light Theme, Overlapping) */}
          <div className="js-card js-reflection-card">
            <div className="js-reflection-header">
              <div className="js-avatar">JD</div>
              <div>
                <h4 className="js-reflection-title">Post-Trade Reflection</h4>
                <span className="js-reflection-time">2 hours ago</span>
              </div>
            </div>

            <div className="js-mistake-alert">
              <span className="js-alert-icon">⚠️</span>
              <div>
                <strong>Mistake Identified:</strong>
                <span>Revenge Trading</span>
              </div>
            </div>

            <div className="js-journal-entry">
              <span className="js-journal-label">What went wrong?</span>
              <p>
                Entered immediately after the stop loss was hit on EURUSD. 
                <span className="js-text-highlight">Didn't wait for a valid setup.</span> 
                Felt frustrated and forced the trade.
              </p>
            </div>

            <div className="js-emotion-tags">
              <span className="js-emotion-tag">😤 Frustrated</span>
              <span className="js-emotion-tag"> Anxious</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default JournalShowcase;