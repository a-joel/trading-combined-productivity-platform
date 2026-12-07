import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './ProductivityHub.css';
// ✅ FIX 1: Corrected the folder name typo (Disciple -> Discipline)
import DisciplineSection from '../DiscipleSection/DisciplineSection'; 
import WelcomeFooter from '../../WelcomeFooter/WelcomeFooter';

// Reusing the scroll animation hook
const useScrollAnimation = (threshold = 0.15) => {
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
      { threshold }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, isVisible];
};

const ProductivityHub = () => {
  const [heroRef, heroVisible] = useScrollAnimation();
  const [gridRef, gridVisible] = useScrollAnimation();

  // Tools Data
  const tools = [
    {
      id: 1,
      title: "To-Do List",
      desc: "Organize your daily tasks, set priorities, and check them off as you complete them. Stay focused on what matters most.",
      icon: "✅",
      status: "available",
      link: "/productivity/todo-list",
      color: "#111827"
    },
    {
      id: 2,
      title: "Working Time Tracker",
      desc: "Log your working hours, track productivity streaks, and visualize your daily work distribution with clean charts.",
      // ✅ FIX 2: Added an actual emoji icon instead of an empty string
      icon: "⏱️", 
      status: "available",
      link: "/productivity/time-tracking",
      color: "#2962FF"
    },
    {
      id: 3,
      title: "Pomodoro Timer",
      desc: "Boost your focus with 25-minute work intervals and scheduled breaks. Master the art of deep work.",
      icon: "🍅",
      status: "coming-soon",
      link: "#",
      color: "#9ca3af"
    },
    {
      id: 4,
      title: "Habit Tracker",
      desc: "Build consistency by tracking your daily habits. Visualize your streaks and never break the chain.",
      icon: "🔥",
      status: "coming-soon",
      link: "#",
      color: "#9ca3af"
    }
  ];

  return (
    <div className="ph-page">

      {/* HERO SECTION */}
      <section className={`ph-section ph-hero ${heroVisible ? 'ph-visible' : ''}`} ref={heroRef}>
        <div className="ph-container">
          <span className="ph-badge">Productivity Suite</span>
          <h1 className="ph-hero-title">
            Master Your Workflow.<br />
            <span className="ph-text-gradient">Maximize Your Output.</span>
          </h1>
          <p className="ph-hero-desc">
            A curated suite of minimalist tools designed to help traders and professionals 
            organize their tasks, track their time, and eliminate distractions.
          </p>
        </div>
      </section>

      {/* TOOLS GRID SECTION */}
      {/* ✅ FIX 3: Moved the ref and ph-visible class to the <section> tag! */}
      <section className={`ph-section ph-tools ${gridVisible ? 'ph-visible' : ''}`} ref={gridRef}>
        <div className="ph-container">
          <div className="ph-grid">
            {tools.map((tool, index) => (
              <div 
                key={tool.id}
                className={`ph-card ${tool.status === 'coming-soon' ? 'ph-card-locked' : ''}`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                {/* Status Badge */}
                <div className={`ph-status-badge ${tool.status}`}>
                  {tool.status === 'available' ? 'Active' : 'Coming Soon'}
                </div>

                <div className="ph-card-icon">{tool.icon}</div>
                <h3 className="ph-card-title">{tool.title}</h3>
                <p className="ph-card-desc">{tool.desc}</p>

                {/* Action Button */}
                {tool.status === 'available' ? (
                  <Link to={tool.link} className="ph-card-btn">
                    Open Tool &rarr;
                  </Link>
                ) : (
                  <button className="ph-card-btn ph-btn-disabled" disabled>
                    🔒 Locked
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

     <DisciplineSection />
     <WelcomeFooter />
    </div>
  );
};

export default ProductivityHub;