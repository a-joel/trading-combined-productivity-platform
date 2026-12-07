import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeContext';
import './ThemeToggle.css'; // Import the new CSS

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    // Add the theme class to the button so CSS knows which state we are in
    <button 
      className={`theme-toggle ${theme}`} 
      onClick={toggleTheme} 
      aria-label="Toggle dark mode"
    >
      {/* Render BOTH icons so CSS can animate them simultaneously */}
      <Sun className="theme-icon sun-icon" size={20} strokeWidth={2} />
      <Moon className="theme-icon moon-icon" size={20} strokeWidth={2} />
    </button>
  );
};

export default ThemeToggle;