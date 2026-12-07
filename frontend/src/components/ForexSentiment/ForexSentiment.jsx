import React, { useState, useEffect } from 'react';
import './ForexSentiment.css';

const ForexSentiment = () => {
  const [currencies, setCurrencies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch forex data (replace with your actual API)
    fetchForexData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchForexData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchForexData = async () => {
    try {
      // Replace with your actual API endpoint
      const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
      const data = await response.json();
      
      // Mock sentiment data (replace with actual sentiment API)
      const majorPairs = [
        { pair: 'EUR/USD', rate: data.rates.EUR, change: 0.23, sentiment: 'bullish' },
        { pair: 'GBP/USD', rate: data.rates.GBP, change: -0.15, sentiment: 'bearish' },
        { pair: 'USD/JPY', rate: data.rates.JPY, change: 0.45, sentiment: 'bullish' },
        { pair: 'USD/CHF', rate: data.rates.CHF, change: -0.08, sentiment: 'bearish' },
        { pair: 'AUD/USD', rate: data.rates.AUD, change: 0.31, sentiment: 'bullish' },
        { pair: 'USD/CAD', rate: data.rates.CAD, change: -0.22, sentiment: 'bearish' },
      ];

      const minorPairs = [
        { pair: 'EUR/GBP', rate: (data.rates.GBP / data.rates.EUR).toFixed(4), change: 0.12, sentiment: 'bullish' },
        { pair: 'EUR/JPY', rate: data.rates.JPY, change: 0.67, sentiment: 'bullish' },
        { pair: 'GBP/JPY', rate: data.rates.JPY, change: 0.89, sentiment: 'bullish' },
        { pair: 'AUD/JPY', rate: data.rates.JPY, change: 0.34, sentiment: 'bullish' },
        { pair: 'NZD/USD', rate: data.rates.NZD, change: -0.19, sentiment: 'bearish' },
        { pair: 'USD/SGD', rate: data.rates.SGD, change: 0.05, sentiment: 'neutral' },
      ];

      setCurrencies({ major: majorPairs, minor: minorPairs });
      setLoading(false);
    } catch (error) {
      console.error('Error fetching forex data:', error);
      setLoading(false);
    }
  };

    const CurrencyCard = ({ pair, rate, change, sentiment }) => {
    // Safely format the rate whether it comes in as a string or a number
    const formattedRate = rate ? Number(rate).toFixed(4) : '---';
    const formattedChange = Math.abs(change).toFixed(2);

    return (
      <div className={`currency-card sentiment-${sentiment}`}>
        <div className="currency-header">
          <span className="currency-pair">{pair}</span>
          <span className={`sentiment-badge ${sentiment}`}>
            {sentiment.toUpperCase()}
          </span>
        </div>
        {/* Use the safely formatted rate here */}
        <div className="currency-rate">{formattedRate}</div>
        <div className={`currency-change ${change >= 0 ? 'positive' : 'negative'}`}>
          <span className="change-icon">{change >= 0 ? '▲' : '▼'}</span>
          <span>{formattedChange}%</span>
        </div>
      </div>
    );
  };

  if (loading) {
    return <div className="loading-forex">Loading market data...</div>;
  }

  return (
    <div className="forex-sentiment-container">
      <div className="forex-category">
        <h3 className="category-title">Major Currency Pairs</h3>
        <div className="currency-grid">
          {currencies.major?.map((currency, index) => (
            <CurrencyCard key={index} {...currency} />
          ))}
        </div>
      </div>

      <div className="forex-category">
        <h3 className="category-title">Minor Currency Pairs</h3>
        <div className="currency-grid">
          {currencies.minor?.map((currency, index) => (
            <CurrencyCard key={index} {...currency} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ForexSentiment;