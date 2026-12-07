import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { TrendingUp, TrendingDown, Target, Activity, Scale, Sigma, Crosshair } from 'lucide-react';
import { computeTradeStats, fmtUSD, fmtProfitFactor, COLORS } from '../../../utils/tradeStats';
import './TradeStats.css';

const TradeStats = ({ trades = [], loading = false, rangeLabel = '' }) => {
  const s = useMemo(() => computeTradeStats(trades), [trades]);

  if (loading) {
    return (
      <div className="ts-container">
        <div className="ts-grid">
          {Array.from({ length: 7 }).map((_, i) => <div key={i} className="ts-card ts-skeleton" />)}
        </div>
      </div>
    );
  }

  const cards = [
    {
      label: 'Net P&L', value: fmtUSD(s.totalPnL, true),
      valueClass: s.totalPnL >= 0 ? 'positive' : 'negative',
      icon: s.totalPnL >= 0 ? TrendingUp : TrendingDown,
      tone: s.totalPnL >= 0 ? 'success' : 'danger',
      sub: `${fmtUSD(s.grossProfit)} won · ${fmtUSD(s.grossLoss)} lost`,
    },
    { label: 'Win Rate', value: `${s.winRate}%`, icon: Target, tone: 'info', sub: `${s.wins}W · ${s.losses}L · ${s.breakeven}BE` },
    {
      label: 'Expectancy / trade', value: fmtUSD(s.expectancy, true),
      valueClass: s.expectancy >= 0 ? 'positive' : 'negative',
      icon: Sigma, tone: s.expectancy >= 0 ? 'success' : 'danger',
      sub: 'avg $ per trade taken',
    },
    { label: 'Avg R:R', value: s.avgRR ? `${s.avgRR}R` : '—', icon: Scale, tone: 'purple', sub: 'planned risk : reward' },
    { label: 'Profit Factor', value: fmtProfitFactor(s), icon: Activity, tone: 'warn', sub: 'gross profit ÷ gross loss' },
    { label: 'Total Trades', value: s.total, icon: Crosshair, tone: 'neutral', sub: rangeLabel },
  ];

  const donut = [
    { name: 'Wins', value: s.wins, color: COLORS.win },
    { name: 'Losses', value: s.losses, color: COLORS.loss },
    { name: 'Breakeven', value: s.breakeven, color: COLORS.be },
  ].filter((d) => d.value > 0);

  return (
    <div className="ts-container">
      <div className="ts-header">
        <h3>Performance Overview</h3>
        <span className="ts-range">{rangeLabel}</span>
      </div>

      <div className="ts-grid">
        {cards.map(({ label, value, valueClass = '', icon: Icon, tone, sub }) => (
          <div key={label} className="ts-card">
            <div className={`ts-icon ${tone}`}><Icon size={22} /></div>
            <div className="ts-info">
              <span className="ts-label">{label}</span>
              <span className={`ts-value ${valueClass}`}>{value}</span>
              <span className="ts-sub">{sub}</span>
            </div>
          </div>
        ))}

        <div className="ts-card chart-card">
          {s.total === 0 ? (
            <span className="ts-empty">No trades in this range</span>
          ) : (
            <>
              <div className="ts-donut-wrap">
                <ResponsiveContainer width="100%" height={100}>
                  <PieChart>
                    <Pie data={donut} cx="50%" cy="50%" innerRadius={32} outerRadius={44} paddingAngle={2} dataKey="value" stroke="none">
                      {donut.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: 'var(--bg-elevated, #151a23)', borderColor: 'var(--border-primary, #252b38)', borderRadius: 8, fontSize: 12 }}
                      itemStyle={{ color: 'var(--text-primary, #e7eaf0)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="ts-donut-center">
                  <strong>{s.winRate}%</strong>
                  <span>win rate</span>
                </div>
              </div>
              <div className="ts-chart-legend">
                {donut.map((entry, i) => (
                  <div key={i} className="ts-legend-item">
                    <span className="ts-legend-dot" style={{ background: entry.color }} />
                    <span>{entry.name} ({entry.value})</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TradeStats;