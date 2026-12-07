import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000'; // swap for process.env.REACT_APP_API_URL / import.meta.env.VITE_API_URL

export default function useTrades(range) {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick((t) => t + 1), []);
  const from = range ? range.start.getTime() : null;
  const to = range ? range.end.getTime() : null;

  useEffect(() => {
    if (from == null || to == null) {
      setTrades([]);
      setLoading(false);
      return;
    }
    const source = axios.CancelToken.source();
    let active = true;
    setLoading(true);
    setError(null);

    axios
      .get(`${API}/api/trades`, {
        params: { from: new Date(from).toISOString(), to: new Date(to).toISOString(), limit: 10000 },
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        cancelToken: source.token,
      })
      .then(({ data }) => { if (active) setTrades(data.data || []); })
      .catch((err) => {
        if (active && !axios.isCancel(err)) {
          setError('Failed to load trades for this range.');
          setTrades([]);
        }
      })
      .finally(() => { if (active) setLoading(false); });

    // Cancels stale requests when the user clicks through periods quickly
    return () => { active = false; source.cancel('range changed'); };
  }, [from, to, tick]);

  return { trades, loading, error, refresh };
}