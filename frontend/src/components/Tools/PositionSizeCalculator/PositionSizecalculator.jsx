import React, { useState, useEffect } from "react";
import "./PositionSizecalculator.css";

const PositionSizeCalculator = () => {
  // --- 1. STATE MANAGEMENT ---
  const [accountBalance, setAccountBalance] = useState();
  const [riskPercentage, setRiskPercentage] = useState();
  const [symbol, setSymbol] = useState("EURUSD");
  const [entryPrice, setEntryPrice] = useState();
  const [stopLossPrice, setStopLossPrice] = useState();

  // Calculated Results State
  const [results, setResults] = useState({
    riskAmount: 0,
    slDistance: 0,
    units: 0,
    lots: 0,
  });

  // --- 2. CONTRACT SIZES & CONFIGURATION ---
  // Standard CFD/Forex contract sizes (Base currency units per 1 Standard Lot)
  const contractSizes = {
    EURUSD: 100000,
    GBPUSD: 100000,
    AUDUSD: 100000,
    NZDUSD: 100000,
    XAUUSD: 100, // 1 Lot of Gold = 100 Troy Ounces
    BTCUSD: 1, // 1 Lot of Bitcoin = 1 BTC (Standard for most crypto CFDs)
  };

  // --- 3. REACTIVE CALCULATION ---
  useEffect(() => {
    // 1. Calculate Risk Amount
    const riskAmt = accountBalance * (riskPercentage / 100);

    // 2. Calculate Stop Loss Distance (Absolute value)
    const slDist = Math.abs(entryPrice - stopLossPrice);

    // 3. Calculate Position Size in Units
    // Formula: Risk Amount / Stop Loss Distance (Assuming USD is the quote currency)
    let positionUnits = 0;
    if (slDist > 0) {
      positionUnits = riskAmt / slDist;
    }

    // 4. Calculate Lot Size
    const contractSize = contractSizes[symbol] || 100000;
    const lotSize = positionUnits / contractSize;

    setResults({
      riskAmount: riskAmt,
      slDistance: slDist,
      units: positionUnits,
      lots: lotSize,
    });
  }, [accountBalance, riskPercentage, symbol, entryPrice, stopLossPrice]);

  // --- 4. FORMATTING HELPERS ---
  const formatCurrency = (num) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(num);

  const formatNumber = (num, decimals = 2) =>
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: decimals,
    }).format(num);

  const getDecimalPlaces = (sym) => {
    if (sym.includes("JPY")) return 3;
    if (sym === "XAUUSD") return 2;
    if (sym === "BTCUSD") return 2;
    return 5; // Standard Forex
  };

  // --- 5. UI RENDER ---
  return (
    <div className="psc-container">
      <h2 className="psc-title">Position Size Calculator</h2>

      {/* INPUT FORM */}
      <div className="psc-form-grid">
        <div className="psc-input-group">
          <label className="psc-label">Account Balance ($)</label>
          <input
            type="number"
            className="psc-input"
            value={accountBalance}
            onChange={(e) =>
              setAccountBalance(
                e.target.value === "" ? "" : parseFloat(e.target.value),
              )
            }
          />
        </div>

        <div className="psc-input-group">
          <label className="psc-label">Risk Percentage (%)</label>
          <input
            type="number"
            step="0.1"
            className="psc-input"
            value={riskPercentage}
            onChange={(e) =>
              setRiskPercentage(
                e.target.value === "" ? "" : parseFloat(e.target.value),
              )
            }
          />
        </div>

        <div className="psc-input-group psc-full-width">
          <label className="psc-label">Asset / Symbol</label>
          <select
            className="psc-input psc-select"
            value={symbol}
            onChange={(e) => {
              setSymbol(e.target.value);
              // Reset prices to sensible defaults when changing symbol
              if (e.target.value === "XAUUSD") {
                setEntryPrice(2000);
                setStopLossPrice(1990);
              } else if (e.target.value === "BTCUSD") {
                setEntryPrice(60000);
                setStopLossPrice(59000);
              } else {
                setEntryPrice(1.1);
                setStopLossPrice(1.095);
              }
            }}
          >
            <option value="EURUSD">EUR/USD (Forex)</option>
            <option value="GBPUSD">GBP/USD (Forex)</option>
            <option value="AUDUSD">AUD/USD (Forex)</option>
            <option value="NZDUSD">NZD/USD (Forex)</option>
            <option value="XAUUSD">XAU/USD (Gold)</option>
            <option value="BTCUSD">BTC/USD (Bitcoin)</option>
          </select>
        </div>

        <div className="psc-input-group">
          <label className="psc-label">Entry Price</label>
          <input
            type="number"
            step="any"
            className="psc-input"
            value={entryPrice}
            onChange={(e) =>
              setEntryPrice(
                e.target.value === "" ? "" : parseFloat(e.target.value),
              )
            }
          />
        </div>

        <div className="psc-input-group">
          <label className="psc-label">Stop Loss Price</label>
          <input
            type="number"
            step="any"
            className="psc-input"
            value={stopLossPrice}
            onChange={(e) =>
              setStopLossPrice(
                e.target.value === "" ? "" : parseFloat(e.target.value),
              )
            }
          />
        </div>
      </div>

      {/* RESULTS DASHBOARD */}
      <div className="psc-results-section">
        <h3 className="psc-results-title">Trade Summary</h3>
        <div className="psc-results-grid">
          <div className="psc-result-card">
            <span className="psc-result-label">Risk Amount</span>
            <span className="psc-result-value highlight-red">
              {!results.riskAmount ? "Risk Amount" : formatCurrency(results.riskAmount)}
            </span>
            <span className="psc-result-sub">
              ({riskPercentage}% of balance)
            </span>
          </div>

          <div className="psc-result-card">
            <span className="psc-result-label">Stop Loss Distance</span>
            <span className="psc-result-value">
              { !results.slDistance ? "Stop Loss Distance" : formatNumber(results.slDistance, getDecimalPlaces(symbol))}
            </span>
            <span className="psc-result-sub">Price difference</span>
          </div>

          <div className="psc-result-card">
            <span className="psc-result-label">Position Size (Units)</span>
            <span className="psc-result-value highlight-blue">
              { !results.units ? "Position Size" : formatNumber(results.units, 2)}
            </span>
            <span className="psc-result-sub">Base currency units</span>
          </div>

          <div className="psc-result-card main-result">
            <span className="psc-result-label">Standard Lot Size</span>
            <span className="psc-result-value highlight-green">
              { !results.lots ? "Standard Lot Size" : formatNumber(results.lots, 2)} Lots
            </span>
            <span className="psc-result-sub">
              {symbol === "XAUUSD"
                ? "1 Lot = 100 oz"
                : symbol === "BTCUSD"
                  ? "1 Lot = 1 BTC"
                  : "1 Lot = 100,000 units"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PositionSizeCalculator;
