// src/domain/formulas.js

import { ALPHA } from "../config/alpha";
import { RREQ } from "../config/rreq";

// Округления в одном месте
const roundMm = (x) => Math.round(x);           // до мм
const round1  = (x) => Math.round(x * 10) / 10; // 1 знак после запятой

/** Поверхностные сопротивления: Rпл = 1/αв + 1/αн (м²·К/Вт) */
export function rsurface(alphaIn = ALPHA.inside, alphaOut = ALPHA.outside) {
  const ai = Number(alphaIn), ao = Number(alphaOut);
  if (!Number.isFinite(ai) || ai <= 0) return 0;
  if (!Number.isFinite(ao) || ao <= 0) return 0;
  return 1 / ai + 1 / ao;
}

/** Сопротивление слоя: R = t / λ, где layer = [λ, t], t — в МЕТРАХ (м) */
export function layerR(layer) {
  if (!Array.isArray(layer)) return 0;
  const lambda = Number(layer[0]);
  const t_m    = Number(layer[1]);
  if (!Number.isFinite(lambda) || lambda <= 0) return 0;
  if (!Number.isFinite(t_m)    || t_m    <= 0) return 0;
  return t_m / lambda;
}

/**
 * Рекомендованная толщина Юнизола (мм) согласно ДБН.
 *
 * @param {0|1|2} cIdx            Индекс конструкции (0=стена, 1=кровля, 2=чердак)
 * @param {number} zone           Индекс климатической/нормативной зоны
 * @param {number} lambda_unizol  теплопроводность Юнизола, Вт/(м·К) (>0)
 * @param {number} alphaIn        αв (по умолчанию ALPHA.inside)
 * @param {number} alphaOut       αн (по умолчанию ALPHA.outside)
 * @param {0|1} wayExecute        0 — слои игнорировать; 1 — учитывать слои
 * @param {[number,number]} inner [λ, tм] внутреннего слоя (t в м)
 * @param {[number,number]} outer [λ, tм] наружного слоя (t в м)
 * @returns {number} толщина, мм (целое)
 */
export function recommendedThicknessMmWithLambda(
  cIdx, zone, lambda_unizol,
  alphaIn = ALPHA.inside, alphaOut = ALPHA.outside,
  wayExecute = 0, inner = [0, 0], outer = [0, 0]
) {
  if (!Number.isFinite(lambda_unizol) || lambda_unizol <= 0) return 0;

  const zoneArr = RREQ[zone] || [];
  const Rreq = zoneArr[cIdx];
  if (!Number.isFinite(Rreq) || Rreq <= 0) return 0;

  const Rfilm   = rsurface(alphaIn, alphaOut);
  const Rlayers = wayExecute ? (layerR(inner) + layerR(outer)) : 0;
  const Rdef    = Math.max(0, Rreq - Rfilm - Rlayers);

  const h_m = lambda_unizol * Rdef; // t = λ · R
  return roundMm(h_m * 1000);       // → мм
}

/**
 * Масса по рекомендованной толщине (кг).
 *
 * @param {0|1|2} cIdx            Индекс конструкции: 0=стена, 1=кровля, 2=чердак.
 * @param {number} zone           Индекс зоны (строка в RREQ).
 * @param {number} lambda_unizol  Теплопроводность Юнизола, Вт/(м·К) (>0).
 * @param {number} rho_unizol     Плотность утеплителя Юнизол,  кг/м³
 * @param {number} area_m2        Площадь утепления, м²
 * @param {number} alphaIn        αв — нормативная, м²·К/Вт (по умолчанию ALPHA.inside).
 * @param {number} alphaOut       αн — нормативная, м²·К/Вт (по умолчанию ALPHA.outside).
 * @param {0|1} wayExecute        1 — учитывать слои inner/outer; 0 — игнорировать.
 * @param {[number,number]} inner  Внутренний слой [λ, t].
 * @param {[number,number]} outer  Наружный слой [λ, t].
 * @returns {number} Масса, кг (1 знак после запятой)
 */
export function recommendedMassKgWithLambda(
  cIdx, zone, lambda_unizol, rho_unizol, area_m2,
  alphaIn = ALPHA.inside, alphaOut = ALPHA.outside,
  wayExecute = 0, inner = [0, 0], outer = [0, 0]
) {
  const h_mm = recommendedThicknessMmWithLambda(
    cIdx, zone, lambda_unizol,
    alphaIn, alphaOut, wayExecute, inner, outer
  );
  const h_m = h_mm / 1000;

  if (!Number.isFinite(rho_unizol) || rho_unizol <= 0) return 0;
  if (!Number.isFinite(area_m2)   || area_m2   <= 0) return 0;

  return round1(rho_unizol * h_m * area_m2);
}

/**
 * Масса по пользовательской толщине (кг).
 *
 * @param {number} rho_unizol   Плотность утеплителя Юнизол, кг/м³ (>0)
 * @param {number} area_m2      Площадь утепления, м² (>0)
 * @param {number} thickness_mm Пользовательская толщина, мм (>0)
 * @returns {number} Масса, кг (1 знак после запятой)
 */
export function customMassKgWithRho(rho_unizol, area_m2, thickness_mm) {
  const h_m = Number(thickness_mm) / 1000;
  if (!Number.isFinite(rho_unizol) || rho_unizol <= 0) return 0;
  if (!Number.isFinite(area_m2)   || area_m2   <= 0) return 0;
  if (!Number.isFinite(h_m)       || h_m       <= 0) return 0;
  return round1(rho_unizol * h_m * area_m2);
}
