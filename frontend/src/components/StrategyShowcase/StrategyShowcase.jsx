import React, { useEffect, useRef, useState } from 'react';
import './StrategyShowcase.css';

// Scroll animation hook
const useScrollAnimation = () => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return [ref, isVisible];
};

const StrategyShowcase = () => {
  const [sectionRef, sectionVisible] = useScrollAnimation();

  return (
    <section className={`ss-section ${sectionVisible ? 'ss-visible' : ''}`} ref={sectionRef}>
      <div className="ss-container">
        
        {/* Text Content */}
        <div className="ss-content">
          <h2 className="ss-title">
            Test Your Strategies.<br />
            <span className="ss-gradient-text">Trade with Confidence.</span>
          </h2>
          <p className="ss-description">
            Backtest your trading ideas against real market data. Analyze performance metrics, 
            refine your approach, and build the confidence you need before risking real capital.
          </p>
          
          <div className="ss-features">
            <div className="ss-feature">
              <div className="ss-feature-icon">📊</div>
              <div className="ss-feature-text">
                <h4>Historical Data</h4>
                <p>Test against years of market data</p>
              </div>
            </div>
            <div className="ss-feature">
              <div className="ss-feature-icon">📈</div>
              <div className="ss-feature-text">
                <h4>Performance Analytics</h4>
                <p>Detailed P&L and equity curves</p>
              </div>
            </div>
            <div className="ss-feature">
              <div className="ss-feature-icon">🎯</div>
              <div className="ss-feature-text">
                <h4>Risk Metrics</h4>
                <p>Understand drawdowns and win rates</p>
              </div>
            </div>
          </div>

          <button className="ss-cta-btn">
            Start Backtesting
            <span className="ss-cta-arrow">→</span>
          </button>
        </div>

        {/* Images with Fade Effect */}
        <div className="ss-images-wrapper">
          <div className="ss-image-container">
            <img 
              src="https://i.pinimg.com/736x/a3/9e/0c/a39e0c2cf1b85e1c798876f4526ac48f.jpg" 
              alt="Trading Chart Analysis" 
              className="ss-image"
            />
            <div className="ss-image-fade"></div>
          </div>
          <div className="ss-image-container">
            <img 
              src="https://i.pinimg.com/736x/18/10/09/181009c2c4a655afe7fb31519526a12d.jpg" 
              alt="P&L Equity Graph" 
              className="ss-image"
            />
            <div className="ss-image-fade"></div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default StrategyShowcase;