import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Save, TrendingUp, Target, Brain, Clock, FileText, 
  ArrowUpRight, ArrowDownRight, Zap, RefreshCw 
} from 'lucide-react';
import './TradeJournalForm.css';

const TradeJournalForm = () => {
  const [strategies, setStrategies] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const emptyForm = {
    session: 'London', pair: '', strategy: '', direction: 'Long', date: new Date().toISOString().split('T')[0],
    confluence: 3, entryType: 'Market', lotSize: 0.01, entryPrice: 0, tp: 0, sl: 0, exitPrice: 0, rr: 0,
    closedFor: 'Manual', result: 'Loss', emotion: 'Calm', tc: '', plDollar: 0, pips: 0,
    eqBefore: 0, eqAfter: 0, chartNarrationDocs: '', entryTime: '', exitTime: ''
  };

  const [formData, setFormData] = useState(emptyForm);

  // Fetch Strategies for the dropdown
  useEffect(() => {
    const fetchStrategies = async () => {
      try {
        const token = localStorage.getItem('token');
        const { data } = await axios.get('http://localhost:5000/api/strategies', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStrategies(data.data || []);
      } catch (error) {
        console.error('Failed to fetch strategies', error);
      }
    };
    fetchStrategies();
  }, []);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    let parsedValue = type === 'number' ? parseFloat(value) || 0 : value;
    
    // Auto-uppercase pair
    if (name === 'pair') parsedValue = value.toUpperCase();

    setFormData(prev => {
      const updated = { ...prev, [name]: parsedValue };

      // Smart Auto-Calculations
      if (['entryPrice', 'tp', 'sl'].includes(name)) {
        const entry = name === 'entryPrice' ? parsedValue : prev.entryPrice;
        const tp = name === 'tp' ? parsedValue : prev.tp;
        const sl = name === 'sl' ? parsedValue : prev.sl;
        
        if (entry && tp && sl && tp !== sl) {
          const risk = Math.abs(entry - sl);
          const reward = Math.abs(tp - entry);
          updated.rr = risk > 0 ? parseFloat((reward / risk).toFixed(2)) : 0;
        }
      }

      if (['eqBefore', 'plDollar'].includes(name)) {
        const eqB = name === 'eqBefore' ? parsedValue : prev.eqBefore;
        const pl = name === 'plDollar' ? parsedValue : prev.plDollar;
        if (eqB) updated.eqAfter = parseFloat((eqB + pl).toFixed(2));
      }

      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/trades', formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      });

      // Clear calendar cache so the new trade shows up immediately
      localStorage.removeItem('trades_cache_time'); 
      
      setMessage({ type: 'success', text: 'Trade logged successfully!' });
      setFormData(emptyForm); // Reset form
      
      // Clear success message after 3 seconds
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      const errMsg = error.response?.data?.errors?.join(', ') || error.response?.data?.message || 'Failed to save trade';
      setMessage({ type: 'error', text: errMsg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="tjf-container">
      <div className="tjf-header">
        <div>
          <h2>Log New Trade</h2>
          <p className="tjf-subtitle">Record your execution details, psychology, and outcomes.</p>
        </div>
      </div>

      {message.text && (
        <div className={`tjf-alert ${message.type}`}>
          {message.type === 'success' ? <Zap size={18} /> : <RefreshCw size={18} />}
          <span>{message.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="tjf-form">
        
        {/* SECTION 1: TRADE CONTEXT */}
        <div className="tjf-section-card">
          <div className="tjf-section-header">
            <TrendingUp size={20} className="tjf-section-icon" />
            <h3>Trade Context</h3>
          </div>
          <div className="tjf-grid cols-3">
            <div className="animated-input-wrapper">
              <input type="text" name="pair" value={formData.pair} onChange={handleChange} required placeholder="e.g. EURUSD" />
              <label>Pair *</label>
            </div>
            <div className="tjf-select-wrapper">
              <label>Session</label>
              <select name="session" value={formData.session} onChange={handleChange}>
                <option>Asia</option><option>London</option><option>New York</option><option>Overlap</option><option>Other</option>
              </select>
            </div>
            <div className="animated-input-wrapper">
              <input type="date" name="date" value={formData.date} onChange={handleChange} required />
              <label>Date *</label>
            </div>
            <div className="tjf-select-wrapper">
              <label>Direction *</label>
              <select name="direction" value={formData.direction} onChange={handleChange} required>
                <option value="Long">Long (Buy)</option>
                <option value="Short">Short (Sell)</option>
              </select>
            </div>
            <div className="tjf-select-wrapper">
              <label>Strategy / Entry Model</label>
              <select name="strategy" value={formData.strategy} onChange={handleChange}>
                <option value="">Select Strategy...</option>
                {strategies.map(s => <option key={s._id} value={s.name}>{s.name}</option>)}
              </select>
            </div>
            <div className="animated-input-wrapper">
              <input type="number" name="confluence" value={formData.confluence} onChange={handleChange} min="1" max="5" required />
              <label>Confluence (1-5) *</label>
            </div>
          </div>
        </div>

        {/* SECTION 2: EXECUTION DETAILS */}
        <div className="tjf-section-card">
          <div className="tjf-section-header">
            <Target size={20} className="tjf-section-icon" />
            <h3>Execution Details</h3>
          </div>
          <div className="tjf-grid cols-4">
            <div className="tjf-select-wrapper">
              <label>Entry Type</label>
              <select name="entryType" value={formData.entryType} onChange={handleChange}>
                <option>Market</option><option>Limit</option><option>Stop</option>
              </select>
            </div>
            <div className="animated-input-wrapper">
              <input type="number" step="0.01" name="lotSize" value={formData.lotSize} onChange={handleChange} required />
              <label>Lot Size *</label>
            </div>
            <div className="animated-input-wrapper">
              <input type="number" step="0.00001" name="entryPrice" value={formData.entryPrice || ''} onChange={handleChange} required />
              <label>Entry Price *</label>
            </div>
            <div className="animated-input-wrapper">
              <input type="number" step="0.00001" name="tp" value={formData.tp || ''} onChange={handleChange} />
              <label>Take Profit (TP)</label>
            </div>
            <div className="animated-input-wrapper">
              <input type="number" step="0.00001" name="sl" value={formData.sl || ''} onChange={handleChange} />
              <label>Stop Loss (SL)</label>
            </div>
            <div className="animated-input-wrapper">
              <input type="number" step="0.00001" name="exitPrice" value={formData.exitPrice || ''} onChange={handleChange} />
              <label>Exit Price</label>
            </div>
            <div className="animated-input-wrapper">
              <input type="number" step="0.01" name="rr" value={formData.rr || ''} onChange={handleChange} />
              <label>Risk:Reward (Auto)</label>
            </div>
          </div>
        </div>

        {/* SECTION 3: OUTCOME & PSYCHOLOGY */}
        <div className="tjf-section-card">
          <div className="tjf-section-header">
            <Brain size={20} className="tjf-section-icon" />
            <h3>Outcome & Psychology</h3>
          </div>
          <div className="tjf-grid cols-3">
            <div className="tjf-select-wrapper">
              <label>Result *</label>
              <select name="result" value={formData.result} onChange={handleChange} required>
                <option value="Win">Win</option>
                <option value="Loss">Loss</option>
                <option value="Breakeven">Breakeven</option>
              </select>
            </div>
            <div className="tjf-select-wrapper">
              <label>Closed For</label>
              <select name="closedFor" value={formData.closedFor} onChange={handleChange}>
                <option>TP</option><option>SL</option><option>Manual</option><option>Breakeven</option><option>Other</option>
              </select>
            </div>
            <div className="tjf-select-wrapper">
              <label>Emotion State</label>
              <select name="emotion" value={formData.emotion} onChange={handleChange}>
                <option>Calm</option><option>Confident</option><option>FOMO</option><option>Revenge</option><option>Anxious</option><option>Greedy</option><option>Other</option>
              </select>
            </div>
            <div className="animated-input-wrapper">
              <input type="number" step="0.01" name="plDollar" value={formData.plDollar || ''} onChange={handleChange} required />
              <label>P/L ($) *</label>
            </div>
            <div className="animated-input-wrapper">
              <input type="number" step="0.1" name="pips" value={formData.pips || ''} onChange={handleChange} required />
              <label>Pips *</label>
            </div>
            <div className="animated-input-wrapper">
              <input type="number" step="0.01" name="eqBefore" value={formData.eqBefore || ''} onChange={handleChange} />
              <label>Equity Before</label>
            </div>
            <div className="animated-input-wrapper">
              <input type="number" step="0.01" name="eqAfter" value={formData.eqAfter || ''} onChange={handleChange} />
              <label>Equity After (Auto)</label>
            </div>
          </div>
        </div>

        {/* SECTION 4: TIMING & NOTES */}
        <div className="tjf-section-card">
          <div className="tjf-section-header">
            <Clock size={20} className="tjf-section-icon" />
            <h3>Timing & Notes</h3>
          </div>
          <div className="tjf-grid cols-2">
            <div className="animated-input-wrapper">
              <input type="datetime-local" name="entryTime" value={formData.entryTime} onChange={handleChange} />
              <label>Entry Time</label>
            </div>
            <div className="animated-input-wrapper">
              <input type="datetime-local" name="exitTime" value={formData.exitTime} onChange={handleChange} />
              <label>Exit Time (Duration Auto-calculated)</label>
            </div>
            <div className="animated-input-wrapper full-width">
              <input type="url" name="chartNarrationDocs" value={formData.chartNarrationDocs} onChange={handleChange} placeholder="https://..." />
              <label>Chart / Docs URL</label>
            </div>
            <div className="animated-input-wrapper full-width">
              <textarea name="tc" value={formData.tc} onChange={handleChange} rows="3" placeholder="What went well? What went wrong? Setup notes..."></textarea>
              <label>Trade Comments (TC)</label>
            </div>
          </div>
        </div>

        <div className="tjf-submit-area">
          <button type="submit" className="tjf-btn-save" disabled={saving}>
            {saving ? <><RefreshCw size={18} className="spin" /> Saving...</> : <><Save size={18} /> Save Trade to Journal</>}
          </button>
        </div>

      </form>
    </div>
  );
};

export default TradeJournalForm;