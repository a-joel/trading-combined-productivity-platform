import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PERIODS } from '../../utils/dateRange';
import './RangeToolbar.css';

const RangeToolbar = ({ period, setPeriod, label, next, prev, today, custom, applyCustom, right }) => {
  const [from, setFrom] = useState(custom.from);
  const [to, setTo] = useState(custom.to);
  useEffect(() => { setFrom(custom.from); setTo(custom.to); }, [custom]);
  const valid = from && to && from <= to;

  return (
    <div className="range-toolbar">
      <div className="range-toolbar-top">
        <div className="period-selector" role="tablist" aria-label="Date range">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              role="tab"
              aria-selected={period === p.key}
              className={`period-btn ${period === p.key ? 'active' : ''}`}
              onClick={() => setPeriod(p.key)}
            >
              {p.label}
            </button>
          ))}
        </div>
        {right && <div className="range-toolbar-right">{right}</div>}
      </div>

      <div className="range-toolbar-nav">
        {period !== 'custom' ? (
          <>
            <button className="nav-btn" onClick={prev} aria-label="Previous range"><ChevronLeft size={18} /></button>
            <button className="nav-btn today-btn" onClick={today}>Today</button>
            <button className="nav-btn" onClick={next} aria-label="Next range"><ChevronRight size={18} /></button>
            <span className="range-label">{label}</span>
          </>
        ) : (
          <div className="custom-range">
            <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
            <span className="range-sep">→</span>
            <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
            <button className="apply-btn" disabled={!valid} onClick={() => applyCustom(from, to)}>Apply</button>
            <span className="range-label">{label}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default RangeToolbar;