// src/lib/date.js

/**
 * Формат: DD.MM.YYYY HH:MM (локальное время)
 */
export function fmtDateTime(d = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  const day = pad(d.getDate());
  const mon = pad(d.getMonth() + 1);
  const year = d.getFullYear();
  const hh = pad(d.getHours());
  const mm = pad(d.getMinutes());
  return `${day}.${mon}.${year} ${hh}:${mm}`;
}
