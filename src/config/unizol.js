// src/config/unizol.js
export const UNIZOL_METHODS = [
  { key: "dryLoose", label: "Сухая отсыпка (ρ=35)", density: 35, lambda: 0.048 },
  { key: "dryBlow",  label: "Сухая задувка (ρ=50)", density: 50, lambda: 0.052 },
  { key: "wetSpray", label: "Влажное напыление (ρ=65)", density: 65, lambda: 0.056 },
];

export const getMethod = (i) => UNIZOL_METHODS[i] || null;
export const getLambda = (i) => UNIZOL_METHODS[i]?.lambda ?? NaN;
export const getDensity = (i) => UNIZOL_METHODS[i]?.density ?? NaN;
