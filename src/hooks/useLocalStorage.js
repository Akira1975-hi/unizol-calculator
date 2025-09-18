// src/hooks/useLocalStorage.js
import { useEffect, useState } from "react";

/**
 * Хук с JSON-сохранением значения в localStorage.
 * @param {string} key   ключ в localStorage
 * @param {any}    initial начальное значение
 */
export function useLocalStorage(key, initial) {
  const [val, setVal] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw != null ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }, [key, val]);

  return [val, setVal];
}
