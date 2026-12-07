import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import WelcomeNavbar from '../WelcomeNavbar/WelcomeNavbar';
import './WelcomePage.css';
import StrategyShowcase from '../StrategyShowcase/StrategyShowcase';
import JournalShowcase from '../JournalShowcase/JournalShowcase';
import StatsShowcase from '../StateShowcase/StatsShowcase';
import PrecisionToolsShowcase from '../PrecisionToolsShowcase/PrecisionToolsShowcase';

// Custom hook for scroll animations
const useScrollAnimation = () => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target); // Only animate once
        }
      },
      { threshold: 0.15 } // Trigger when 15% of the element is visible
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return [ref, isVisible];
};

const WelcomePage = () => {
  const [heroRef, heroVisible] = useScrollAnimation();
  const [feat1Ref, feat1Visible] = useScrollAnimation();
  const [feat2Ref, feat2Visible] = useScrollAnimation();
  const [feat3Ref, feat3Visible] = useScrollAnimation();
  const [ctaRef, ctaVisible] = useScrollAnimation();


  const [toolsRef, toolsVisible] = useScrollAnimation();
  const [prodRef, prodVisible] = useScrollAnimation();

  const features = [
    {
      ref: feat1Ref,
      visible: feat1Visible,
      title: "Advanced Charting & Analysis",
      desc: "Access real-time Forex, Crypto, and Gold charts with professional drawing tools, trendlines, and multi-timeframe analysis.",
      icon: ""
    },
    {
      ref: feat2Ref,
      visible: feat2Visible,
      title: "Smart Risk Management",
      desc: "Calculate exact position sizes, lot sizes, and risk percentages instantly. Never over-leverage a trade again.",
      icon: "🛡️"
    },
    {
      ref: feat3Ref,
      visible: feat3Visible,
      title: "Integrated Productivity",
      desc: "Track your trading hours, manage your daily tasks, and backtest your strategies all in one unified dashboard.",
      icon: "⚡"
    }
  ];

  return (
    <div className="wp-page">
      <WelcomeNavbar />

      {/* HERO SECTION */}
      <section className={`wp-section wp-hero ${heroVisible ? 'wp-visible' : ''}`} ref={heroRef}>
        <div className="wp-container">
          <span className="wp-badge">The All-in-One Trading Workspace</span>
          <h1 className="wp-hero-title">
            Master Your Markets.<br />
            <span className="wp-text-gradient">Optimize Your Routine.</span>
          </h1>
          <p className="wp-hero-desc">
            Stop juggling between charting platforms, calculators, and productivity apps. 
            We bring professional trading tools and workflow management into one seamless, minimal interface.
          </p>
          <div className="wp-hero-buttons">
            <Link to="/auth/register" className="wp-btn wp-btn-primary">Create Free Account</Link>
            <Link to="/auth/signin" className="wp-btn wp-btn-secondary">Sign In</Link>
          </div>
        </div>
      </section>

     

      <StrategyShowcase />

      <JournalShowcase />

      <StatsShowcase />

            {/* TRADING TOOLS TEASER SECTION */}
      <PrecisionToolsShowcase />

            {/* PRODUCTIVITY TEASER SECTION */}
      <section className={`wp-section wp-productivity-teaser ${prodVisible ? 'wp-visible' : ''}`} ref={prodRef}>
        <div className="wp-container wp-teaser-container">
          
          <div className="wp-teaser-badge">
            <span className="wp-teaser-dot"></span>
            Also included
          </div>
          
          <h2 className="wp-teaser-title">Beyond the charts.</h2>
          
          <p className="wp-teaser-desc">
            A disciplined trader is a productive professional. 
            We've also built a minimal suite of tools to help you manage your time, 
            track your daily tasks, and stay focused on your goals.
          </p>

          <Link to="/productivity" className="wp-teaser-link">
            Explore productivity tools
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </Link>

        </div>
      </section>

            {/* BOTTOM CTA */}
      <section className={`wp-section wp-cta ${ctaVisible ? 'wp-visible' : ''}`} ref={ctaRef}>
        <div className="wp-container wp-cta-container">
          
          <h2 className="wp-cta-title">
            Your <span className="wp-text-highlight">professional trading workspace</span> <br className="wp-desktop-br" />
            is ready when you are.
          </h2>
          
          <p className="wp-cta-desc">
            Stop juggling spreadsheets and charting apps. Track your performance, 
            manage your risk, and stay disciplined—all in one place.
          </p>

          <div className="wp-cta-actions">
            <Link to="/auth/register" className="wp-btn wp-btn-primary wp-btn-large">
              Create Free Account
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </Link>
            <Link to="/tools" className="wp-btn wp-btn-secondary wp-btn-large">
              Explore Tools
            </Link>
          </div>

          {/* Trust Signals */}
          <div className="wp-cta-trust">
            <span className="wp-trust-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Free forever
            </span>
            <span className="wp-trust-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              No credit card required
            </span>
            <span className="wp-trust-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Setup in 30 seconds
            </span>
          </div>

        </div>
      </section>
    </div>
  );
};

export default WelcomePage;