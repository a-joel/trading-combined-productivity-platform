import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './DisciplineSection.css';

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

const DisciplineSection = () => {
  const [sectionRef, sectionVisible] = useScrollAnimation();
  const [img1Ref, img1Visible] = useScrollAnimation();
  const [img2Ref, img2Visible] = useScrollAnimation();

  return (
    <section className={`zd-section ${sectionVisible ? 'zd-visible' : ''}`} ref={sectionRef}>
      <div className="zd-container">

        {/* PHILOSOPHICAL HEADER */}
        <div className="zd-header">
          <span className="zd-eyebrow">The Mind of a Trader</span>
          <h2 className="zd-headline">
            Trading without discipline <br />
            is just <span className="zd-strike">gambling</span> <span className="zd-italic">in slow motion.</span>
          </h2>
          <p className="zd-philosophy">
            The market doesn't reward the smartest. It rewards the most disciplined. 
            Every impulsive trade, every skipped journal entry, every ignored rule — 
            it all compounds against you.
          </p>
        </div>

        {/* DUAL IMAGES */}
        <div className="zd-images-grid">
          
          {/* Image 1: Meditation / Inner Focus */}
          <div 
            className={`zd-image-card zd-image-meditation ${img1Visible ? 'zd-visible' : ''}`}
            ref={img1Ref}
          >
            <div className="zd-image-wrapper">
              <img 
                src="https://i.pinimg.com/736x/9e/2f/21/9e2f216a1717d55e74523f89d94fe330.jpg" 
                alt="Meditation and inner focus"
                className="zd-image"
              />
              <div className="zd-image-overlay"></div>
            </div>
            <div className="zd-image-caption">
              <span className="zd-caption-number">01</span>
              <div className="zd-caption-text">
                <h4>Master the mind first.</h4>
                <p>Before you master the chart, you must master yourself.</p>
              </div>
            </div>
          </div>

          {/* Image 2: Focused Trading */}
          <div 
            className={`zd-image-card zd-image-trading ${img2Visible ? 'zd-visible' : ''}`}
            ref={img2Ref}
            style={{ transitionDelay: '200ms' }}
          >
            <div className="zd-image-wrapper">
              <img 
                src="https://i.pinimg.com/736x/df/c7/5f/dfc75f4dd8caeefd2da09346f87b2ec0.jpg" 
                alt="Focused trader analyzing charts"
                className="zd-image"
              />
              <div className="zd-image-overlay"></div>
            </div>
            <div className="zd-image-caption">
              <span className="zd-caption-number">02</span>
              <div className="zd-caption-text">
                <h4>Then execute with precision.</h4>
                <p>Discipline turns analysis into consistent, repeatable results.</p>
              </div>
            </div>
          </div>

        </div>

        {/* TOOLS PITCH */}
        <div className="zd-tools-pitch">
          <div className="zd-pitch-divider">
            <span className="zd-divider-line"></span>
            <span className="zd-divider-text">Stay on track</span>
            <span className="zd-divider-line"></span>
          </div>

          <h3 className="zd-pitch-title">
            Built for the disciplined trader.
          </h3>
          <p className="zd-pitch-desc">
            Our productivity suite removes the friction from good habits. 
            Track your hours. Log your tasks. Protect your routine.
          </p>

          <div className="zd-tools-list">
            <div className="zd-tool-pill">
              <span className="zd-tool-dot"></span>
              Time Tracker
            </div>
            <div className="zd-tool-pill">
              <span className="zd-tool-dot"></span>
              To-Do List
            </div>
            <div className="zd-tool-pill">
              <span className="zd-tool-dot"></span>
              Habit Tracking
            </div>
            <div className="zd-tool-pill">
              <span className="zd-tool-dot"></span>
              Focus Timer
            </div>
          </div>

          <Link to="/productivity" className="zd-cta-link">
            Explore the productivity suite
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </Link>
        </div>

      </div>
    </section>
  );
};

export default DisciplineSection;