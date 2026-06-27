import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';

const STORAGE_PREFIX = 'englishai:';

function readStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch (err) {
    // Corrupt/blocked storage — fall back to the in-memory default.
    console.warn(`usePersistentState: failed to read "${key}"`, err);
    return fallback;
  }
}

/**
 * Drop-in replacement for useState that mirrors the value to localStorage.
 * Survives page refreshes. Falls back gracefully when storage is unavailable
 * (private mode, quota exceeded, SSR).
 */
export function usePersistentState<T>(
  key: string,
  initialValue: T | (() => T),
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    const fallback =
      typeof initialValue === 'function' ? (initialValue as () => T)() : initialValue;
    return readStored<T>(key, fallback);
  });

  // Avoid writing on the very first render before anything has changed.
  const isFirst = useRef(true);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch (err) {
      console.warn(`usePersistentState: failed to write "${key}"`, err);
    }
  }, [key, value]);

  return [value, setValue];
}

export default usePersistentState;
