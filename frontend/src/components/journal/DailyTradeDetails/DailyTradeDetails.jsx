import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X, Plus, FileText, ExternalLink, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import TradeJournalForm from '../TradeJournalForm/TradeJournalForm'; // Adjust path as needed
import './DailyTradeDetail.css';

const DailyTradeDetail = ({ date, onClose, onTradeAdded }) => {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const fetchDailyTrades = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        // Format date to YYYY-MM-DD for the API
        const dateStr = date.toISOString().split('T')[0];
        const { data } = await axios.get(`http://localhost:5000/api/trades?date=${dateStr}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setTrades(data.data || []);
      } catch (error) {
        console.error('Failed to fetch daily trades', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDailyTrades();
  }, [date]);

  const handleTradeSaved = () => {
    setShowForm(false);
    onTradeAdded(); // Trigger parent to refresh calendar cache
    // Re-fetch trades for this day
    const dateStr = date.toISOString().split('T')[0];
    axios.get(`http://localhost:5000/api/trades?date=${dateStr}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    }).then(res => setTrades(res.data.data || []));
  };

  const dayPnL = trades.reduce((acc, t) => acc + (t.plDollar || 0), 0);

  return (
    <div className="dtd-overlay" onClick={onClose}>
      <div className="dtd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="dtd-header">
          <div>
            <h3>{date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</h3>
            <span className={`dtd-pnl ${dayPnL >= 0 ? 'positive' : 'negative'}`}>
              Day P&L: ${dayPnL.toFixed(2)} ({trades.length} trades)
            </span>
          </div>
          <div className="dtd-actions">
            {!showForm && (
              <button className="dtd-btn-primary" onClick={() => setShowForm(true)}>
                <Plus size={16} /> Add Trade
              </button>
            )}
            <button className="dtd-btn-icon" onClick={onClose}><X size={20} /></button>
          </div>
        </div>

        <div className="dtd-body">
          {showForm ? (
            <div className="dtd-form-wrapper">
              <button className="dtd-btn-text" onClick={() => setShowForm(false)}>← Back to Trades</button>
              {/* We pass a prop to pre-fill the date in the form, or the form can just use the current state */}
              <TradeJournalForm prefillDate={date.toISOString().split('T')[0]} onSaved={handleTradeSaved} />
            </div>
          ) : loading ? (
            <div className="dtd-loading">Loading trades...</div>
          ) : trades.length === 0 ? (
            <div className="dtd-empty">
              <FileText size={48} opacity={0.3} />
              <p>No trades logged for this day.</p>
            </div>
          ) : (
            <div className="dtd-trades-list">
              {trades.map((trade) => (
                <div key={trade._id} className="dtd-trade-card">
                  <div className="dtd-trade-header">
                    <div className="dtd-pair-direction">
                      <span className="dtd-pair">{trade.pair}</span>
                      <span className={`dtd-direction ${trade.direction.toLowerCase()}`}>
                        {trade.direction === 'Long' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                        {trade.direction}
                      </span>
                    </div>
                    <span className={`dtd-result ${trade.result.toLowerCase()}`}>{trade.result}</span>
                  </div>
                  
                  <div className="dtd-trade-details">
                    <div className="dtd-detail-row">
                      <span>Entry: {trade.entryPrice}</span>
                      <span>Exit: {trade.exitPrice}</span>
                      <span>RR: {trade.rr}</span>
                    </div>
                    <div className="dtd-detail-row">
                      <span className="dtd-pnl-text">P&L: <strong>${trade.plDollar}</strong></span>
                      <span>Pips: {trade.pips}</span>
                      <span>Emotion: {trade.emotion}</span>
                    </div>
                  </div>

                  {trade.chartNarrationDocs && (
                    <div className="dtd-doc-preview">
                      <a href={trade.chartNarrationDocs} target="_blank" rel="noopener noreferrer" className="dtd-doc-link">
                        <ExternalLink size={14} /> View Chart / Docs
                      </a>
                      {/* Optional: Embedded Google Docs Viewer */}
                      <iframe 
                        src={`https://docs.google.com/viewer?url=${encodeURIComponent(trade.chartNarrationDocs)}&embedded=true`}
                        className="dtd-iframe"
                        title="Chart Preview"
                      ></iframe>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DailyTradeDetail;