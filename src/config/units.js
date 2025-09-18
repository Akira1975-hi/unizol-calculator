// Округления и конвертеры единиц (если позже добавим мм/см)
export const ROUND = {
  mm: (x) => Math.round(x),               // до мм
  oneDecimal: (x) => Math.round(x * 10) / 10, // до 0.1
};

export const LENGTH_UNITS = {
  m:  (val) => val,
  cm: (val) => val / 100,
  mm: (val) => val / 1000,
};
