export const PERIODS = [
  { key: 'day',     label: 'Day' },
  { key: 'week',    label: 'Week' },
  { key: 'month',   label: 'Month' },
  { key: 'quarter', label: 'Quarter' },
  { key: 'half',    label: 'Half-Year' },
  { key: 'year',    label: 'Year' },
  { key: 'custom',  label: 'Custom' },
];

export const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
export const WEEKDAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

const pad = (n) => String(n).padStart(2, '0');

// Local-time day key — used everywhere so calendar cells and stats always agree
export const dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const endOfDay   = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

export const startOfWeek = (d) => {
  const s = startOfDay(d);
  s.setDate(s.getDate() - s.getDay()); // Sunday start
  return s;
};

// Parse <input type="date"> value without UTC off-by-one shifts
export const parseInputDate = (s) => {
  if (!s) return null;
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export function getRange(period, anchor, custom) {
  const y = anchor.getFullYear(), m = anchor.getMonth();
  switch (period) {
    case 'day':
      return { start: startOfDay(anchor), end: endOfDay(anchor) };
    case 'week': {
      const s = startOfWeek(anchor);
      const e = new Date(s); e.setDate(s.getDate() + 6);
      return { start: s, end: endOfDay(e) };
    }
    case 'month':
      return { start: new Date(y, m, 1), end: endOfDay(new Date(y, m + 1, 0)) };
    case 'quarter': {
      const q = Math.floor(m / 3) * 3;
      return { start: new Date(y, q, 1), end: endOfDay(new Date(y, q + 3, 0)) };
    }
    case 'half': {
      const h = m < 6 ? 0 : 6;
      return { start: new Date(y, h, 1), end: endOfDay(new Date(y, h + 6, 0)) };
    }
    case 'year':
      return { start: new Date(y, 0, 1), end: endOfDay(new Date(y, 12, 0)) };
    case 'custom': {
      const s = parseInputDate(custom?.from), e = parseInputDate(custom?.to);
      if (!s || !e || s > e) return null;
      return { start: s, end: endOfDay(e) };
    }
    default:
      return null;
  }
}

// Immutable navigation — never mutates state (bug in your original)
export function shiftAnchor(period, anchor, dir) {
  const y = anchor.getFullYear(), m = anchor.getMonth();
  switch (period) {
    case 'day':     { const d = new Date(anchor); d.setDate(d.getDate() + dir); return d; }
    case 'week':    { const d = new Date(anchor); d.setDate(d.getDate() + 7 * dir); return d; }
    case 'month':   return new Date(y, m + dir, 1);
    case 'quarter': return new Date(y, m + 3 * dir, 1);
    case 'half':    return new Date(y, m + 6 * dir, 1);
    case 'year':    return new Date(y + dir, m, 1);
    default:        return anchor;
  }
}

export function getRangeLabel(period, range) {
  if (!range) return 'Pick a date range';
  const { start, end } = range;
  const f = (d, opts) => d.toLocaleDateString('en-US', opts);
  switch (period) {
    case 'day':
      return f(start, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    case 'week':
    case 'custom': {
      const sameYear = start.getFullYear() === end.getFullYear();
      const a = f(start, { month: 'short', day: 'numeric', ...(sameYear ? {} : { year: 'numeric' }) });
      return `${a} – ${f(end, { month: 'short', day: 'numeric', year: 'numeric' })}`;
    }
    case 'month':   return f(start, { month: 'long', year: 'numeric' });
    case 'quarter': return `Q${Math.floor(start.getMonth() / 3) + 1} ${start.getFullYear()}`;
    case 'half':    return `${start.getMonth() < 6 ? 'H1' : 'H2'} ${start.getFullYear()}`;
    case 'year':    return String(start.getFullYear());
    default:        return '';
  }
}

export function monthsInRange(range) {
  if (!range) return [];
  const out = [];
  const cur = new Date(range.start.getFullYear(), range.start.getMonth(), 1);
  const last = new Date(range.end.getFullYear(), range.end.getMonth(), 1);
  while (cur <= last) {
    out.push({ year: cur.getFullYear(), month: cur.getMonth() });
    cur.setMonth(cur.getMonth() + 1);
  }
  return out;
}