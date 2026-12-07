import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom'; // adjust/remove if you don't use react-router
import { BarChart3 } from 'lucide-react';
import usePeriod from '../../hooks/usePeriod';
import useTrades from '../../hooks/useTrades';
import { buildDailyMap, fmtUSD } from '../../utils/tradeStats';
import { dateKey, WEEKDAYS, MONTHS, monthsInRange } from '../../utils/dateRange';
import RangeToolbar from '../RangeToolbar/RangeToolbar';
import TradeStats from '../journal/TradeStats/TradeStats';
import DailyTradeDetail from '../journal/DailyTradeDetails/DailyTradeDetails';
import './CalenderStyles.css';

const heatClass = (pnl) => (pnl > 0 ? 'heat-pos' : pnl < 0 ? 'heat-neg' : 'heat-be');

const DayCell = ({ date, summary, isToday, isSelected, onClick, large }) => (
  <button
    type="button"
    className={`calendar-day ${large ? 'large' : ''} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''} ${summary ? heatClass(summary.pnl) : ''}`}
    onClick={() => onClick(date)}
  >
    <span className="day-number">{date.getDate()}</span>
    {summary ? (
      <span className="day-summary">
        <span className={`summary-pnl ${summary.pnl >= 0 ? 'positive' : 'negative'}`}>
          {fmtUSD(summary.pnl, true, 0)}
        </span>
        <span className="summary-count">{summary.count} trade{summary.count > 1 ? 's' : ''}</span>
        {large && <span className="summary-wl">{summary.wins}W · {summary.losses}L · {summary.breakeven}BE</span>}
      </span>
    ) : (
      large && <span className="summary-count">No trades</span>
    )}
  </button>
);

// Compact heat-map month used in Quarter / Half-Year / Year views
const MiniMonth = ({ year, month, dailyMap, maxAbs, onDayClick }) => {
  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const todayKey = dateKey(new Date());
  const cells = [];

  for (let i = 0; i < first; i++) cells.push(<span key={`b${i}`} className="mini-cell blank" />);
  for (let d = 1; d <= days; d++) {
    const key = dateKey(new Date(year, month, d));
    const s = dailyMap[key];
    const lvl = s && s.pnl !== 0 && maxAbs > 0
      ? ` lvl-${Math.min(3, Math.max(1, Math.ceil((Math.abs(s.pnl) / maxAbs) * 3)))}`
      : '';
    cells.push(
      <button
        type="button" key={d}
        className={`mini-cell ${s ? heatClass(s.pnl) + lvl : ''} ${key === todayKey ? 'today' : ''}`}
        title={s ? `${key}: ${fmtUSD(s.pnl, true)} · ${s.count} trades` : key}
        onClick={() => onDayClick(new Date(year, month, d))}
      >
        {d}
      </button>
    );
  }
  return (
    <div className="mini-month">
      <span className="mini-title">{MONTHS[month].slice(0, 3)} {year}</span>
      <div className="mini-grid">{cells}</div>
    </div>
  );
};

const Calendar = () => {
  const p = usePeriod('week'); // 👈 Week view is the default on open
  const { trades, loading, error, refresh } = useTrades(p.range);
  const [selectedDate, setSelectedDate] = useState(null);

  const dailyMap = useMemo(() => buildDailyMap(trades), [trades]);
  const rangePnL = useMemo(() => trades.reduce((a, t) => a + (t.plDollar || 0), 0), [trades]);
  const maxAbs = useMemo(() => Math.max(0, ...Object.values(dailyMap).map((d) => Math.abs(d.pnl))), [dailyMap]);

  const openDay = (date) => setSelectedDate(date);
  const isToday = (d) => dateKey(d) === dateKey(new Date());
  const isSel = (d) => selectedDate && dateKey(d) === dateKey(selectedDate);

  const renderWeek = () => (
    <div className="week-strip">
      {Array.from({ length: 7 }, (_, i) => {
        const d = new Date(p.range.start);
        d.setDate(d.getDate() + i);
        return (
          <div key={dateKey(d)} className="week-col">
            <span className="weekday-header">{WEEKDAYS[d.getDay()]}</span>
            <DayCell date={d} summary={dailyMap[dateKey(d)]} isToday={isToday(d)} isSelected={isSel(d)} onClick={openDay} large />
          </div>
        );
      })}
    </div>
  );

  const renderMonth = () => {
    const y = p.range.start.getFullYear(), m = p.range.start.getMonth();
    const first = new Date(y, m, 1).getDay();
    const count = new Date(y, m + 1, 0).getDate();
    return (
      <>
        <div className="calendar-weekdays">
          {WEEKDAYS.map((d) => <div key={d} className="weekday-header">{d}</div>)}
        </div>
        <div className="calendar-days">
          {Array.from({ length: first }, (_, i) => <div key={`b${i}`} className="calendar-day empty" />)}
          {Array.from({ length: count }, (_, i) => {
            const d = new Date(y, m, i + 1);
            return <DayCell key={i + 1} date={d} summary={dailyMap[dateKey(d)]} isToday={isToday(d)} isSelected={isSel(d)} onClick={openDay} />;
          })}
        </div>
      </>
    );
  };

  const renderMultiMonth = () => (
    <div className="multi-month-grid">
      {monthsInRange(p.range).map(({ year, month }) => (
        <MiniMonth key={`${year}-${month}`} year={year} month={month} dailyMap={dailyMap} maxAbs={maxAbs} onDayClick={openDay} />
      ))}
    </div>
  );

  const renderBody = () => {
    if (p.period === 'custom' && !p.range)
      return <div className="calendar-empty">Pick a start and end date, then hit Apply.</div>;
    if (error)
      return <div className="calendar-empty">{error} <button className="nav-btn" onClick={refresh}>Retry</button></div>;
    switch (p.period) {
      case 'day': {
        const d = p.range.start;
        return <div className="single-day"><DayCell date={d} summary={dailyMap[dateKey(d)]} isToday={isToday(d)} isSelected={isSel(d)} onClick={openDay} large /></div>;
      }
      case 'week': return renderWeek();
      case 'month': return renderMonth();
      default: return renderMultiMonth(); // quarter, half, year, custom
    }
  };

  return (
    <div className="calendar-page-container">
      <div className="calendar-wrapper">
        <RangeToolbar
          period={p.period} setPeriod={p.setPeriod} label={p.label}
          next={p.next} prev={p.prev} today={p.today}
          custom={p.custom} applyCustom={p.applyCustom}
          right={
            <>
              <Link to="/analytics" className="analytics-link"><BarChart3 size={15} /> Deep stats</Link>
              <div className="range-pnl-chip">
                <span className={`chip-pnl ${rangePnL >= 0 ? 'positive' : 'negative'}`}>
                  {loading ? '…' : fmtUSD(rangePnL, true)}
                </span>
                <span className="chip-count">{trades.length} trades</span>
              </div>
            </>
          }
        />

        <TradeStats trades={trades} loading={loading} rangeLabel={p.label} />

        <div className={`calendar-content ${loading ? 'loading' : ''}`}>{renderBody()}</div>
      </div>

      {selectedDate && (
        <DailyTradeDetail
          date={selectedDate}
          onClose={() => setSelectedDate(null)}
          onTradeAdded={refresh} // refetches the range → stats + cells update instantly
        />
      )}
    </div>
  );
};

export default Calendar;