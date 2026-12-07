import React, { useState, useEffect } from 'react';
import './TradingNews.css';

const TradingNews = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      // Replace with your actual news API (e.g., NewsAPI, Finnhub, etc.)
      // For now, using mock data
      const mockNews = [
        {
          id: 1,
          title: 'Federal Reserve Signals Potential Rate Cut in Q2 2024',
          summary: 'The Fed Chair indicated possible monetary policy easing as inflation shows signs of cooling.',
          source: 'Reuters',
          time: '2 hours ago',
          category: 'Central Banks',
          image: 'https://via.placeholder.com/400x200'
        },
        {
          id: 2,
          title: 'EUR/USD Breaks Key Resistance at 1.1050',
          summary: 'Euro strengthens against dollar as ECB maintains hawkish stance on interest rates.',
          source: 'Bloomberg',
          time: '4 hours ago',
          category: 'Forex',
          image: 'https://via.placeholder.com/400x200'
        },
        {
          id: 3,
          title: 'Algorithmic Trading Volume Hits Record High',
          summary: 'Automated strategies now account for 70% of all forex transactions globally.',
          source: 'Financial Times',
          time: '6 hours ago',
          category: 'Technology',
          image: 'https://via.placeholder.com/400x200'
        },
        {
          id: 4,
          title: 'GBP Surges on Strong UK Economic Data',
          summary: 'British pound rallies as GDP growth exceeds expectations in latest quarter.',
          source: 'CNBC',
          time: '8 hours ago',
          category: 'Forex',
          image: 'https://via.placeholder.com/400x200'
        },
      ];

      setNews(mockNews);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching news:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading-news">Loading latest news...</div>;
  }

  return (
    <div className="trading-news-container">
      <div className="news-grid">
        {news.map((article) => (
          <article key={article.id} className="news-card">
            <div className="news-image">
              <img src={article.image} alt={article.title} />
              <span className="news-category">{article.category}</span>
            </div>
            <div className="news-content">
              <h3 className="news-title">{article.title}</h3>
              <p className="news-summary">{article.summary}</p>
              <div className="news-meta">
                <span className="news-source">{article.source}</span>
                <span className="news-time">{article.time}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default TradingNews;