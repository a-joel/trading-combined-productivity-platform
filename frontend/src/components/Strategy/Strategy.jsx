import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Plus, X, Edit2, Trash2, TrendingUp, Activity, 
  BarChart3, CheckSquare, Image as ImageIcon, FileText 
} from 'lucide-react';
import './Strategy.css';
import Mistakes from '../Mistakes/Mistakes';

const getDriveImageUrl = (url) => {
  if (!url) return '';
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)\//);
  if (match) return `https://lh3.googleusercontent.com/d/${match[1]}`;
  return url;
};

const Strategy = () => {
  const [strategies, setStrategies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedStrategy, setSelectedStrategy] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [newChecklistItem, setNewChecklistItem] = useState('');

  const emptyForm = {
    name: '', description: '', 
    htf: 'Check for trend and POI', 
    mtf: 'Check for POI unmitigated', 
    ltf: 'Wait for BoS or MSS', 
    checklist: [], imageUrl: ''
  };
  
  const [formData, setFormData] = useState(emptyForm);
  const API_URL = 'http://localhost:5000/api/strategies';

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } };
  };

  const fetchStrategies = async (forceRefresh = false) => {
    setLoading(true);
    const cachedData = localStorage.getItem('user_strategies');
    const cacheTime = localStorage.getItem('strategies_cache_time');
    const now = Date.now();

    if (!forceRefresh && cachedData && cacheTime && (now - parseInt(cacheTime) < 300000)) {
      setStrategies(JSON.parse(cachedData));
      setLoading(false);
      return;
    }

    try {
      const { data } = await axios.get(API_URL, { ...getAuthHeaders(), timeout: 5000 });
      const fetchedStrategies = data.data || [];
      setStrategies(fetchedStrategies);
      localStorage.setItem('user_strategies', JSON.stringify(fetchedStrategies));
      localStorage.setItem('strategies_cache_time', now.toString());
    } catch (error) {
      console.error('Failed to fetch:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStrategies(); }, []);

  const handleOpenModal = (strategy = null) => {
    if (strategy) {
      setSelectedStrategy(strategy);
      setFormData({ ...strategy, checklist: strategy.checklist || [] });
      setIsEditing(false);
    } else {
      setSelectedStrategy(null);
      setFormData(emptyForm);
      setIsEditing(true);
    }
    setNewChecklistItem('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedStrategy(null);
    setIsEditing(false);
  };

  const handleFormChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleAddChecklistItem = (e) => {
    if (e.key === 'Enter' && newChecklistItem.trim()) {
      e.preventDefault();
      if (formData.checklist.length >= 15) return alert('Max 15 items');
      setFormData({ ...formData, checklist: [...formData.checklist, newChecklistItem.trim()] });
      setNewChecklistItem('');
    }
  };

  const handleRemoveChecklistItem = (index) => {
    setFormData({ ...formData, checklist: formData.checklist.filter((_, i) => i !== index) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEditing && selectedStrategy) {
        await axios.put(`${API_URL}/${selectedStrategy._id}`, formData, getAuthHeaders());
      } else {
        await axios.post(`${API_URL}/new`, formData, getAuthHeaders());
      }
      await fetchStrategies(true);
      handleCloseModal();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedStrategy || !window.confirm('Delete this model?')) return;
    try {
      await axios.delete(`${API_URL}/${selectedStrategy._id}`, getAuthHeaders());
      await fetchStrategies(true);
      handleCloseModal();
    } catch (error) {
      alert('Failed to delete');
    }
  };

  if (loading) {
    return (
      <div className="sm-loading-container">
        <div className="candle-loader">
          <div className="candle bullish"><div className="candle-body"></div></div>
          <div className="candle bearish"><div className="candle-body"></div></div>
          <div className="candle bullish"><div className="candle-body"></div></div>
          <div className="candle bearish"><div className="candle-body"></div></div>
          <div className="candle bullish"><div className="candle-body"></div></div>
        </div>
        <p className="sm-loading-text">Fetching market strategies...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="sm-container">
      <div className="sm-header">
        <div>
          <h2>Entry Models</h2>
          <p className="sm-subtitle">Define your top-down analysis rules and checklists.</p>
        </div>
        <button className="sm-btn-primary" onClick={() => handleOpenModal()}>
          <Plus size={18} style={{ marginRight: 8 }} /> New Model
        </button>
      </div>

      <div className="sm-grid">
        {strategies.map((s) => (
          <div key={s._id} className="sm-card" onClick={() => handleOpenModal(s)}>
            <div className="sm-card-glow"></div>
            <div className="sm-card-top">
              <h3>{s.name}</h3>
              {s.imageUrl ? (
                <img src={getDriveImageUrl(s.imageUrl)} alt="Preview" className="sm-card-img" />
              ) : (
                <div className="sm-card-placeholder"><BarChart3 size={48} opacity={0.2} /></div>
              )}
            </div>
            <div className="sm-card-body">
              <p className="sm-card-desc">{s.description || 'No description provided.'}</p>
              <div className="sm-card-tags">
                {(s.checklist || []).slice(0, 3).map((item, i) => (
                  <span key={i} className="sm-tag"><CheckSquare size={12} style={{ marginRight: 4 }} />{item}</span>
                ))}
                {(s.checklist || []).length > 3 && (
                  <span className="sm-tag sm-tag-more">+{(s.checklist || []).length - 3}</span>
                )}
              </div>
            </div>
          </div>
        ))}

        {strategies.length === 0 && (
          <div className="sm-empty">
            <FileText size={48} opacity={0.3} />
            <p>No entry models yet. Create your first one to get started!</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="sm-modal-overlay" onClick={handleCloseModal}>
          <div className="sm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sm-modal-header">
              <h3>{isEditing ? (selectedStrategy ? 'Edit Model' : 'New Model') : selectedStrategy?.name}</h3>
              <div className="sm-modal-actions-top">
                {!isEditing && selectedStrategy && (
                  <button className="sm-btn-icon" onClick={() => setIsEditing(true)} title="Edit">
                    <Edit2 size={18} />
                  </button>
                )}
                <button className="sm-btn-icon" onClick={handleCloseModal} title="Close">
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="sm-modal-body">
              {isEditing ? (
                <form onSubmit={handleSubmit} className="sm-form">
                  <div className="sm-form-row">
                    <div className="animated-input-wrapper">
                      <input name="name" value={formData.name} onChange={handleFormChange} required placeholder="Model Name (e.g., Sweep & Reversal)" />
                      <label>Model Name *</label>
                    </div>
                    <div className="animated-input-wrapper">
                      <input name="imageUrl" value={formData.imageUrl} onChange={handleFormChange} placeholder="Google Drive URL" />
                      <label>Chart Image URL</label>
                    </div>
                  </div>

                  <div className="animated-input-wrapper full">
                    <textarea name="description" value={formData.description} onChange={handleFormChange} rows="2" placeholder="Brief overview of the setup..." />
                    <label>Description</label>
                  </div>

                  <div className="sm-timeframes">
                    <div className="animated-input-wrapper">
                      <input name="htf" value={formData.htf} onChange={handleFormChange} />
                      <label><TrendingUp size={14} style={{ marginRight: 4 }}/> HTF (Trend & POI)</label>
                    </div>
                    <div className="animated-input-wrapper">
                      <input name="mtf" value={formData.mtf} onChange={handleFormChange} />
                      <label><Activity size={14} style={{ marginRight: 4 }}/> MTF (Unmitigated POI)</label>
                    </div>
                    <div className="animated-input-wrapper">
                      <input name="ltf" value={formData.ltf} onChange={handleFormChange} />
                      <label><BarChart3 size={14} style={{ marginRight: 4 }}/> LTF (BoS / MSS)</label>
                    </div>
                  </div>

                  <div className="animated-input-wrapper full">
                    <input 
                      value={newChecklistItem} 
                      onChange={(e) => setNewChecklistItem(e.target.value)} 
                      onKeyDown={handleAddChecklistItem} 
                   
                    />
                    <label>Checklist (Max 15)</label>
                  </div>
                  
                  <div className="sm-checklist-tags">
                    {formData.checklist.map((item, i) => (
                      <span key={i} className="sm-tag editable" onClick={() => handleRemoveChecklistItem(i)}>
                        {item} <X size={12} />
                      </span>
                    ))}
                  </div>

                  <div className="sm-form-footer">
                    {selectedStrategy && (
                      <button type="button" className="sm-btn-danger" onClick={handleDelete}>
                        <Trash2 size={16} style={{ marginRight: 6 }} /> Delete
                      </button>
                    )}
                    <div className="sm-form-footer-right">
                      <button type="button" className="sm-btn-secondary" onClick={handleCloseModal}>Cancel</button>
                      <button type="submit" className="sm-btn-primary" disabled={saving}>
                        {saving ? 'Saving...' : 'Save Model'}
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="sm-view">
                  {selectedStrategy.imageUrl && (
                    <div className="sm-view-image-wrap">
                      <img src={getDriveImageUrl(selectedStrategy.imageUrl)} alt="Strategy Chart" className="sm-view-image" />
                    </div>
                  )}
                  {selectedStrategy.description && <p className="sm-view-desc">{selectedStrategy.description}</p>}

                  <div className="sm-view-timeframes">
                    <div className="sm-tf-card htf">
                      <span className="sm-tf-label"><TrendingUp size={14} /> HTF</span>
                      <p>{selectedStrategy.htf}</p>
                    </div>
                    <div className="sm-tf-card mtf">
                      <span className="sm-tf-label"><Activity size={14} /> MTF</span>
                      <p>{selectedStrategy.mtf}</p>
                    </div>
                    <div className="sm-tf-card ltf">
                      <span className="sm-tf-label"><BarChart3 size={14} /> LTF</span>
                      <p>{selectedStrategy.ltf}</p>
                    </div>
                  </div>

                  {(selectedStrategy.checklist || []).length > 0 && (
                    <div className="sm-view-checklist">
                      <h4><CheckSquare size={16} style={{ marginRight: 8 }}/> Entry Checklist</h4>
                      <div className="sm-checklist-tags view-mode">
                        {(selectedStrategy.checklist || []).map((item, i) => (
                          <span key={i} className="sm-tag">{item}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>

    <Mistakes />
    </div>
  );
};

export default Strategy;