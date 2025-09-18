// ВНУТРЕННИЕ облицовочные материалы (inside)
// u — «типовая» толщина слоя в метрах (можно поменять в UI)
export const INSIDE_LAYERS = [
  { key: "silicate_brick", label: "Кирпич силикатный", lambda: 0.87, u: 0.12 },
  { key: "red_brick",      label: "Кирпич красный",    lambda: 0.56, u: 0.12 },
  { key: "aerated",        label: "Газобетон",         lambda: 0.50, u: 0.30 },
  { key: "osb",            label: "Плита OSB",         lambda: 0.13, u: 0.02 },
  { key: "gypsum",         label: "Гипсокартон",       lambda: 0.35, u: 0.02 },
  { key: "lining",         label: "Вагонка",           lambda: 0.35, u: 0.018 },
];

// НАРУЖНЫЕ ограждающие (outside)
export const OUTSIDE_LAYERS = [
  { key: "silicate_brick", label: "Кирпич силикатный", lambda: 0.87, u: 0.12 },
  { key: "red_brick",      label: "Кирпич красный",    lambda: 0.56, u: 0.12 },
  { key: "aerated",        label: "Газобетон",         lambda: 0.50, u: 0.30 },
  { key: "osb",            label: "Плита OSB",         lambda: 0.13, u: 0.02 },
  { key: "rc_plate",       label: "Ж/б плита",         lambda: 0.35, u: 0.018 },
];

// Удобные геттеры
export const getInside = (i) => INSIDE_LAYERS[i] || null;
export const getOutside = (i) => OUTSIDE_LAYERS[i] || null;

