import { useEffect, useRef, useState } from "react";
import { createChart, CandlestickSeries, CrosshairMode } from "lightweight-charts";
import "./Trading.css";

const API_KEY = "8a4313fcfc8f4633a2fa3cea383a4a3b";
const BASE_URL = "https://api.twelvedata.com/time_series";

export default function LiveChart() {
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);

  const [activeTf, setActiveTf] = useState("15min");
  const [activeTool, setActiveTool] = useState("cursor");
  const [currentPrice, setCurrentPrice] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      autoSize: true,
      layout: {
        background: { color: "#ffffff" },
        textColor: "#121315",
      },
      grid: {
        vertLines: { color: "#e8eaef" },
        horzLines: { color: "#e7e9ee" },
      },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: "#d1d4dc" },
      timeScale: { borderColor: "#d1d4dc", timeVisible: true },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#26a69a",
      downColor: "#ef5350",
      borderUpColor: "#26a69a",
      borderDownColor: "#ef5350",
      wickUpColor: "#26a69a",
      wickDownColor: "#ef5350",
      priceFormat: {
        type: "price",
        precision: 5,
        minMove: 0.00001,
      },
    });

    chartRef.current = chart;
    seriesRef.current = candleSeries;

    loadChartData("15min");

    const priceInterval = setInterval(() => {
      updateLivePrice();
    }, 60000);

    return () => {
      clearInterval(priceInterval);
      chart.remove();
    };
  }, []);

  const loadChartData = async (timeframe) => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `${BASE_URL}?symbol=EUR/USD&interval=${timeframe}&apikey=${API_KEY}&outputsize=500`
      );

      if (!res.ok) {
        if (res.status === 429) {
          throw new Error("API rate limit hit. Please wait a minute.");
        }
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }

      const json = await res.json();
      
      if (json.status === "error") {
        throw new Error(json.message);
      }

      if (!json.values || json.values.length === 0) {
        throw new Error("No data received from API");
      }

      const chartData = json.values
        .map((candle) => ({
          time: Math.floor(new Date(candle.datetime).getTime() / 1000),
          open: parseFloat(candle.open),
          high: parseFloat(candle.high),
          low: parseFloat(candle.low),
          close: parseFloat(candle.close),
        }))
        .reverse();

      seriesRef.current.setData(chartData);
      chartRef.current.timeScale().fitContent();

      const lastCandle = chartData[chartData.length - 1];
      setCurrentPrice(parseFloat(lastCandle.close));

    } catch (err) {
      console.error("API Error:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const updateLivePrice = async () => {
    try {
      const res = await fetch(
        `https://api.twelvedata.com/price?symbol=EUR/USD&apikey=${API_KEY}`
      );
      const json = await res.json();
      
      if (json.price) {
        setCurrentPrice(parseFloat(json.price));
      }
    } catch (err) {
      console.error("Price update failed:", err);
    }
  };

  const handleTimeframeChange = (tf) => {
    setActiveTf(tf);
    loadChartData(tf);
  };

  const timeframeMap = {
    "1m": "1min",
    "5m": "5min",
    "15m": "15min",
    "1H": "1h",
    "4H": "4h",
    "1D": "1day",
  };

  const timeframes = ["1m", "5m", "15m", "1H", "4H", "1D"];
  const tools = [
    { id: "cursor", icon: "↖" },
    { id: "crosshair", icon: "✛" },
    { id: "trendline", icon: "📈" },
    { id: "horizontal", icon: "➖" },
    { id: "fib", icon: "🔢" },
    { id: "trash", icon: "🗑" },
  ];

  return (
    <div className="tv-app">
      {/* TOP BAR */}
      <div className="tv-topbar">
        <span className="tv-symbol">EUR/USD</span>
        <span className={`tv-price ${currentPrice > 1.085 ? "up" : "down"}`}>
          {currentPrice ? currentPrice.toFixed(5) : "Loading..."}
        </span>
        
        <div className="tv-timeframes">
          {timeframes.map((tf) => (
            <button
              key={tf}
              className={`tv-tf-btn ${activeTf === timeframeMap[tf] ? "active" : ""}`}
              onClick={() => handleTimeframeChange(timeframeMap[tf])}
              disabled={isLoading}
            >
              {tf}
            </button>
          ))}
        </div>

        <div style={{ marginLeft: "auto", display: "flex", gap: "15px", alignItems: "center" }}>
          {isLoading && <span style={{ color: "#787b86" }}>Loading...</span>}
          {error && <span style={{ color: "#ef5350", fontSize: "12px" }}>⚠️ {error}</span>}
          <button className="tv-tf-btn">Indicators</button>
          <button className="tv-tf-btn" style={{color: '#2962FF'}}>Replay</button>
        </div>
      </div>

      {/* MAIN CONTENT - Just toolbar and chart */}
      <div className="tv-main">
        <div className="tv-left-toolbar">
          {tools.map((tool) => (
            <button
              key={tool.id}
              className={`tv-tool-btn ${activeTool === tool.id ? "active" : ""}`}
              onClick={() => setActiveTool(tool.id)}
              title={tool.id}
            >
              {tool.icon}
            </button>
          ))}
        </div>

        <div className="tv-chart-area">
          <div ref={chartContainerRef} style={{ width: "100%", height: "100%" }} />
        </div>
      </div>
    </div>
  );
}