import { useState, useMemo, useCallback } from 'react';
import { getRange, shiftAnchor, getRangeLabel } from '../utils/dateRange';

export default function usePeriod(initial = 'week') {
  const [period, setPeriod] = useState(initial);
  const [anchor, setAnchor] = useState(() => new Date());
  const [custom, setCustom] = useState({ from: '', to: '' });

  const range = useMemo(() => getRange(period, anchor, custom), [period, anchor, custom]);
  const label = useMemo(() => getRangeLabel(period, range), [period, range]);

  const next = useCallback(() => setAnchor((a) => shiftAnchor(period, a, 1)), [period]);
  const prev = useCallback(() => setAnchor((a) => shiftAnchor(period, a, -1)), [period]);
  const today = useCallback(() => {
    setAnchor(new Date());
    setPeriod((p) => (p === 'custom' ? 'week' : p));
  }, []);
  const applyCustom = useCallback((from, to) => setCustom({ from, to }), []);

  return { period, setPeriod, anchor, range, label, next, prev, today, custom, applyCustom };
}