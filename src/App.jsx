import { useState, useEffect } from "react";
import Header from './Header';

import { UNIZOL_METHODS } from "./config/unizol";                  // методы нанесения Юнизола (λ, ρ, подписи) в виде массива объектов -  [{ key, label, density, lambda }, {...}, {...}]
import { ALPHA } from "./config/alpha";                            // нормативные αв/αн в виде объекта - {αв, αн}
import { RREQ } from "./config/rreq";                              // требуемые сопротивления по зонам/конструкциям в виде массива массивов - [ [ Rстена , Rкровля, Rчердак ], [...] ]
import { INSIDE_LAYERS, OUTSIDE_LAYERS } from "./config/layers";   // справочники внутренних/наружных слоёв, каждый в виде массива объектов - [{ key, label, lambda, u }, {...}, ...]

// Утилиты: фильтрация разрешённых методов и форматирование даты/времени.
import { getAllowedMethods } from "./lib/getAllowedMethods";
import { fmtDateTime } from "./lib/date";

import {
  recommendedThicknessMmWithLambda,
  recommendedMassKgWithLambda,
  customMassKgWithRho,
} from "./domain/formulas";

/* ---------- Простой модальный компонент ---------- */
function Modal({ open, onClose, children, title }) {              // Компонент принимает: флаг показа, обработчик закрытия, содержимое и заголовок
  if (!open) return null;                                         // Если не нужно показывать — рендерим ничего
  return (
    <div style={{                                                 // Затемняющий фон на весь экран
      position: "fixed", 
      inset: 0, 
      background: "rgba(0,0,0,0.4)",
      display: "flex", 
      alignItems: "center", 
      justifyContent: "center", 
      zIndex: 9999
    }}>
      <div style={{                                               // Белая карточка по центру
        background: "#fff", 
        borderRadius: 12, 
        padding: 16, 
        width: "min(900px, 96vw)",
        maxHeight: "90vh", 
        overflow: "auto", 
        boxShadow: "0 10px 30px rgba(0,0,0,0.2)"
      }}>
        <div style={{                                             // Шапка модалки: заголовок + кнопка закрыть
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center", 
          marginBottom: 8 
        }}>   
          <h3 style={{ margin: 0 }}>{title}</h3>                  {/* Заголовок модалки */}
          <button onClick={onClose}>Закрыть</button>              {/* Кнопка закрытия */}
        </div>
        {children}                                                {/* Основное содержимое модалки */}
      </div>
    </div>
  );
}


/* ==============================================================================================================================================   */

/* ---------------------------------------------- Главный компонент ------------------------------------------------------------------------------ */

/* ==============================================================================================================================================   */





export default function App() {

  /* --- Глобальные входы --- */
  const [zoneIndex, setZoneIndex] = useState(0);                   // одна зона на весь расчёт / изначально 1-ая зона (индекс 0)



  /* --- Флаги конструкций --- */
  const [wallEnabled, setWallEnabled]   = useState(false);         // изначально флаги конструкций false, т.е. изначально конструктивы не выбраны
  const [roofEnabled, setRoofEnabled]   = useState(false);
  const [atticEnabled, setAtticEnabled] = useState(false);



  /* --- Списки методов по конструкциям  --- */
  const wallMethods  = getAllowedMethods(0);                       // Массив разрешенных объектов методов для стены - [ { idx, key, label, density, lambda }, ... ]
  const roofMethods  = getAllowedMethods(1);
  const atticMethods = getAllowedMethods(2);
  console.log(wallMethods);



  /* --- Параметры СТЕНЫ --- */
  const [wallMethodIdx, setWallMethodIdx] = useState(() => wallMethods[0]?.idx ?? 1);    // Глобальный индекс выбранного метода Юнизола ( для стены - 1 или 2 ) из UNIZOL_METHODS (unizol.js)
  const [wallArea, setWallArea] = useState(1);
  const [wallThicknessMode, setWallThicknessMode] = useState("dbn");                     // "dbn" | "custom"   Режим толщины: "dbn" (по норме) или "custom" (пользовательская)
  const [wallCustomThick, setWallCustomThick] = useState(0);                             // Пользовательская толщина, мм (если режим "custom")
  const [wallLayersMode, setWallLayersMode] = useState("simple");                        // Режим расчёта стены: "simple" (без слоёв) | "withLayers" (с учётом слоёв)
  const [insideIndex, setInsideIndex] = useState(0);                                     // Индекс выбранного внутреннего слоя (из INSIDE_LAYERS)
  const [outsideIndex, setOutsideIndex] = useState(0);                                   // Индекс выбранного наружного слоя (из OUTSIDE_LAYERS)




  /* --- Параметры КРОВЛИ --- */
  const [roofMethodIdx, setRoofMethodIdx] = useState(() => roofMethods[0]?.idx ?? 1);
  const [roofArea, setRoofArea] = useState(1);
  const [roofThicknessMode, setRoofThicknessMode] = useState("dbn"); // "dbn" | "custom"
  const [roofCustomThick, setRoofCustomThick] = useState(0);



  /* --- Параметры ЧЕРДАКА --- */
  const [atticMethodIdx, setAtticMethodIdx] = useState(() => atticMethods[0]?.idx ?? 0);
  const [atticArea, setAtticArea] = useState(1);
  const [atticThicknessMode, setAtticThicknessMode] = useState("dbn"); // "dbn" | "custom"
  const [atticCustomThick, setAtticCustomThick] = useState(0);




  /* --- Поп-апы --- */
  const [resultsOpen, setResultsOpen] = useState(false);                                        // Показать/скрыть модалку результатов
  const [archiveOpen, setArchiveOpen] = useState(false);                                        // Показать/скрыть модалку архива
  const [lastResult, setLastResult] = useState(null);                                           // Объект с последним расчётом для показа в модалке





  /* --- Валидация выбранных методов, если списки изменились --- */
  useEffect(() => {
    if (wallMethods.length && !wallMethods.some(m => m.idx === wallMethodIdx)) {
      setWallMethodIdx(wallMethods[0].idx);                                                     // Если текущий метод недоступен — взять первый доступный
    }
  }, [wallMethods, wallMethodIdx]);                                                             // Запускается при изменении списка или выбранного индекса



  useEffect(() => {
    if (roofMethods.length && !roofMethods.some(m => m.idx === roofMethodIdx)) {
      setRoofMethodIdx(roofMethods[0].idx);
    }
  }, [roofMethods, roofMethodIdx]);




  useEffect(() => {
    if (atticMethods.length && !atticMethods.some(m => m.idx === atticMethodIdx)) {
      setAtticMethodIdx(atticMethods[0].idx);
    }
  }, [atticMethods, atticMethodIdx]);





  
  /* ==================================================    Кнопка «Рассчитать»: основной обработчик     =================================================================


     Собирает все входные параметры, вызывает формулы, формирует результат,
     сохраняет запись в LocalStorage и открывает модалку результатов. */

  const onCalculate = () => {

    const alphaIn = ALPHA.inside;
    const alphaOut = ALPHA.outside;

    const results = {};                                                                                          // Здесь будут результаты по стене/кровле/чердаку

    // Внутренняя утилита для расчёта ОДНОЙ конструкции.

    const calcOne = (cIdx, methodIdx, area, thicknessMode, customThick, withLayers, innerIdx, outerIdx) => {
      const method = UNIZOL_METHODS[methodIdx];                                                                  // Берём выбранный метод Юнизола по глобальному индексу
      if (!method) return null;                                                                                  // Если по какой-то причине метода нет — пропускаем
      const { lambda, density: rho } = method;                                                                   // λ (Вт/м·К) и ρ (кг/м³)


      // Слои учитываем ТОЛЬКО для стены и ТОЛЬКО если withLayers = true.

      const inner = (cIdx === 0 && withLayers)
        ? [INSIDE_LAYERS[innerIdx]?.lambda ?? 0, INSIDE_LAYERS[innerIdx]?.u ?? 0]                                 // [λ, t] внутреннего слоя
        : [0, 0];
      const outer = (cIdx === 0 && withLayers)
        ? [OUTSIDE_LAYERS[outerIdx]?.lambda ?? 0, OUTSIDE_LAYERS[outerIdx]?.u ?? 0]                               // [λ, t] наружного слоя
        : [0, 0];

      let h_mm, mass_kg;                                                                                          // Локальные переменные для толщины и массы

      if (thicknessMode === "dbn") {                                                                              // Если режим: «по норме (ДБН)»
        h_mm = recommendedThicknessMmWithLambda(                                                                  // Считаем рекомендуемую толщину Юнизола (мм)
          cIdx, zoneIndex, lambda, alphaIn, alphaOut,
          (cIdx === 0 && withLayers) ? 1 : 0,                                                                     // Учитывать слои = 1 только для стены с withLayers
          inner, outer
        );
        mass_kg = recommendedMassKgWithLambda(
          cIdx, zoneIndex, lambda, rho, area, alphaIn, alphaOut,
          (cIdx === 0 && withLayers) ? 1 : 0,
          inner, outer
        );
      } else {                                                                                                    // Иначе: пользовательская толщина
        h_mm = Math.round(Number(customThick) || 0);                                                              // Округляем миллиметры до целого
        mass_kg = customMassKgWithRho(rho, area, h_mm);                                                           // Масса по пользовательской толщине
      }

      return {                                                                                                    // Возвращаем «пакет» данных по конструкции
        methodLabel: method.label,                                                                                // Читабельное название метода
        lambda,                                                                                                   // λ Юнизола
        rho,                                                                                                      // ρ Юнизола
        area_m2: area,                                                                                            // Площадь, м²
        thickness_mm: h_mm,                                                                                       // Итоговая толщина, мм
        mass_kg,                                                                                                  // Итоговая масса, кг
        layers: (cIdx === 0 && withLayers)                                                                        // Инфо о слоях (если они учитывались)
          ? {
              inside: INSIDE_LAYERS[innerIdx]?.label,
              outside: OUTSIDE_LAYERS[outerIdx]?.label
            }
          : null,
        thicknessMode                                                                                             // Какой режим для расчета толщины использован
      };
    };


    // По флагам включённости вызываем расчёт для каждой конструкции.

    if (wallEnabled) {
      results.wall = calcOne(
        0, wallMethodIdx, Number(wallArea), wallThicknessMode, wallCustomThick,
        wallLayersMode === "withLayers", insideIndex, outsideIndex
      );
    }
    if (roofEnabled) {
      results.roof = calcOne(
        1, roofMethodIdx, Number(roofArea), roofThicknessMode, roofCustomThick,
        false, 0, 0                                                                              // Слои для кровли не учитываем
      );
    }
    if (atticEnabled) {
      results.attic = calcOne(
        2, atticMethodIdx, Number(atticArea), atticThicknessMode, atticCustomThick,
        false, 0, 0                                                                              // Слои для чердака не учитываем
      );
    }

    // Считаем суммарную массу по всем включённым конструкциям.

    const totalMass =
      (results.wall?.mass_kg || 0) +
      (results.roof?.mass_kg || 0) +
      (results.attic?.mass_kg || 0);


    // Готовим запись результата для архива и поп-апа.

    const payload = {
      timestamp: fmtDateTime(),                                                                    // Человекочитаемая дата/время
      zoneIndex,                                                                                   // Какая зона выбрана
      inputs: {                                                                                    // Снимок всех входов пользователя
        wall: wallEnabled ? {
          methodIdx: wallMethodIdx, area: Number(wallArea),
          thicknessMode: wallThicknessMode, customThick: Number(wallCustomThick),
          layersMode: wallLayersMode, insideIndex, outsideIndex
        } : null,
        roof: roofEnabled ? {
          methodIdx: roofMethodIdx, area: Number(roofArea),
          thicknessMode: roofThicknessMode, customThick: Number(roofCustomThick)
        } : null,
        attic: atticEnabled ? {
          methodIdx: atticMethodIdx, area: Number(atticArea),
          thicknessMode: atticThicknessMode, customThick: Number(atticCustomThick)
        } : null,
      },
      results: {                                                                                   // Собственно результаты расчёта
        ...results,
        total: { mass_kg: Math.round(totalMass * 10) / 10 }                                        // Итого масса, округляем до 0.1 кг
      }
    };



    // Сохранение в LS (архив + порядковый номер)
    // === Сохранение в LocalStorage: выдаём новый id и записываем в архив ===

    let id = 0;
    try {
      const prevOrder = JSON.parse(localStorage.getItem("ucalc.order") || "0");                   // Читаем прошлый порядковый номер
      id = prevOrder + 1;
      localStorage.setItem("ucalc.order", JSON.stringify(id));                                    // Сохраняем новый порядковый номер
    } catch {}                                                                                    // Мягко игнорируем ошибки доступа к LS

    try {
      const archive = JSON.parse(localStorage.getItem("ucalc.archive") || "[]");                  // Читаем массив архива
      archive.push({ id, ...payload });                                                           // Добавляем новую запись
      localStorage.setItem("ucalc.archive", JSON.stringify(archive));                             // Сохраняем обратно
    } catch {}

    

    setLastResult({ id, ...payload });                                                            // Запоминаем последний расчёт для показа
    setResultsOpen(true);                                                                         // Открываем модалку результатов


  };



  // Открыть модалку архива

  const onOpenArchive = () => setArchiveOpen(true);

  // Очистить архив (удаляем ключи из LocalStorage и закрываем модалку)

  const onClearArchive = () => {
    localStorage.removeItem("ucalc.archive");
    localStorage.removeItem("ucalc.order");
    setArchiveOpen(false);
  };




  /* ============================================================      UI      ============================================================================================ */


  return (
    <>
    <Header />
    <div style={{                                                                                // Контейнер страницы
      maxWidth: 1000, 
      margin: "24px auto", 
      padding: "0 16px", 
      fontFamily: "sans-serif" 
    }}>
      <h1>Калькулятор Юнизол — расчёт по кнопке</h1>

      {/* Глобальная зона и действия */}

      {/* Верхняя панель: выбор зоны и управляющие кнопки */}
      <div style={{ 
        display: "flex", 
        gap: 12, 
        alignItems: "center", 
        flexWrap: "wrap", 
        marginBottom: 12 
      }}>
        <div>
          <label>Температурная зона:&nbsp;</label>
          <select value={zoneIndex} onChange={e => setZoneIndex(Number(e.target.value))}>
            {RREQ.map((_, z) => (                                                               // Строим список опций «Зона 1», «Зона 2», ...
              <option key={z} value={z}>Зона {z + 1}</option>
            ))}
          </select>
        </div>
        <button onClick={onCalculate} style={{ padding: "8px 16px" }}>Рассчитать</button>       {/* Запуск расчёта */}
        <button onClick={onOpenArchive}>Показать архив</button>                                 {/* Открыть архив */}
        <button onClick={onClearArchive} style={{ color: "#b00" }}>Очистить архив</button>    {/* Очистить архив */}
      </div>

      {/* СТЕНА */}
      <fieldset style={{ borderRadius: 12, padding: 12 }}>
        <legend><strong>Конструкция 1: Стена</strong></legend>
        <label>
          <input 
            type="checkbox" 
            checked={wallEnabled} 
            onChange={e => setWallEnabled(e.target.checked)}                                    // Включить/выключить учёт стены в расчёте
          />    
          &nbsp;Учитывать стену в расчёте
        </label>

        {wallEnabled && (                                                                       // Поля активируются только если стена участвует
          <div style={{ 
              display: "grid", 
              gridTemplateColumns: "1fr 1fr 1fr", 
              gap: 12, 
              marginTop: 8 }}>
          <div>
              <label>Метод нанесения</label><br />
              <select value={wallMethodIdx} onChange={e => setWallMethodIdx(Number(e.target.value))}>
                {wallMethods.map(m => (                                                                 // Опции берём из getAllowedMethods(0)
                  <option key={m.key} value={m.idx}>{m.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label>Площадь, м²</label><br />
              <input type="number" value={wallArea} onChange={e => setWallArea(Number(e.target.value))} />
            </div>
            <div>
              <label>Задание толщины</label><br />
              <select value={wallThicknessMode} onChange={e => setWallThicknessMode(e.target.value)}>
                <option value="dbn">По ДБН (расчётная)</option>
                <option value="custom">Пользовательская</option>
              </select>
              {wallThicknessMode === "custom" && (                                                            // Если пользовательская — ввод миллиметров
                <>
                  <br />
                  <input 
                    style={{marginTop:"10px"}}
                    type="number" 
                    value={wallCustomThick} 
                    onChange={e => setWallCustomThick(Number(e.target.value))} />
                  <span>&nbsp;мм</span>
                </>
              )}
            </div>

            <div>
              <label>Режим расчёта</label><br />
              <select value={wallLayersMode} onChange={e => setWallLayersMode(e.target.value)}>
                <option value="simple">Упрощённый (без слоёв)</option>
                <option value="withLayers">С учётом ограждающих слоёв</option>
              </select>
            </div>

            {wallLayersMode === "withLayers" && (                                                              // Если учитывать слои — показываем выбор материалов
              <>
                <div>
                  <label>Внутренний материал</label><br />
                  <select value={insideIndex} onChange={e => setInsideIndex(Number(e.target.value))}>
                    {INSIDE_LAYERS.map((m, i) => (                                                             // Список внутренних слоёв (λ, t фиксированы)
                      <option key={m.key} value={i}>{m.label}</option>
                    ))}
                  </select>
                  <div style={{ fontSize: 12, opacity: 0.7 }}>
                    λ = {INSIDE_LAYERS[insideIndex]?.lambda}, t = {INSIDE_LAYERS[insideIndex]?.u} м
                  </div>
                </div>
                <div>
                  <label>Наружный материал</label><br />
                  <select value={outsideIndex} onChange={e => setOutsideIndex(Number(e.target.value))}>
                    {OUTSIDE_LAYERS.map((m, i) => (                                                              // Список наружных слоёв (λ, t фиксированы)
                      <option key={m.key} value={i}>{m.label}</option>
                    ))}
                  </select>
                  <div style={{ fontSize: 12, opacity: 0.7 }}>
                    λ = {OUTSIDE_LAYERS[outsideIndex]?.lambda}, t = {OUTSIDE_LAYERS[outsideIndex]?.u} м
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </fieldset>

      {/* КРОВЛЯ */}
      <fieldset style={{ borderRadius: 12, padding: 12 }}>
        <legend><strong>Конструкция 2: Кровля</strong></legend>
        <label>
          <input type="checkbox" checked={roofEnabled} onChange={e => setRoofEnabled(e.target.checked)} />
          &nbsp;Учитывать кровлю в расчёте
        </label>

        {roofEnabled && (                                                                                              // Поля активны только если кровля участвует
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginTop: 8 }}>
            <div>
              <label>Метод нанесения</label><br />
              <select value={roofMethodIdx} onChange={e => setRoofMethodIdx(Number(e.target.value))}>
                {roofMethods.map(m => (
                  <option key={m.key} value={m.idx}>{m.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label>Площадь, м²</label><br />
              <input type="number" value={roofArea} onChange={e => setRoofArea(Number(e.target.value))} />
            </div>
            <div>
              <label>Задание толщины</label><br />
              <select value={roofThicknessMode} onChange={e => setRoofThicknessMode(e.target.value)}>
                <option value="dbn">По ДБН (расчётная)</option>
                <option value="custom">Пользовательская</option>
              </select>
              {roofThicknessMode === "custom" && (                                                                        // Пользовательская толщина (мм)
                <>
                  <br />
                  <input type="number" value={roofCustomThick} onChange={e => setRoofCustomThick(Number(e.target.value))} />
                  <span>&nbsp;мм</span>
                </>
              )}
            </div>
          </div>
        )}
      </fieldset>

      {/* ЧЕРДАК */}
      <fieldset style={{ borderRadius: 12, padding: 12 }}>
        <legend><strong>Конструкция 3: Чердак</strong></legend>
        <label>
          <input type="checkbox" checked={atticEnabled} onChange={e => setAtticEnabled(e.target.checked)}                  // Включить/выключить учёт чердака
        />       
          &nbsp;Учитывать чердак в расчёте
        </label>

        {atticEnabled && (                                                                                                 // Поля активны только если чердак участвует
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginTop: 8 }}>
            <div>
              <label>Метод нанесения</label><br />
              <select value={atticMethodIdx} onChange={e => setAtticMethodIdx(Number(e.target.value))}>
                {atticMethods.map(m => (
                  <option key={m.key} value={m.idx}>{m.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label>Площадь, м²</label><br />
              <input 
                type="number" 
                value={atticArea} 
                onChange={e => setAtticArea(Number(e.target.value))} 
              />
            </div>
            <div>
              <label>Задание толщины</label><br />
              <select value={atticThicknessMode} onChange={e => setAtticThicknessMode(e.target.value)}>
                <option value="dbn">По ДБН (расчётная)</option>
                <option value="custom">Пользовательская</option>
              </select>
              {atticThicknessMode === "custom" && (
                <>
                  <br />
                  <input 
                    type="number" 
                    value={atticCustomThick} 
                    onChange={e => setAtticCustomThick(Number(e.target.value))} />
                  <span>&nbsp;мм</span>
                </>
              )}
            </div>
          </div>
        )}
      </fieldset>

      {/* Поп-ап РЕЗУЛЬТАТА */}
      <Modal open={resultsOpen} onClose={() => setResultsOpen(false)} title="Результаты расчёта">
        {!lastResult ? (                                                                                      // Если результата нет — защитный случай
          <div>Нет данных</div> 
        ) : (
          <div>
            <div style={{ marginBottom: 8, opacity: 0.7 }}>
              Расчёт #{lastResult.id} от {lastResult.timestamp} • Зона {zoneIndex + 1}
            </div>

            {lastResult.results.wall && (                                                                      // Карточка стены
              <div style={{ border: "1px solid #eee", borderRadius: 8, padding: 8, marginBottom: 8 }}>
                <strong>Стена</strong><br />
                Метод: {lastResult.results.wall.methodLabel}<br />
                Толщина: <b>{lastResult.results.wall.thickness_mm}</b> мм<br />
                Масса: <b>{lastResult.results.wall.mass_kg}</b> кг на {lastResult.results.wall.area_m2} м²<br />
                {lastResult.results.wall.layers && (                                                                      // Показываем слои, если были
                  <div style={{ fontSize: 12, opacity: 0.8 }}>
                    Слои: внутри — {lastResult.results.wall.layers.inside}; снаружи — {lastResult.results.wall.layers.outside}
                  </div>
                )}
              </div>
            )}

            {lastResult.results.roof && (                                                                       // Карточка кровли
              <div style={{ border: "1px solid #eee", borderRadius: 8, padding: 8, marginBottom: 8 }}>
                <strong>Кровля</strong><br />
                Метод: {lastResult.results.roof.methodLabel}<br />
                Толщина: <b>{lastResult.results.roof.thickness_mm}</b> мм<br />
                Масса: <b>{lastResult.results.roof.mass_kg}</b> кг на {lastResult.results.roof.area_m2} м²
              </div>
            )}

            {lastResult.results.attic && (                                                                       // Карточка чердака
              <div style={{ border: "1px solid #eee", borderRadius: 8, padding: 8, marginBottom: 8 }}>
                <strong>Чердак</strong><br />
                Метод: {lastResult.results.attic.methodLabel}<br />
                Толщина: <b>{lastResult.results.attic.thickness_mm}</b> мм<br />
                Масса: <b>{lastResult.results.attic.mass_kg}</b> кг на {lastResult.results.attic.area_m2} м²
              </div>
            )}

            <div style={{ padding: 8, background: "#fafafa", borderRadius: 8 }}>
              Итого масса: <b>{lastResult.results.total.mass_kg}</b> кг
            </div>
          </div>
        )}
      </Modal>

      {/* Поп-ап АРХИВА */}
      <Modal open={archiveOpen} onClose={() => setArchiveOpen(false)} title="Архив расчётов">
        {(() => {                                                                                       // Немедленно выполняемая функция — чтобы можно было писать return
          let archive = [];
          try { archive = JSON.parse(localStorage.getItem("ucalc.archive") || "[]"); } catch {}         // Читаем архив
          if (!archive.length) return <div>Архив пуст.</div>;                                            // Если пуст — показываем сообщение
          return (                                                                                       // Иначе показываем список карточек архива
            <div style={{ display: "grid", gap: 10 }}>
              {archive.map(rec => (
                <div key={rec.id} style={{ border: "1px solid #eee", borderRadius: 8, padding: 8 }}>
                  <div style={{ marginBottom: 6, opacity: 0.7 }}>
                    #{rec.id} • {rec.timestamp} • Зона {rec.zoneIndex + 1}
                  </div>
                  {rec.results.wall && (
                    <div>
                      <strong>Стена:</strong> t={rec.results.wall.thickness_mm} мм; m={rec.results.wall.mass_kg} кг; S={rec.results.wall.area_m2} м²
                    </div>
                  )}
                  {rec.results.roof && (
                    <div>
                      <strong>Кровля:</strong> t={rec.results.roof.thickness_mm} мм; m={rec.results.roof.mass_kg} кг; S={rec.results.roof.area_m2} м²
                    </div>
                  )}
                  {rec.results.attic && (
                    <div>
                      <strong>Чердак:</strong> t={rec.results.attic.thickness_mm} мм; m={rec.results.attic.mass_kg} кг; S={rec.results.attic.area_m2} м²
                    </div>
                  )}
                  <div style={{ marginTop: 6, fontWeight: "bold" }}>
                    Итого: {rec.results.total.mass_kg} кг
                  </div>
                </div>
              ))}
            </div>
          );
        })()}
      </Modal>
    </div>
    </>
  );
}
