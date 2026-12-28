import { useEffect, useState } from 'react';
import { colorExtra, insulations, price, textures, thicknesses, type InsulationId, type Thickness } from '../data/catalog';
import { estimate, parseNumber, variantSelection, wallArea } from '../lib/calc';
import LeadForm from './LeadForm';
import PanelSection from './PanelSection';

const rub = new Intl.NumberFormat('ru-RU');

export default function Calculator({ initialInsulation = 'penoplast', initialTexture = '', initialThickness = 50, initialArea = 120, selectFromUrl = false }: {
  initialInsulation?: InsulationId;
  initialTexture?: string;
  initialThickness?: Thickness;
  initialArea?: number;
  selectFromUrl?: boolean;
}) {
  const [mode, setMode] = useState<'area' | 'house'>('area');
  const [areaText, setAreaText] = useState(String(initialArea));
  const [house, setHouse] = useState({ length: '10', width: '8', height: '3', openings: '15' });
  const [insulation, setInsulation] = useState<InsulationId>(initialInsulation);
  const [thickness, setThickness] = useState<Thickness>(initialThickness);
  const [colored, setColored] = useState(false);
  const [texture, setTexture] = useState(initialTexture);

  useEffect(() => {
    if (!selectFromUrl) return;
    const selected = variantSelection(location.search);
    if (selected.insulation) setInsulation(selected.insulation);
    if (selected.thickness) setThickness(selected.thickness);
  }, [selectFromUrl]);

  const area = mode === 'area' ? parseNumber(areaText) : wallArea({
    length: parseNumber(house.length), width: parseNumber(house.width),
    height: parseNumber(house.height), openings: parseNumber(house.openings),
  });
  const result = estimate({ area, insulation, thickness, colored });
  const name = insulations.find((i) => i.id === insulation)!.name;
  const details = area
    ? `${rub.format(area)} м², ${name} ${thickness / 10} см, ${colored ? 'цветная' : 'серая'}, ${texture || 'фактура не выбрана'}, от ${rub.format(result.total)} руб`
    : undefined;

  /** Цена варианта с учётом остального выбора */
  const cost = (i: InsulationId, t: Thickness) => price(i, t) + (colored ? colorExtra : 0);

  return (
    <div className="calc">
      <div className="calc-inputs">
        <fieldset>
          <legend>Площадь фасада</legend>
          <div className="segments">
            <label><input type="radio" name="mode" checked={mode === 'area'} onChange={() => setMode('area')} /><span>Знаю площадь</span></label>
            <label><input type="radio" name="mode" checked={mode === 'house'} onChange={() => setMode('house')} /><span>По размерам дома</span></label>
          </div>
          {mode === 'area' ? (
            <label className="num">Площадь, м²<input inputMode="decimal" value={areaText} onChange={(e) => setAreaText(e.target.value)} /></label>
          ) : (
            <>
              <div className="nums">
                {([['length', 'Длина, м'], ['width', 'Ширина, м'], ['height', 'Высота стен, м'], ['openings', 'Окна и двери, м²']] as const).map(([key, label]) => (
                  <label className="num" key={key}>{label}<input inputMode="decimal" value={house[key]} onChange={(e) => setHouse({ ...house, [key]: e.target.value })} /></label>
                ))}
              </div>
              <p className="hint">Фронтоны не учтены. Точную площадь посчитаем на бесплатном замере.</p>
            </>
          )}
        </fieldset>
        <label className="num texture">Фактура (на цену не влияет)
          <select value={texture} onChange={(e) => setTexture(e.target.value)}>
            <option value="">Пока не выбрал</option>
            {textures.map((t) => <option key={t.id}>{t.name}</option>)}
          </select>
        </label>
        <fieldset>
          <legend>Утеплитель</legend>
          <div className="options">
            {insulations.map((i) => (
              <label key={i.id}><input type="radio" name="insulation" checked={insulation === i.id} onChange={() => setInsulation(i.id)} />{i.name}<span>{cost(i.id, thickness)} руб/м²</span></label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Толщина</legend>
          <div className="segments">
            {thicknesses.map((t) => (
              <label key={t}><input type="radio" name="thickness" checked={thickness === t} onChange={() => setThickness(t)} /><span>{t / 10} см<small>{cost(insulation, t)} руб/м²</small></span></label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Цвет панели</legend>
          <div className="segments">
            <label><input type="radio" name="color" checked={!colored} onChange={() => setColored(false)} /><span>Серая<small>под покраску</small></span></label>
            <label><input type="radio" name="color" checked={colored} onChange={() => setColored(true)} /><span>Цветная<small>+{colorExtra} руб/м²</small></span></label>
          </div>
        </fieldset>
      </div>
      <PanelSection insulation={insulation} thickness={thickness} colored={colored} />
      <div className="calc-price" aria-live="polite">
        {area > 0 ? (
          <>
            <p className="calc-label">Панели на {rub.format(area)} м²</p>
            <p className="calc-total">от {rub.format(result.total)} руб</p>
            <p className="calc-per">{result.perMeter} руб/м²</p>
          </>
        ) : <p className="calc-label">Укажите размеры, и мы покажем цену.</p>}
      </div>
      <div className="calc-order">
        <p className="hint">{colored ? 'Без монтажа' : 'Без покраски и монтажа'}{area > 0 && `, ${result.delivery}`}. Точную цену назовём после замера.</p>
        <LeadForm details={details} button="Получить точный расчёт" />
      </div>
    </div>
  );
}
