import React from 'react';
import { Link } from 'react-router-dom';
import './WelcomeNavbar.css';

const WelcomeNavbar = () => {
  return (
    <nav className="wn-navbarr">
      <div className="wn-containerr">
        <Link to="/" className="wn-logo">
          TradeFlow<span className="wn-logo-dot">.</span>
        </Link>
        
        <div className="wn-auth-links">
          <Link to="/auth/signin" className="wn-link wn-link-signin">
            Sign In
          </Link>
          <Link to="/auth/register" className="wn-link wn-link-register">
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default WelcomeNavbar;