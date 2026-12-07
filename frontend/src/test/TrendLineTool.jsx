import React, { useState, useRef, useCallback, useEffect } from 'react';
import './TrendLineTool.css';

const TrendLineTool = ({ 
  chartContainerRef,   // Ref to the parent chart container
  priceToPixel,        // Function: (price) => y pixel
  pixelToPrice,        // Function: (y pixel) => price
  timeToPixel,         // Function: (timestamp) => x pixel
  pixelToTime,         // Function: (x pixel) => timestamp
  onChartScroll,       // Callback to listen for chart pan/zoom
}) => {
  // ─── STATE ───
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [lines, setLines] = useState([]);
  const [currentLine, setCurrentLine] = useState(null); // Line being drawn
  const [selectedLineId, setSelectedLineId] = useState(null);
  const [hoveredLineId, setHoveredLineId] = useState(null);

  const svgRef = useRef(null);
  const lineIdCounter = useRef(0);

  // ─── UTILITY: Generate unique ID ───
  const generateId = () => {
    lineIdCounter.current += 1;
    return `tl-${lineIdCounter.current}-${Date.now()}`;
  };

  // ─── GET MOUSE POSITION RELATIVE TO CHART ───
  const getMousePos = useCallback((e) => {
    const container = chartContainerRef?.current || svgRef.current?.parentElement;
    if (!container) return { x: 0, y: 0 };
    const rect = container.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }, [chartContainerRef]);

  // ─── MOUSE HANDLERS ───
  const handleMouseDown = useCallback((e) => {
    if (!isDrawingMode) return;
    
    const pos = getMousePos(e);
    
    // Get logical coordinates (price and time) if conversion functions exist
    const price = pixelToPrice ? pixelToPrice(pos.y) : pos.y;
    const time = pixelToTime ? pixelToTime(pos.x) : pos.x;

    if (!currentLine) {
      // First click: Set the START point
      setCurrentLine({
        id: generateId(),
        startX: pos.x,
        startY: pos.y,
        startPrice: price,
        startTime: time,
        endX: pos.x,
        endY: pos.y,
        endPrice: price,
        endTime: time,
        color: '#000000',
        width: 2,
      });
    }
  }, [isDrawingMode, currentLine, getMousePos, pixelToPrice, pixelToTime]);

  const handleMouseMove = useCallback((e) => {
    if (!isDrawingMode || !currentLine) return;

    const pos = getMousePos(e);
    const price = pixelToPrice ? pixelToPrice(pos.y) : pos.y;
    const time = pixelToTime ? pixelToTime(pos.x) : pos.x;

    // Update the END point as the mouse moves (live preview)
    setCurrentLine((prev) => ({
      ...prev,
      endX: pos.x,
      endY: pos.y,
      endPrice: price,
      endTime: time,
    }));
  }, [isDrawingMode, currentLine, getMousePos, pixelToPrice, pixelToTime]);

  const handleMouseUp = useCallback((e) => {
    if (!isDrawingMode || !currentLine) return;

    const pos = getMousePos(e);
    
    // Only save the line if the user dragged more than 5 pixels
    // (Prevents accidental dots from single clicks)
    const distance = Math.sqrt(
      Math.pow(pos.x - currentLine.startX, 2) + 
      Math.pow(pos.y - currentLine.startY, 2)
    );

    if (distance > 5) {
      const price = pixelToPrice ? pixelToPrice(pos.y) : pos.y;
      const time = pixelToTime ? pixelToTime(pos.x) : pos.x;

      const completedLine = {
        ...currentLine,
        endX: pos.x,
        endY: pos.y,
        endPrice: price,
        endTime: time,
      };

      setLines((prev) => [...prev, completedLine]);
    }

    // Reset current drawing
    setCurrentLine(null);
  }, [isDrawingMode, currentLine, getMousePos, pixelToPrice, pixelToTime]);

  // ─── DELETE SELECTED LINE ───
  const handleDeleteLine = useCallback((id) => {
    setLines((prev) => prev.filter((line) => line.id !== id));
    setSelectedLineId(null);
  }, []);

  // ─── KEYBOARD SHORTCUT: Delete with Backspace/Delete ───
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedLineId) {
        // Don't delete if user is typing in an input field
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        handleDeleteLine(selectedLineId);
      }
      if (e.key === 'Escape') {
        setIsDrawingMode(false);
        setCurrentLine(null);
        setSelectedLineId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedLineId, handleDeleteLine]);

  // ─── RENDER A SINGLE TREND LINE ───
  const renderLine = (line, isCurrent = false) => {
    const isSelected = line.id === selectedLineId;
    const isHovered = line.id === hoveredLineId;
    const strokeWidth = isSelected ? line.width + 1 : line.width;
    const opacity = isHovered || isSelected ? 1 : 0.7;

    // Calculate angle for price label positioning
    const dx = line.endX - line.startX;
    const dy = line.endY - line.startY;

    return (
      <g key={line.id}>
        {/* Invisible wider line for easier clicking */}
        <line
          x1={line.startX}
          y1={line.startY}
          x2={line.endX}
          y2={line.endY}
          stroke="transparent"
          strokeWidth={12}
          style={{ cursor: 'pointer' }}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedLineId(line.id);
          }}
          onMouseEnter={() => setHoveredLineId(line.id)}
          onMouseLeave={() => setHoveredLineId(null)}
        />

        {/* Visible trend line */}
        <line
          x1={line.startX}
          y1={line.startY}
          x2={line.endX}
          y2={line.endY}
          stroke={line.color}
          strokeWidth={strokeWidth}
          opacity={opacity}
          strokeDasharray={isCurrent ? '6 4' : 'none'}
          style={{ pointerEvents: 'none' }}
        />

        {/* Start point circle */}
        <circle
          cx={line.startX}
          cy={line.startY}
          r={isSelected ? 5 : 3}
          fill={isSelected ? line.color : '#ffffff'}
          stroke={line.color}
          strokeWidth={2}
          style={{ cursor: 'pointer', pointerEvents: 'all' }}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedLineId(line.id);
          }}
        />

        {/* End point circle */}
        {!isCurrent && (
          <circle
            cx={line.endX}
            cy={line.endY}
            r={isSelected ? 5 : 3}
            fill={isSelected ? line.color : '#ffffff'}
            stroke={line.color}
            strokeWidth={2}
            style={{ cursor: 'pointer', pointerEvents: 'all' }}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedLineId(line.id);
            }}
          />
        )}

        {/* Price labels at endpoints */}
        {!isCurrent && line.startPrice !== undefined && (
          <>
            <g transform={`translate(${line.startX}, ${line.startY - 14})`}>
              <rect 
                x={-30} y={-10} width={60} height={18} rx={3}
                fill="#111" opacity={0.85}
              />
              <text 
                textAnchor="middle" dy={3}
                fill="#fff" fontSize={10} fontWeight={600}
                fontFamily="system-ui, sans-serif"
              >
                {typeof line.startPrice === 'number' 
                  ? line.startPrice.toFixed(line.startPrice > 100 ? 2 : 5) 
                  : ''}
              </text>
            </g>

            <g transform={`translate(${line.endX}, ${line.endY - 14})`}>
              <rect 
                x={-30} y={-10} width={60} height={18} rx={3}
                fill="#111" opacity={0.85}
              />
              <text 
                textAnchor="middle" dy={3}
                fill="#fff" fontSize={10} fontWeight={600}
                fontFamily="system-ui, sans-serif"
              >
                {typeof line.endPrice === 'number' 
                  ? line.endPrice.toFixed(line.endPrice > 100 ? 2 : 5) 
                  : ''}
              </text>
            </g>
          </>
        )}

        {/* Delete button for selected line */}
        {isSelected && !isCurrent && (
          <g 
            transform={`translate(${(line.startX + line.endX) / 2}, ${(line.startY + line.endY) / 2 - 16})`}
            style={{ cursor: 'pointer' }}
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteLine(line.id);
            }}
          >
            <circle r={10} fill="#d32f2f" />
            <text 
              textAnchor="middle" dy={4}
              fill="#fff" fontSize={12} fontWeight={700}
            >
              ×
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <div className="trendline-tool">
      {/* ─── TOOLBAR ─── */}
      <div className="trendline-toolbar">
        <button 
          className={`trendline-btn ${isDrawingMode ? 'active' : ''}`}
          onClick={() => {
            setIsDrawingMode(!isDrawingMode);
            setCurrentLine(null);
            setSelectedLineId(null);
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="4" y1="20" x2="20" y2="4" />
          </svg>
          {isDrawingMode ? 'Drawing...' : 'Trend Line'}
        </button>

        {lines.length > 0 && (
          <button 
            className="trendline-btn danger"
            onClick={() => {
              setLines([]);
              setSelectedLineId(null);
            }}
          >
            Clear All ({lines.length})
          </button>
        )}

        {isDrawingMode && (
          <span className="trendline-hint">
            Click and drag to draw • ESC to cancel
          </span>
        )}
      </div>

      {/* ─── SVG OVERLAY ─── */}
      <svg
        ref={svgRef}
        className={`trendline-svg ${isDrawingMode ? 'drawing-mode' : ''}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          if (currentLine) {
            // If mouse leaves while drawing, cancel the line
            setCurrentLine(null);
          }
        }}
        onClick={(e) => {
          // Click on empty space deselects
          if (e.target === svgRef.current) {
            setSelectedLineId(null);
          }
        }}
      >
        {/* Render all saved lines */}
        {lines.map((line) => renderLine(line))}
        
        {/* Render the line currently being drawn */}
        {currentLine && renderLine(currentLine, true)}
      </svg>
    </div>
  );
};

export default TrendLineTool;