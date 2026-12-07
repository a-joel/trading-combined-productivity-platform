import React, { useMemo } from 'react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, ComposedChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, PieChart, Pie, Cell,
} from 'recharts';
import {
  BarChart3, DollarSign, Sigma, Activity, Target, Scale, Divide, TrendingDown,
  ArrowUpRight, ArrowDownRight, Flame, Gauge, Clock, Wallet, AlertTriangle, Lightbulb,
} from 'lucide-react';
import usePeriod from '../hooks/usePeriod';
import useTrades from '../hooks/useTrades';
import RangeToolbar from '../components/RangeToolbar/RangeToolbar';
import { computeTradeStats, fmtUSD, fmtMins, fmtProfitFactor, COLORS } from '../utils/tradeStats';
import './Analytics.css';

const GRID = 'rgba(148,163,184,0.15)';
const TICK = { fill: '#94a3b8', fontSize: 11 };
const money = (v) => fmtUSD(v, false, 0);

const ChartCard = ({ title, subtitle, wide, children }) => (
  <div className={`an-card ${wide ? 'wide' : ''}`}>
    <div className="an-card-head"><h4>{title}</h4>{subtitle && <span>{subtitle}</span>}</div>
    {children}
  </div>
);

const PnlTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="an-tooltip">
      <strong>{d.name || d.date || label}</strong>
      {d.pnl != null && <span>P&L: {fmtUSD(d.pnl, true)}</span>}
      {d.count != null && <span>{d.count} trades · {d.winRate}% win</span>}
    </div>
  );
};

const EquityTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="an-tooltip">
      <strong>#{d.trade} · {d.pair}</strong>
      <span>{d.date}</span>
      <span>Equity: {fmtUSD(d.equity)}</span>
      <span>Trade: {fmtUSD(d.tradePnl, true)}</span>
      {d.drawdown < 0 && <span>Drawdown: {fmtUSD(d.drawdown)}</span>}
    </div>
  );
};

const BreakdownChart = ({ data, height = 240 }) => {
  if (!data?.length) return <div className="an-empty">No data for this range</div>;
  const tilted = data.length > 6;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey="name" tick={TICK} interval={0} angle={tilted ? -30 : 0} textAnchor={tilted ? 'end' : 'middle'} height={tilted ? 52 : 30} />
        <YAxis tick={TICK} width={58} tickFormatter={money} />
        <Tooltip content={<PnlTooltip />} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
        <ReferenceLine y={0} stroke="rgba(148,163,184,0.4)" />
        <Bar dataKey="pnl" radius={[4, 4, 0, 0]} maxBarSize={42}>
          {data.map((d, i) => <Cell key={i} fill={d.pnl >= 0 ? COLORS.win : COLORS.loss} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

const Analytics = () => {
  const p = usePeriod('month');
  const { trades, loading, error, refresh } = useTrades(p.range);
  const s = useMemo(() => computeTradeStats(trades), [trades]);

  const donut = [
    { name: 'Wins', value: s.wins, color: COLORS.win },
    { name: 'Losses', value: s.losses, color: COLORS.loss },
    { name: 'Breakeven', value: s.breakeven, color: COLORS.be },
  ].filter((d) => d.value > 0);

  const worstEmotion = [...s.byEmotion].sort((a, b) => a.pnl - b.pnl)[0];

  const kpis = [
    { label: 'Net P&L', value: fmtUSD(s.totalPnL, true), tone: s.totalPnL >= 0 ? 'pos' : 'neg', icon: DollarSign },
    { label: 'Expectancy', value: fmtUSD(s.expectancy, true), tone: s.expectancy >= 0 ? 'pos' : 'neg', icon: Sigma, sub: 'per trade taken' },
    { label: 'Profit Factor', value: fmtProfitFactor(s), icon: Activity },
    { label: 'Win Rate', value: `${s.winRate}%`, icon: Target, sub: `${s.wins}W · ${s.losses}L · ${s.breakeven}BE` },
    { label: 'Avg R:R', value: s.avgRR ? `${s.avgRR}R` : '—', icon: Scale },
    { label: 'Payoff Ratio', value: s.payoffRatio ?? '—', icon: Divide, sub: 'avg win ÷ avg loss' },
    { label: 'Avg Win / Loss', value: `${fmtUSD(s.avgWin)} / ${fmtUSD(s.avgLoss)}`, icon: Wallet },
    { label: 'Max Drawdown', value: s.maxDrawdown ? `-${fmtUSD(s.maxDrawdown)}` : '—', tone: 'neg', icon: TrendingDown, sub: s.maxDrawdownPct ? `${s.maxDrawdownPct}% from peak` : 'peak to trough' },
    { label: 'Best Trade', value: s.best ? fmtUSD(s.best.plDollar, true) : '—', tone: 'pos', icon: ArrowUpRight, sub: s.best?.pair },
    { label: 'Worst Trade', value: s.worst ? fmtUSD(s.worst.plDollar, true) : '—', tone: 'neg', icon: ArrowDownRight, sub: s.worst?.pair },
    { label: 'Max Streaks', value: `${s.maxWinStreak}W / ${s.maxLossStreak}L`, icon: Flame, sub: `current: ${s.currentStreak > 0 ? `${s.currentStreak}W` : s.currentStreak < 0 ? `${-s.currentStreak}L` : '—'}` },
    { label: 'Total Pips', value: s.totalPips, icon: Gauge, sub: `${s.total} trades` },
    { label: 'Avg Hold Time', value: fmtMins(s.avgDuration), icon: Clock, sub: `W ${fmtMins(s.avgWinDuration)} · L ${fmtMins(s.avgLossDuration)}` },
  ];

  return (
    <div className="analytics-page">
      <h2 className="an-title"><BarChart3 size={22} /> Trade Analytics</h2>
      <RangeToolbar
        period={p.period} setPeriod={p.setPeriod} label={p.label}
        next={p.next} prev={p.prev} today={p.today}
        custom={p.custom} applyCustom={p.applyCustom}
      />

      {loading ? (
        <div className="an-loading">Crunching your trades…</div>
      ) : error ? (
        <div className="an-empty">{error} <button className="nav-btn" onClick={refresh}>Retry</button></div>
      ) : s.total === 0 ? (
        <div className="an-empty">No trades found for {p.label}.</div>
      ) : (
        <>
          {/* KPI GRID */}
          <div className="an-kpis">
            {kpis.map(({ label, value, tone = '', icon: Icon, sub }) => (
              <div key={label} className="an-kpi">
                <span className="an-kpi-head"><Icon size={13} /> {label}</span>
                <span className={`an-kpi-value ${tone}`}>{value}</span>
                {sub && <span className="an-kpi-sub">{sub}</span>}
              </div>
            ))}
          </div>

          <div className="an-grid">
            {/* EQUITY CURVE */}
            <ChartCard wide title="Equity Curve" subtitle="account equity (eqAfter) or cumulative P&L">
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={s.equityCurve} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="eqFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={COLORS.accent} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={COLORS.accent} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                  <XAxis dataKey="trade" type="number" domain={[1, 'dataMax']} allowDecimals={false} tick={TICK} minTickGap={30} />
                  <YAxis tick={TICK} width={62} tickFormatter={money} domain={['auto', 'auto']} />
                  <Tooltip content={<EquityTooltip />} />
                  <Area type="monotone" dataKey="equity" stroke={COLORS.accent} strokeWidth={2} fill="url(#eqFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* DRAWDOWN */}
            <ChartCard wide title="Drawdown" subtitle="distance below equity peak">
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={s.equityCurve} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="ddFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={COLORS.loss} stopOpacity={0} />
                      <stop offset="100%" stopColor={COLORS.loss} stopOpacity={0.35} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                  <XAxis dataKey="trade" type="number" domain={[1, 'dataMax']} allowDecimals={false} tick={TICK} minTickGap={30} />
                  <YAxis tick={TICK} width={62} tickFormatter={money} />
                  <Tooltip content={<EquityTooltip />} />
                  <ReferenceLine y={0} stroke="rgba(148,163,184,0.4)" />
                  <Area type="monotone" dataKey="drawdown" stroke={COLORS.loss} strokeWidth={1.5} fill="url(#ddFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* DAILY P&L */}
            <ChartCard wide title="Daily P&L" subtitle={`${s.dailySeries.length} trading days`}>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={s.dailySeries} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                  <XAxis dataKey="date" tick={TICK} tickFormatter={(d) => d.slice(5).replace('-', '/')} minTickGap={24} />
                  <YAxis tick={TICK} width={58} tickFormatter={money} />
                  <Tooltip content={<PnlTooltip />} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
                  <ReferenceLine y={0} stroke="rgba(148,163,184,0.4)" />
                  <Bar dataKey="pnl" radius={[3, 3, 0, 0]}>
                    {s.dailySeries.map((d, i) => <Cell key={i} fill={d.pnl >= 0 ? COLORS.win : COLORS.loss} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* RESULTS DONUT */}
            <ChartCard title="Trade Outcomes">
              <div className="an-donut-flex">
                <div className="an-donut-wrap">
                  <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                      <Pie data={donut} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={2} dataKey="value" stroke="none">
                        {donut.map((d, i) => <Cell key={i} fill={d.color} />)}
                      </Pie>
                      <Tooltip content={<PnlTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="an-donut-center"><strong>{s.winRate}%</strong><span>win rate</span></div>
                </div>
                <div className="an-legend">
                  {donut.map((d, i) => (
                    <div key={i} className="ts-legend-item">
                      <span className="ts-legend-dot" style={{ background: d.color }} />
                      <span>{d.name} ({d.value})</span>
                    </div>
                  ))}
                </div>
              </div>
            </ChartCard>

            {/* R:R DISTRIBUTION */}
            <ChartCard title="R:R Distribution" subtitle="planned R multiples">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={s.rrDistribution} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                  <XAxis dataKey="name" tick={TICK} />
                  <YAxis tick={TICK} allowDecimals={false} width={36} />
                  <Tooltip content={<PnlTooltip />} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
                  <Bar dataKey="count" fill={COLORS.purple} radius={[4, 4, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="P&L by Pair"><BreakdownChart data={s.byPair} /></ChartCard>
            <ChartCard title="P&L by Strategy"><BreakdownChart data={s.byStrategy} /></ChartCard>
            <ChartCard title="P&L by Session" subtitle="Asia / London / New York / Overlap"><BreakdownChart data={s.bySession} /></ChartCard>
            <ChartCard title="Long vs Short"><BreakdownChart data={s.byDirection} /></ChartCard>
            <ChartCard title="P&L by Day of Week"><BreakdownChart data={s.byDayOfWeek} /></ChartCard>
            <ChartCard
              title="P&L by Emotion"
              subtitle={worstEmotion && worstEmotion.pnl < 0 ? `Costliest state: ${worstEmotion.name} (${fmtUSD(worstEmotion.pnl, true)})` : 'psychology check'}
            >
              <BreakdownChart data={s.byEmotion} />
            </ChartCard>
            <ChartCard title="Exit Reasons" subtitle="TP / SL / Manual / Breakeven"><BreakdownChart data={s.byClosedFor} /></ChartCard>
            <ChartCard title="Entry Type" subtitle="Market / Limit / Stop"><BreakdownChart data={s.byEntryType} /></ChartCard>

            {/* CONFLUENCE vs WIN RATE */}
            <ChartCard wide title="Confluence Score vs Results" subtitle="does higher confluence actually pay?">
              <ResponsiveContainer width="100%" height={240}>
                <ComposedChart data={s.byConfluence} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                  <XAxis dataKey="name" tick={TICK} />
                  <YAxis yAxisId="left" tick={TICK} width={58} tickFormatter={money} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={TICK} width={44} tickFormatter={(v) => `${v}%`} />
                  <Tooltip content={<PnlTooltip />} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
                  <ReferenceLine yAxisId="left" y={0} stroke="rgba(148,163,184,0.4)" />
                  <Bar yAxisId="left" dataKey="pnl" radius={[4, 4, 0, 0]} maxBarSize={48}>
                    {s.byConfluence.map((d, i) => <Cell key={i} fill={d.pnl >= 0 ? COLORS.win : COLORS.loss} />)}
                  </Bar>
                  <Line yAxisId="right" type="monotone" dataKey="winRate" stroke={COLORS.warn} strokeWidth={2} dot={{ r: 3 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* MISTAKE COST */}
            <ChartCard wide title="Cost of Mistakes" subtitle="net P&L of trades tagged with each mistake">
              {s.mistakeStats.length === 0 ? (
                <div className="an-empty"><AlertTriangle size={16} /> No mistakes tagged in this range — keep logging them, this chart is gold.</div>
              ) : (
                <ResponsiveContainer width="100%" height={Math.max(160, s.mistakeStats.length * 36 + 30)}>
                  <BarChart layout="vertical" data={s.mistakeStats} margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
                    <XAxis type="number" tick={TICK} tickFormatter={money} />
                    <YAxis type="category" dataKey="name" width={150} tick={{ ...TICK, fontSize: 12 }} />
                    <Tooltip content={<PnlTooltip />} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
                    <ReferenceLine x={0} stroke="rgba(148,163,184,0.4)" />
                    <Bar dataKey="pnl" radius={[0, 4, 4, 0]} maxBarSize={22}>
                      {s.mistakeStats.map((d, i) => <Cell key={i} fill={d.pnl >= 0 ? COLORS.win : COLORS.loss} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            {/* IMPROVEMENT JOURNAL */}
            <ChartCard wide title="Improvement Journal" subtitle="your latest lessons, straight from trade reviews">
              {s.improvementNotes.length === 0 ? (
                <div className="an-empty"><Lightbulb size={16} /> No improvement notes yet in this range.</div>
              ) : (
                <div className="an-note-list">
                  {s.improvementNotes.map((note) => (
                    <div key={note.id} className="an-note">
                      <div className="an-note-meta">
                        <span>{new Date(note.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                        <span>{note.pair}</span>
                        <span className={note.pnl >= 0 ? 'positive' : 'negative'}>{fmtUSD(note.pnl, true)}</span>
                      </div>
                      <p className="an-note-text">{note.improvement}</p>
                      {note.mistakes.length > 0 && (
                        <div className="an-tags">
                          {note.mistakes.map((m, i) => <span key={i} className="an-tag">{m}</span>)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </ChartCard>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;