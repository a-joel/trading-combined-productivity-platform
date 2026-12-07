import React from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Contact, Home, Lightbulb, Play, ToolCase } from 'lucide-react'
import './Navbar.css'
import NotificationBell from '../Notification/NotificationBell'
import { getCurrentUser } from '../../utils/userInstance'
import ThemeToggle from '../../theme/ThemeToggle'
import '../../theme/theme.css'

const Navbar = () => {

    const user = getCurrentUser();
    const username = user.name;
    console.log(username, user);
    
  return (
    <div className='nav-container'>
        <nav>
            <NavLink to="/home" className={({ isActive }) => (isActive ? 'active' : '')}>
                <Home size={30} /> <p>Home</p>
            </NavLink>
            {/* <NavLink to="/live" className={({ isActive }) => (isActive ? 'active' : '')}>
                <Play size={30} /> <p>Live</p>
            </NavLink>
            <NavLink to="/backtest" className={({ isActive }) => (isActive ? 'active' : '')}>
                <Play size={30} /> <p>Backtest</p>
            </NavLink> */}
            <NavLink to="/strategy" className={({ isActive }) => (isActive ? 'active' : '')}>
                <Lightbulb size={30}/> <p>Strategy</p>
            </NavLink>
            <NavLink to="/tools" className={({ isActive }) => (isActive ? 'active' : '')}>
                <ToolCase size={30}/> <p>Tools</p>
            </NavLink>
            <NavLink to="/calendar" className={({ isActive }) => (isActive ? 'active' : '')}>
                <ToolCase size={30}/> <p>Calendar</p>
            </NavLink>
            {/* <NavLink to="/productivity" className={({ isActive }) => (isActive ? 'active' : '')}>
                <ToolCase size={30}/> <p>Productivty</p>
            </NavLink> */}

        </nav>
        <nav>
            <NotificationBell />
            <NavLink to="/profile" className={({ isActive }) => (isActive ? 'active' : '')}>
                <Contact size={30} /> {username ? username : <p>Profile</p>}
            </NavLink>
            <ThemeToggle></ThemeToggle>
        </nav>
    </div>
  )
}

export default Navbar