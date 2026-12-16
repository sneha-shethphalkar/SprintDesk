import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import api from '../api.js';

/**
 * Fetches a URL on mount and exposes a `reload` function.
 * Cancels any in-flight request when the component unmounts or reloads.
 */
export function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const abortRef = useRef(null);

  const reload = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);

    try {
      const res = await api.get(url, { signal: controller.signal });
      setData(res.data);
      setError('');
    } catch (err) {
      if (!axios.isCancel(err)) {
        setError(err.response?.data?.message || 'Request failed');
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    reload();
    return () => abortRef.current?.abort();
  }, [reload]);

  return { data, loading, error, reload };
}
