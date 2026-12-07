import { useEffect, useRef, useState } from 'react';
import { createChart, CandlestickSeries, CrosshairMode } from 'lightweight-charts';
import TrendlinePrimitive from '../utils/TrendlinePrimitive';
import './TrendlineTool.css';

export default function TrendlineTool() {
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const primitiveRef = useRef(null);
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [lines, setLines] = useState([]);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Create chart
    const chart = createChart(chartContainerRef.current, {
      autoSize: true,
      layout: {
        background: { color: '#ffffff' },
        textColor: '#000000',
      },
      grid: {
        vertLines: { color: '#e0e0e0' },
        horzLines: { color: '#e0e0e0' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
      },
    });

    // Add candlestick series
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });

    // Load sample data
    const sampleData = [
      { time: '2024-01-01', open: 100, high: 110, low: 95, close: 105 },
      { time: '2024-01-02', open: 105, high: 115, low: 100, close: 110 },
      { time: '2024-01-03', open: 110, high: 120, low: 108, close: 115 },
      { time: '2024-01-04', open: 115, high: 125, low: 112, close: 120 },
      { time: '2024-01-05', open: 120, high: 130, low: 118, close: 125 },
    ];
    candleSeries.setData(sampleData);

    // Create and attach trendline primitive
    const primitive = new TrendlinePrimitive();
    chart.attachPrimitive(primitive);
    
    primitiveRef.current = primitive;
    chartRef.current = chart;

    // Update lines state periodically
    const interval = setInterval(() => {
      if (primitive) {
        setLines([...primitive.getLines()]);
      }
    }, 100);

    return () => {
      clearInterval(interval);
      chart.remove();
    };
  }, []);

  const handleStartDrawing = () => {
    if (primitiveRef.current) {
      primitiveRef.current.startDrawing();
      setIsDrawing(true);
    }
  };

  const handleCancelDrawing = () => {
    if (primitiveRef.current) {
      primitiveRef.current.cancelDrawing();
      setIsDrawing(false);
    }
  };

  const handleDeleteLine = (index) => {
    if (primitiveRef.current) {
      primitiveRef.current.deleteLine(index);
      setLines([...primitiveRef.current.getLines()]);
    }
  };

  const handleClearAll = () => {
    if (primitiveRef.current) {
      primitiveRef.current.clearAll();
      setLines([]);
      setIsDrawing(false);
    }
  };

  return (
    <div className="trendline-tool-container">
      {/* Toolbar */}
      <div className="toolbar">
        <div className="toolbar-section">
          <h3>Trendline Drawing Tool</h3>
          
          {!isDrawing ? (
            <button className="btn btn-primary" onClick={handleStartDrawing}>
              ✏️ Draw Trendline
            </button>
          ) : (
            <button className="btn btn-warning" onClick={handleCancelDrawing}>
              ❌ Cancel Drawing
            </button>
          )}
          
          <button className="btn btn-danger" onClick={handleClearAll}>
            🗑️ Clear All
          </button>
        </div>

        {isDrawing && (
          <div className="drawing-indicator">
            <span className="pulse-dot"></span>
            <span>Click on chart to set start point, then click again for end point</span>
          </div>
        )}
      </div>

      {/* Chart Container */}
      <div
        ref={chartContainerRef}
        className="chart-container"
      />

      {/* Lines List */}
      {lines.length > 0 && (
        <div className="lines-panel">
          <h4>Drawing Lines ({lines.length})</h4>
          <div className="lines-list">
            {lines.map((line, index) => (
              <div key={index} className="line-item">
                <div className="line-info">
                  <span className="line-color" style={{ backgroundColor: line.color }}></span>
                  <span>Line {index + 1}</span>
                  <span className="line-details">
                    {line.startTime} → {line.endTime}
                  </span>
                </div>
                <button
                  className="btn-delete"
                  onClick={() => handleDeleteLine(index)}
                  title="Delete this line"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}