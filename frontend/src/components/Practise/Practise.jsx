import { useEffect, useRef, useState, useCallback } from "react";
import axios from "axios";
import { Expand, Maximize, Maximize2, Minimize2 } from "lucide-react";
import {
  createChart,
  CandlestickSeries,
  LineSeries,
  CrosshairMode,
} from "lightweight-charts";
import "./Practise.css";

const Practise = () => {
  const chartContainerRef = useRef(null);

  // 🛑 1. CREATE REFS TO HOLD THE CHART AND SERIES INSTANCES
  const chartRef = useRef(null);
  const candleSeriesRef = useRef(null);
  const trendLineRef = useRef(null); // Added in case you need to update the line later

  const [activeTimeframe, setActiveTimeframe] = useState("15m");
  const [symbol, setSymbol] = useState(""); // Placeholder for symbol state
  const [selectedSymbol, setSelectedSymbol] = useState("EURUSD");

  useEffect(() => {
    loadTimeFrameData(activeTimeframe);
  }, [selectedSymbol]);

  // 🛑 2. MOVE THE FUNCTION OUTSIDE OF useEffect
  // We wrap it in useCallback so it doesn't cause infinite re-render loops
  const loadTimeFrameData = useCallback(
    async (timeframe) => {
      try {
        setActiveTimeframe(timeframe);

        const res = await axios.get(
          `http://localhost:5000/api/${selectedSymbol.toLowerCase()}/${timeframe}`,
        );
        const symbol =
          res.data.data.length > 0 ? res.data.data[0].symbol : "No Symbol";
        setSymbol(symbol); // Update symbol state if needed
        const chartData = res.data.data
          .filter(
            (candle) =>
              candle.open !== null &&
              candle.high !== null &&
              candle.low !== null &&
              candle.close !== null,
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

        // 🛑 3. USE THE REFS TO UPDATE THE CHART
        if (candleSeriesRef.current && chartRef.current) {
          candleSeriesRef.current.setData(chartData);
          chartRef.current.timeScale().fitContent();
        }
      } catch (error) {
        console.error("Failed to load chart data:", error);
      }
    },
    [selectedSymbol],
  );

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      // 💡 PRO TIP: Since you are using v5 (addSeries syntax), use autoSize!
      // This automatically handles window resizing. You can delete the manual resizeHandler.
      autoSize: true,
      layout: {
        background: { color: "#ffffff" },
        textColor: "#000000",
      },
      grid: {
        vertLines: {
          color: "rgba(202, 202, 202, 0.3)",
        },
        horzLines: {
          color: "rgba(226, 226, 226, 0.3)",
        },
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

    const trendLineSeries = chart.addSeries(LineSeries);

    // 🛑 4. SAVE THE INSTANCES TO THE REFS
    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;
    trendLineRef.current = trendLineSeries;

    // Load the default timeframe when the component mounts
    loadTimeFrameData("15m");

    return () => {
      chart.remove();
    };
  }, [loadTimeFrameData]); // Added loadTimeFrameData to dependencies

  const timeframes = ["1m", "5m", "15m", "1h", "4h", "1d"];
  const options = ["EURUSD", "USDCAD", "EURAUD", "NZDUSD"];

  // State
  const [isFullscreen, setIsFullscreen] = useState(false);
  const chartBoxRef = useRef(null);

  const toggleFullscreen = async () => {
  console.log("Fullscreen button clicked");
  console.log("chartBoxRef.current:", chartBoxRef.current);
  
  if (!chartBoxRef.current) {
    console.error("❌ chartBoxRef.current is null! Make sure ref is attached to a DOM element.");
    return;
  }

  try {
    if (!document.fullscreenElement) {
      console.log("Entering fullscreen...");
      await chartBoxRef.current.requestFullscreen();
      console.log("✅ Entered fullscreen successfully");
      setIsFullscreen(true)
    } else {
      console.log("Exiting fullscreen...");
      await document.exitFullscreen();
      console.log("✅ Exited fullscreen successfully");
      setIsFullscreen(false)
    }
  } catch (error) {
    console.error("❌ Fullscreen error:", error);
  }
};
  return (
    <>
  <>
    {/* 🛑 ADD ref={chartBoxRef} HERE */}
    <div className="chart-container" ref={chartBoxRef}>
      
      <div className="timeframe-buttons">
        <select
          value={selectedSymbol}
          onChange={(e) => setSelectedSymbol(e.target.value)}
          className="symbol-select"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        {timeframes.map((tf) => (
          <button
            className={activeTimeframe === tf ? "tf-btn-active" : "timeframe-button"}
            key={tf}
            onClick={() => loadTimeFrameData(tf)}
          >
            {tf}
          </button>
        ))}

        {/* Fullscreen Button */}
        <button
          className="fullscreen-btn"
          onClick={toggleFullscreen}
          title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
        >
          {isFullscreen ? <Expand size={25} /> : <Maximize size={25} />}
        </button>
      </div>

      <div className="chart-area">
        <div className="drawing-tools">
          {/* Your drawing tools */}
        </div>

        <div className="chart-wrapper" >
          {/* 🛑 This is the OTHER ref (for lightweight-charts), leave it alone */}
          <div
            ref={chartContainerRef}
            style={isFullscreen ? {
              width: "100%",
              height: "100%",
            } : {
              width: "100%",
              height: "750px",
            }}
          />
        </div>
      </div>
    </div>
  </>
    </>
  );
};

export default Practise;
