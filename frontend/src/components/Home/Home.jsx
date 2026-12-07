import React, { useState, useEffect } from 'react';
import './Home.css';
import Navbar from '../navbar/Navbar';
import ForexSentiment from '../ForexSentiment/ForexSentiment';
import TradingNews from '../TradingNews/TradingNews';
import AlgoTradingInfo from '../AlgoTradingInfo/AlgoTradingInfo';
import WelcomeFooter from '../WelcomeFooter/WelcomeFooter';
import '../../theme/theme.css'

const Home = () => {
  return (
    <div className="home-page">
      
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">🚀 100% FREE PLATFORM</div>
          <h1 className="hero-title">
            Professional Algorithmic Trading
            <span className="gradient-text"> Made Simple</span>
          </h1>
          <p className="hero-subtitle">
            Advanced trading algorithms, real-time market sentiment, and institutional-grade tools.
            No fees. No hidden costs. Just pure trading power.
          </p>
          <div className="hero-cta">
            <button className="btn-primary">Start Trading Free</button>
            <button className="btn-secondary">View Documentation</button>
          </div>
          <div className="hero-stats">
            <div className="stat-item">
              <div className="stat-number">24/7</div>
              <div className="stat-label">Market Coverage</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">50+</div>
              <div className="stat-label">Currency Pairs</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">0$</div>
              <div className="stat-label">Platform Fees</div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Forex Sentiment Section */}
      <section className="forex-section">
        <div className="section-header">
          <h2 className="section-title">Live Forex Market Sentiment</h2>
          <p className="section-subtitle">Real-time analysis of major and minor currency pairs</p>
        </div>
        <ForexSentiment />
      </section>

      {/* Trading News Section */}
      <section className="news-section">
        <div className="section-header">
          <h2 className="section-title">Latest Trading News</h2>
          <p className="section-subtitle">Stay informed with the latest market movements</p>
        </div>
        <TradingNews />
      </section>

      {/* Algorithmic Trading Info Section */}
      <section className="algo-section">
        <div className="section-header">
          <h2 className="section-title">Why Algorithmic Trading?</h2>
          <p className="section-subtitle">Discover the power of automated trading strategies</p>
        </div>
        <AlgoTradingInfo />
      </section>

      {/* Free Platform Announcement */}
      <section className="free-platform-section">
        <div className="free-platform-content">
          <div className="free-badge">✨ LIMITED TIME OFFER</div>
          <h2 className="free-title">Professional Tools. Zero Cost.</h2>
          <p className="free-description">
            We believe every trader deserves access to institutional-grade tools. 
            That's why our entire platform is completely free. No subscription fees, 
            no hidden charges, no premium tiers. Just pure, unrestricted trading power.
          </p>
          <div className="free-features">
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <div className="feature-text">Unlimited Algorithmic Strategies</div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <div className="feature-text">Real-time Market Data</div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <div className="feature-text">Advanced Analytics Dashboard</div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <div className="feature-text">24/7 Customer Support</div>
            </div>
          </div>
          <button className="btn-primary-large">Get Started Now - It's Free</button>
        </div>
      </section>

    </div>
  );
};

export default Home;