import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import './ProductivityNavbar.css';
import NotificationBell from '../../Notification/NotificationBell';
import '../../../theme/theme.css'
import ThemeToggle from '../../../theme/ThemeToggle';

const ProductivityNavbar = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const closeMenu = () => setIsMenuOpen(false);

    return (
        <nav className="pg-navbar">
            <div className="pg-container">
                
                {/* Brand */}
                <NavLink to="/productivity" className="pg-brand" onClick={closeMenu}>
                    Productive<span className="pg-brand-dot">.</span>
                </NavLink>

                {/* Hamburger */}
                <div 
                    className={`pg-hamburger ${isMenuOpen ? 'pg-hamburger--active' : ''}`} 
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    <span className="pg-bar"></span>
                    <span className="pg-bar"></span>
                    <span className="pg-bar"></span>
                </div>

                {/* Menu */}
                <ul className={`pg-menu ${isMenuOpen ? 'pg-menu--active' : ''}`}>
                    <li className="pg-item">
                        <NavLink 
                            to="/productivity/time-tracking" 
                            className="pg-link"
                            onClick={closeMenu}
                        >
                            Time Tracker
                        </NavLink>
                    </li>
                    <li className="pg-item">
                        <NavLink 
                            to="/productivity/todo-list" 
                            className="pg-link"
                            onClick={closeMenu}
                        >
                            To-Do List
                        </NavLink>
                    </li>
                    <li className="pg-item">
                        <NavLink 
                            to="/home" 
                            className="pg-link"
                            onClick={closeMenu}
                        >
                            Trading Platform
                        </NavLink>
                    </li>
                </ul>
            </div>
            <div>
                <NotificationBell />
                <ThemeToggle></ThemeToggle>
            </div>
        </nav>
    );
};

export default ProductivityNavbar;