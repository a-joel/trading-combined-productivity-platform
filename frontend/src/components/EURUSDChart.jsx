import { useEffect, useRef, useState, useCallback } from "react";
import axios from "axios";
import {
  createChart,
  CandlestickSeries,
  CrosshairMode,
  LineStyle,
} from "lightweight-charts";
import "./EURUSDChart.css";

export default function EURUSDChart() {
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const candleSeriesRef = useRef(null);

  const [activeTimeframe, setActiveTimeframe] = useState("15m");
  const [selectedSymbol, setSelectedSymbol] = useState("EURUSD");




  const loadTimeFrameData = useCallback(
    async (timeframe) => {
      try {
        setActiveTimeframe(timeframe);
        const res = await axios.get(
          `http://localhost:5000/api/${selectedSymbol.toLowerCase()}/${timeframe}`
        );

        const chartData = res.data.data
          .filter(
            (candle) =>
              candle.open !== null &&
              candle.high !== null &&
              candle.low !== null &&
              candle.close !== null
          )
          .map((candle) => {
            const cleanDate = candle.datetime
              .replace(/\./g, "-")
              .replace(" undefined", "")
              .trim();
            const isDaily = cleanDate.length === 10;

            return {
              time: isDaily
                ? cleanDate
                : Math.floor(new Date(cleanDate).getTime() / 1000),
              open: Number(candle.open),
              high: Number(candle.high),
              low: Number(candle.low),
              close: Number(candle.close),
            };
          });

        chartData.sort((a, b) => {
          if (typeof a.time === "string") return a.time.localeCompare(b.time);
          return a.time - b.time;
        });

        if (candleSeriesRef.current && chartRef.current) {
          candleSeriesRef.current.setData(chartData);
          chartRef.current.timeScale().fitContent();
        }
      } catch (error) {
        console.error("Failed to load chart data:", error);
      }
    },
    [selectedSymbol]
  );

  // Initialize chart ONCE
  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      autoSize: true,
      layout: {
        background: { color: "#ffffff" },
        textColor: "#000000",
      },
      grid: {
        vertLines: { color: "rgba(202, 202, 202, 0.3)" },
        horzLines: { color: "rgba(226, 226, 226, 0.3)" },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: "#6a6a9a", width: 1 },
        horzLine: { color: "#6a6a9a", width: 1 },
      },
      rightPriceScale: { borderColor: "#4a4a6a" },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 10,
        barSpacing: 8,
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      priceFormat: { type: "price", precision: 5, minMove: 0.00001 },
      upColor: "#000000",
      downColor: "#a0a0a0",
      borderUpColor: "#000000",
      borderDownColor: "#a0a0a0",
      wickUpColor: "#000000",
      wickDownColor: "#a0a0a0",
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;

    // Load default data
    loadTimeFrameData("15m");

    return () => {
      chart.remove();
    };
  }, []); // Empty deps - only run once

  // Reload data when symbol changes
  useEffect(() => {
    loadTimeFrameData(activeTimeframe);
  }, [selectedSymbol, loadTimeFrameData, activeTimeframe]);

  // 🎨 Drawing controls
  const handleStartDrawing = () => {
    if (primitiveRef.current) {
      primitiveRef.current.startDrawing(lineColor, 2, LineStyle.Solid);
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
    }
  };

  const timeframes = ["1m", "5m", "15m", "1h", "4h", "1d"];
  const symbolOptions = ["EURUSD", "USDCAD", "EURAUD", "NZDUSD"];

  return (
    <div className="chart-wrapper">
      {/* Top Toolbar */}
      <div className="chart-toolbar">
        <div className="toolbar-left">
          <select
            value={selectedSymbol}
            onChange={(e) => setSelectedSymbol(e.target.value)}
            className="symbol-select"
          >
            {symbolOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          {timeframes.map((tf) => (
            <button
              className={
                activeTimeframe === tf ? "tf-btn-active" : "timeframe-button"
              }
              key={tf}
              onClick={() => loadTimeFrameData(tf)}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div ref={chartContainerRef} className="chart-container" />
          {/*Dewaing toold crated here */}
      </div>
  );
}