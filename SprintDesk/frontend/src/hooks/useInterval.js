import { useEffect, useRef } from 'react';

/** Runs `callback` every `delay` ms. Pass null to pause. */
export function useInterval(callback, delay) {
  const savedCallback = useRef(callback);

  // Always call the latest callback without restarting the interval
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay == null) return undefined;
    const id = setInterval(() => savedCallback.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}
