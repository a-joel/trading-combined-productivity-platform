import { dateKey } from './dateRange';

export const COLORS = {
  win: '#10b981', loss: '#ef4444', be: '#64748b',
  accent: '#3b82f6', purple: '#a855f7', warn: '#f59e0b',
};

const n = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const round = (v, d = 2) => Number(v.toFixed(d));
const mean = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const fmtUSD = (v, sign = false, digits = 2) => {
  const abs = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return `${v < 0 ? '-' : sign && v > 0 ? '+' : ''}$${abs}`;
};

export const fmtMins = (mins) => {
  if (!mins) return '—';
  const h = Math.floor(mins / 60), m = Math.round(mins % 60);
  return h ? `${h}h ${m}m` : `${m}m`;
};

export const fmtProfitFactor = (s) =>
  s.profitFactor == null ? (s.grossProfit > 0 ? '∞' : '—') : String(s.profitFactor);

// Prefer exact timestamps, fall back to the schema's "1h 30m" string
const durationMins = (t) => {
  if (t.entryTime && t.exitTime) {
    const diff = (new Date(t.exitTime) - new Date(t.entryTime)) / 60000;
    if (diff > 0) return diff;
  }
  if (t.duration) {
    const h = /(\d+)\s*h/.exec(t.duration);
    const m = /(\d+)\s*m/.exec(t.duration);
    const mins = (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0);
    if (mins > 0) return mins;
  }
  return null;
};

export function buildDailyMap(trades) {
  const map = {};
  for (const t of trades) {
    if (!t.date) continue;
    const key = dateKey(new Date(t.date));
    const d = map[key] || (map[key] = { pnl: 0, count: 0, wins: 0, losses: 0, breakeven: 0 });
    d.pnl += n(t.plDollar);
    d.count += 1;
    if (t.result === 'Win') d.wins += 1;
    else if (t.result === 'Loss') d.losses += 1;
    else d.breakeven += 1;
  }
  Object.values(map).forEach((d) => { d.pnl = round(d.pnl); });
  return map;
}

function breakdown(trades, key, opts = {}) {
  const groups = new Map();
  for (const t of trades) {
    const raw = t[key];
    if (raw === undefined || raw === null || raw === '') continue;
    const name = opts.name ? opts.name(raw, t) : String(raw);
    const g = groups.get(name) || { name, count: 0, pnl: 0, wins: 0, losses: 0 };
    g.count += 1;
    g.pnl += n(t.plDollar);
    if (t.result === 'Win') g.wins += 1;
    if (t.result === 'Loss') g.losses += 1;
    groups.set(name, g);
  }
  const arr = [...groups.values()].map((g) => ({
    ...g, pnl: round(g.pnl), winRate: round((g.wins / g.count) * 100, 1),
  }));
  if (opts.order) arr.sort((a, b) => opts.order.indexOf(a.name) - opts.order.indexOf(b.name));
  else arr.sort((a, b) => b.pnl - a.pnl);
  return arr;
}

export function computeTradeStats(trades = []) {
  const total = trades.length;
  const wins = trades.filter((t) => t.result === 'Win');
  const losses = trades.filter((t) => t.result === 'Loss');
  const breakevens = trades.filter((t) => t.result === 'Breakeven');

  const totalPnL = round(trades.reduce((a, t) => a + n(t.plDollar), 0));
  const grossProfit = round(wins.reduce((a, t) => a + Math.abs(n(t.plDollar)), 0));
  const grossLoss = round(losses.reduce((a, t) => a + Math.abs(n(t.plDollar)), 0));
  const winRate = total ? round((wins.length / total) * 100, 1) : 0;
  const lossRate = total ? round((losses.length / total) * 100, 1) : 0;
  const avgWin = round(mean(wins.map((t) => Math.abs(n(t.plDollar)))));
  const avgLoss = round(mean(losses.map((t) => Math.abs(n(t.plDollar)))));

  // Expectancy = (Win% × AvgWin) − (Loss% × AvgLoss) → avg $ earned per trade taken
  const expectancy = total ? round((winRate / 100) * avgWin - (lossRate / 100) * avgLoss) : 0;
  const profitFactor = grossLoss > 0 ? round(grossProfit / grossLoss) : null; // null → ∞ / —
  const payoffRatio = avgLoss > 0 ? round(avgWin / avgLoss) : null;
  const avgRR = round(mean(trades.map((t) => t.rr).filter((v) => typeof v === 'number')));
  const totalPips = round(trades.reduce((a, t) => a + n(t.pips), 0), 1);

  const sorted = [...trades].sort(
    (a, b) =>
      new Date(a.date) - new Date(b.date) ||
      new Date(a.entryTime || a.createdAt || a.date) - new Date(b.entryTime || b.createdAt || b.date)
  );

  // One pass: equity curve, drawdown, streaks
  const baseEquity = sorted.find((t) => n(t.eqBefore) > 0)?.eqBefore ?? null;
  let cum = 0, peak = 0, maxDrawdown = 0, maxDrawdownPct = 0;
  let streak = 0, maxWinStreak = 0, maxLossStreak = 0;

  const equityCurve = sorted.map((t, i) => {
    cum += n(t.plDollar);
    const equity = n(t.eqAfter) > 0 ? n(t.eqAfter) : (baseEquity ?? 0) + cum;
    peak = Math.max(peak, equity);
    const dd = peak - equity;
    maxDrawdown = Math.max(maxDrawdown, dd);
    if (peak > 0) maxDrawdownPct = Math.max(maxDrawdownPct, (dd / peak) * 100);

    if (t.result === 'Win') { streak = streak > 0 ? streak + 1 : 1; maxWinStreak = Math.max(maxWinStreak, streak); }
    else if (t.result === 'Loss') { streak = streak < 0 ? streak - 1 : -1; maxLossStreak = Math.max(maxLossStreak, -streak); }
    else streak = 0;

    return {
      trade: i + 1,
      date: t.date ? dateKey(new Date(t.date)) : '',
      pair: t.pair,
      pnl: round(cum),
      equity: round(equity),
      drawdown: round(-dd),
      tradePnl: round(n(t.plDollar)),
    };
  });

  let best = null, worst = null;
  for (const t of trades) {
    if (!best || n(t.plDollar) > n(best.plDollar)) best = t;
    if (!worst || n(t.plDollar) < n(worst.plDollar)) worst = t;
  }

  const avgDuration = mean(sorted.map(durationMins).filter((v) => v != null));
  const avgWinDuration = mean(wins.map(durationMins).filter((v) => v != null));
  const avgLossDuration = mean(losses.map(durationMins).filter((v) => v != null));

  const dailyMap = buildDailyMap(trades);
  const dailySeries = Object.entries(dailyMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, d]) => ({ date, ...d }));

  // R:R distribution
  const RR_BUCKETS = [
    { name: '< 1R', test: (r) => r < 1 },
    { name: '1–2R', test: (r) => r >= 1 && r < 2 },
    { name: '2–3R', test: (r) => r >= 2 && r < 3 },
    { name: '3–5R', test: (r) => r >= 3 && r < 5 },
    { name: '5R+',  test: (r) => r >= 5 },
  ];
  const rrDistribution = RR_BUCKETS.map((b) => {
    const list = trades.filter((t) => typeof t.rr === 'number' && b.test(t.rr));
    const w = list.filter((t) => t.result === 'Win').length;
    return {
      name: b.name, count: list.length,
      pnl: round(list.reduce((a, t) => a + n(t.plDollar), 0)),
      winRate: list.length ? round((w / list.length) * 100, 1) : 0,
    };
  });

  // Mistake economics: what each tagged mistake actually costs
  const mMap = new Map();
  for (const t of trades) {
    for (const raw of t.mistakes || []) {
      const name = String(raw).trim().toLowerCase();
      if (!name) continue;
      const g = mMap.get(name) || { name, count: 0, pnl: 0, wins: 0 };
      g.count += 1; g.pnl += n(t.plDollar);
      if (t.result === 'Win') g.wins += 1;
      mMap.set(name, g);
    }
  }
  const mistakeStats = [...mMap.values()]
    .map((g) => ({ ...g, pnl: round(g.pnl), winRate: round((g.wins / g.count) * 100, 1) }))
    .sort((a, b) => a.pnl - b.pnl); // most expensive first

  const improvementNotes = sorted
    .filter((t) => t.improvement && t.improvement.trim())
    .slice(-12).reverse()
    .map((t) => ({
      id: t._id, date: t.date, pair: t.pair, result: t.result,
      pnl: n(t.plDollar), improvement: t.improvement.trim(), mistakes: t.mistakes || [],
    }));

  return {
    total, wins: wins.length, losses: losses.length, breakeven: breakevens.length,
    totalPnL, grossProfit, grossLoss, winRate, lossRate, avgWin, avgLoss,
    expectancy, profitFactor, payoffRatio, avgRR, totalPips,
    maxDrawdown: round(maxDrawdown), maxDrawdownPct: round(maxDrawdownPct, 1),
    maxWinStreak, maxLossStreak, currentStreak: streak,
    best, worst, avgDuration, avgWinDuration, avgLossDuration,
    equityCurve, dailySeries, dailyMap, rrDistribution, mistakeStats, improvementNotes,
    byPair: breakdown(trades, 'pair'),
    byStrategy: breakdown(trades, 'strategy'),
    bySession: breakdown(trades, 'session'),
    byDirection: breakdown(trades, 'direction', { order: ['Long', 'Short'] }),
    byEntryType: breakdown(trades, 'entryType'),
    byClosedFor: breakdown(trades, 'closedFor'),
    byEmotion: breakdown(trades, 'emotion'),
    byConfluence: breakdown(trades, 'confluence', { order: ['1', '2', '3', '4', '5'] }),
    byDayOfWeek: breakdown(trades, 'date', {
      name: (_, t) => DAY_NAMES[new Date(t.date).getDay()],
      order: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    }),
  };
}