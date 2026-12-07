import React from 'react';
import './AlgoTradingInfo.css';

const AlgoTradingInfo = () => {
  const features = [
    {
      icon: '⚡',
      title: 'Lightning Fast Execution',
      description: 'Execute trades in milliseconds with our optimized infrastructure. Never miss a market opportunity.'
    },
    {
      icon: '🎯',
      title: 'Precision Algorithms',
      description: 'Our AI-powered strategies analyze millions of data points to identify high-probability trading setups.'
    },
    {
      icon: '🛡️',
      title: 'Advanced Risk Management',
      description: 'Built-in stop-loss, take-profit, and position sizing tools to protect your capital.'
    },
    {
      icon: '📊',
      title: 'Real-time Analytics',
      description: 'Comprehensive dashboard with live performance metrics, P&L tracking, and strategy optimization.'
    },
    {
      icon: '🔒',
      title: 'Bank-grade Security',
      description: '256-bit encryption, 2FA authentication, and cold storage for maximum fund protection.'
    },
    {
      icon: '🌐',
      title: '24/7 Market Coverage',
      description: 'Trade forex, crypto, and commodities around the clock with our always-on infrastructure.'
    }
  ];

  return (
    <div className="algo-info-container">
      <div className="features-grid">
        {features.map((feature, index) => (
          <div key={index} className="feature-card">
            <div className="feature-icon">{feature.icon}</div>
            <h3 className="feature-title">{feature.title}</h3>
            <p className="feature-description">{feature.description}</p>
          </div>
        ))}
      </div>

      <div className="algo-benefits">
        <div className="benefit-item">
          <div className="benefit-number">01</div>
          <div className="benefit-content">
            <h4>Emotion-Free Trading</h4>
            <p>Remove human emotion from your trading decisions. Our algorithms execute based on data, not fear or greed.</p>
          </div>
        </div>
        <div className="benefit-item">
          <div className="benefit-number">02</div>
          <div className="benefit-content">
            <h4>Backtesting Capabilities</h4>
            <p>Test your strategies against historical data before risking real capital. See how your algorithm would have performed.</p>
          </div>
        </div>
        <div className="benefit-item">
          <div className="benefit-number">03</div>
          <div className="benefit-content">
            <h4>Multi-Strategy Support</h4>
            <p>Run multiple algorithms simultaneously. Diversify your approach and maximize your market coverage.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlgoTradingInfo;