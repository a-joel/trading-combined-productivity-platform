import React, { useState } from 'react';
import './Tools.css';
import PositionSizeCalculator from './PositionSizeCalculator/PositionSizecalculator';

// Placeholder components for the other tools (replace these with your actual components later)
const Tool2Placeholder = () => <div className="placeholder-tool">Tool 2 Content Goes Here</div>;
const Tool3Placeholder = () => <div className="placeholder-tool">Tool 3 Content Goes Here</div>;

const Tools = () => {
  // State to track which tool is currently active
  const [activeTool, setActiveTool] = useState('position-size');

  return (
    <div className="tools-main-container">
      <div className="tools-container">
        
        {/* Navigation Bar */}
        <div className="tools-bar">
          <button 
            className={`tool-btn ${activeTool === 'position-size' ? 'active' : ''}`}
            onClick={() => setActiveTool('position-size')}
          >
            Position Size
          </button>
          
          <button 
            className={`tool-btn ${activeTool === 'tool-2' ? 'active' : ''}`}
            onClick={() => setActiveTool('tool-2')}
          >
            Tool 2
          </button>
          
          <button 
            className={`tool-btn ${activeTool === 'tool-3' ? 'active' : ''}`}
            onClick={() => setActiveTool('tool-3')}
          >
            Tool 3
          </button>
        </div>

        {/* Content Area */}
        <div className="tools-content">
          {activeTool === 'position-size' && <PositionSizeCalculator />}
          {activeTool === 'tool-2' && <Tool2Placeholder />}
          {activeTool === 'tool-3' && <Tool3Placeholder />}
        </div>
        
      </div>
    </div>
  );
};

export default Tools;