import React from 'react';
import { ThemeProvider } from './component/theme/ThemeContext';
import ThemeToggle from './component/theme/ThemeToggle';
import './component/theme/theme.css'; // Import the CSS from Step 1

function App() {
  return (
    // Wrap everything in the ThemeProvider
    <ThemeProvider>
      <div style={{ padding: '20px' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h1>My Awesome App</h1>
          <ThemeToggle />
        </header>

        <main>
          <div className="card">
            <h2>Welcome!</h2>
            <p>This card uses CSS variables. Try toggling the theme!</p>
          </div>
        </main>
      </div>
    </ThemeProvider>
  );
}

export default App;