import React, { useState, useEffect } from 'react';
import './TradeJournal.css';

const TradingJournal = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [dailySummary, setDailySummary] = useState({});
  const [selectedDate, setSelectedDate] = useState(null);
  const [dayTrades, setDayTrades] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  
  // Form & Checklist States
  const [entryModels, setEntryModels] = useState([]);
  const [newModelName, setNewModelName] = useState('');
  const [formData, setFormData] = useState({
    entryPrice: '', exitPrice: '', pnl: '', emotionState: 'Calm',
    strategy: '', entryModel: '', session: 'London', googleDocsUrl: '',
    images: { htf: '', mtf: '', ltf: '' }
  });

  const month = currentDate.toLocaleString('default', { month: 'long' });
  const year = currentDate.getFullYear();

  // Fetch Summary & Models on load
  useEffect(() => {
    fetchSummary();
    fetchEntryModels();
  }, [currentDate]);

  const fetchSummary = async () => {
    // Mock API call
    // const res = await fetch(`/api/trades/summary?month=${currentDate.getMonth()+1}&year=${year}`);
    // setDailySummary(await res.json());
    
    // Mock Data for demonstration:
    setDailySummary({
      1: { count: 2, pnl: 20000 },
      5: { count: 1, pnl: -500 },
      12: { count: 3, pnl: 1500 }
    });
  };

  const fetchEntryModels = async () => {
    // Mock API call
    setEntryModels([
      { _id: '1', name: 'Breakout & Retest' },
      { _id: '2', name: 'Supply/Demand Flip' },
      { _id: '3', name: 'Liquidity Sweep' }
    ]);
  };

  const handleDateClick = async (day) => {
    const clickedDate = new Date(year, currentDate.getMonth(), day);
    setSelectedDate(clickedDate);
    setShowModal(true);
    
    // Fetch trades for this day
    // const res = await fetch(`/api/trades/${clickedDate.toISOString()}`);
    // setDayTrades(await res.json());
    setDayTrades([]); // Clear for mock
  };

  const handleAddModel = async () => {
    if (!newModelName.trim()) return;
    // await fetch('/api/trades/entry-models', { method: 'POST', body: JSON.stringify({ name: newModelName }) });
    setEntryModels([...entryModels, { _id: Date.now().toString(), name: newModelName }]);
    setNewModelName('');
  };

  const handleDeleteModel = async (id) => {
    // await fetch(`/api/trades/entry-models/${id}`, { method: 'DELETE' });
    setEntryModels(entryModels.filter(m => m._id !== id));
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({ ...formData, [parent]: { ...formData[parent], [child]: value } });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // Generate Calendar Days
  const daysInMonth = new Date(year, currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, currentDate.getMonth(), 1).getDay();
  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="tj-container">
      <div className="tj-header">
        <h2 className="tj-title">Trade Journal</h2>
        <div className="tj-actions">
          <button className="tj-btn-secondary" onClick={() => setShowChecklist(!showChecklist)}>
            {showChecklist ? 'Close' : 'Manage'} Entry Models
          </button>
        </div>
      </div>

      {/* Strategy Checklist Section */}
      {showChecklist && (
        <div className="tj-checklist-section">
          <h3>Entry Model Checklist</h3>
          <div className="tj-checklist-add">
            <div className="animated-input-wrapper">
              <input 
                type="text" 
                value={newModelName} 
                onChange={(e) => setNewModelName(e.target.value)}
                placeholder="Add new entry model..." 
              />
            </div>
            <button onClick={handleAddModel} className="tj-btn-primary">Add</button>
          </div>
          <div className="tj-checklist-grid">
            {entryModels.map(model => (
              <div key={model._id} className="tj-checklist-item">
                <span>{model.name}</span>
                <button onClick={() => handleDeleteModel(model._id)} className="tj-delete-btn">×</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Calendar Navigation */}
      <div className="tj-calendar-nav">
        <button onClick={() => setCurrentDate(new Date(year, currentDate.getMonth() - 1))}>←</button>
        <span className="tj-month-year">{month} {year}</span>
        <button onClick={() => setCurrentDate(new Date(year, currentDate.getMonth() + 1))}>→</button>
      </div>

      {/* Calendar Grid */}
      <div className="tj-calendar-grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="tj-weekday">{day}</div>
        ))}
        {Array(firstDayOfMonth).fill(null).map((_, i) => <div key={`empty-${i}`} className="tj-day empty"></div>)}
        {calendarDays.map(day => {
          const summary = dailySummary[day];
          const isToday = day === new Date().getDate() && currentDate.getMonth() === new Date().getMonth();
          
          return (
            <div 
              key={day} 
              className={`tj-day ${isToday ? 'today' : ''} ${summary ? 'has-data' : ''}`}
              onClick={() => handleDateClick(day)}
            >
              <span className="tj-day-number">{day}</span>
              {summary && (
                <div className="tj-day-summary">
                  <span className={`tj-pnl ${summary.pnl >= 0 ? 'positive' : 'negative'}`}>
                    {summary.pnl >= 0 ? '+' : ''}{summary.pnl.toLocaleString()}
                  </span>
                  <span className="tj-count">{summary.count} trades</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Trade Detail Modal */}
      {showModal && (
        <div className="tj-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="tj-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tj-modal-header">
              <h3>Trades for {selectedDate?.toDateString()}</h3>
              <button className="tj-close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            
            <div className="tj-modal-body">
              {/* Existing Trades List would go here */}
              {dayTrades.length === 0 && <p className="tj-empty">No trades recorded for this day.</p>}
              
              {/* Add New Trade Form */}
              <div className="tj-form-section">
                <h4>Log New Trade</h4>
                <form className="tj-form">
                  <div className="tj-form-row">
                    <div className="animated-input-wrapper">
                      <input type="number" name="entryPrice" placeholder="Entry Price" onChange={handleFormChange} />
                    </div>
                    <div className="animated-input-wrapper">
                      <input type="number" name="exitPrice" placeholder="Exit Price" onChange={handleFormChange} />
                    </div>
                    <div className="animated-input-wrapper">
                      <input type="number" name="pnl" placeholder="P&L ($)" onChange={handleFormChange} />
                    </div>
                  </div>
                  
                  <div className="tj-form-row">
                    <div className="animated-input-wrapper">
                      <select name="emotionState" onChange={handleFormChange}>
                        <option value="Calm">Calm</option>
                        <option value="FOMO">FOMO</option>
                        <option value="Revenge">Revenge</option>
                        <option value="Confident">Confident</option>
                      </select>
                    </div>
                    <div className="animated-input-wrapper">
                      <select name="session" onChange={handleFormChange}>
                        <option value="Asia">Asia</option>
                        <option value="London">London</option>
                        <option value="New York">New York</option>
                      </select>
                    </div>
                    <div className="animated-input-wrapper">
                      <select name="entryModel" onChange={handleFormChange}>
                        <option value="">Select Entry Model</option>
                        {entryModels.map(m => <option key={m._id} value={m.name}>{m.name}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="animated-input-wrapper full-width">
                    <input type="text" name="strategy" placeholder="Strategy Notes" onChange={handleFormChange} />
                  </div>

                  <div className="animated-input-wrapper full-width">
                    <input type="url" name="googleDocsUrl" placeholder="Google Docs URL" onChange={handleFormChange} />
                  </div>

                  <div className="tj-images-row">
                    <div className="animated-input-wrapper">
                      <input type="url" name="images.htf" placeholder="HTF Image URL" onChange={handleFormChange} />
                    </div>
                    <div className="animated-input-wrapper">
                      <input type="url" name="images.mtf" placeholder="MTF Image URL" onChange={handleFormChange} />
                    </div>
                    <div className="animated-input-wrapper">
                      <input type="url" name="images.ltf" placeholder="LTF Image URL" onChange={handleFormChange} />
                    </div>
                  </div>

                  <button type="button" className="tj-btn-primary full-width">Save Trade</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TradingJournal;