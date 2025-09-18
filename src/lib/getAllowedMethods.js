// src/lib/getAllowedMethods.js
import { UNIZOL_METHODS } from "../config/unizol";
import { CONSTRUCTIONS } from "../config/constructions";

/**
 * Вернёт список доступных методов Юнизола для конструкции cIdx (0=стена,1=кровля,2=чердак).
 * Каждый элемент: { idx, key, label, density, lambda }
 */
export function getAllowedMethods(cIdx) {
  const allowedKeys =
    (CONSTRUCTIONS.find((x) => x.cIdx === cIdx)?.allowedMethodKeys) ?? [];
  return UNIZOL_METHODS
    .map((m, idx) => ({ ...m, idx }))
    .filter((m) => allowedKeys.includes(m.key));
}
