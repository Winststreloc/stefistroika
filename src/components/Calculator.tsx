import { useState } from 'react';
import { colorExtra, insulations, textures, thicknesses, type InsulationId, type Thickness } from '../data/catalog';
import { estimate, parseNumber, wallArea } from '../lib/calc';
import { setOutfit, useOutfit } from '../lib/outfit';
import type { Tile } from './FittingRoom';
import LeadForm from './LeadForm';
import PanelSection from './PanelSection';

const rub = new Intl.NumberFormat('ru-RU');

export default function Calculator({ initialInsulation = 'penoplast', initialTexture = '', tiles }: {
  initialInsulation?: InsulationId;
  initialTexture?: string;
  /** Есть примерка на странице: фактуры стены и цоколя берём из неё */
  tiles?: Tile[];
}) {
  const [mode, setMode] = useState<'area' | 'house'>('area');
  const [areaText, setAreaText] = useState('120');
  const [house, setHouse] = useState({ length: '10', width: '8', height: '3', openings: '15' });
  const [insulation, setInsulation] = useState<InsulationId>(initialInsulation);
  const [thickness, setThickness] = useState<Thickness>(50);
  const [colored, setColored] = useState(false);
  const [texture, setTexture] = useState(initialTexture);
  const outfit = useOutfit();

  const area = mode === 'area' ? parseNumber(areaText) : wallArea({
    length: parseNumber(house.length), width: parseNumber(house.width),
    height: parseNumber(house.height), openings: parseNumber(house.openings),
  });
  const result = estimate({ area, insulation, thickness, colored });
  const name = insulations.find((i) => i.id === insulation)!.name;
  const chosen = tiles
    ? ([['стена', outfit.wall], ['цоколь', outfit.base]] as const)
      .flatMap(([part, id]) => { const t = tiles.find((x) => x.id === id); return t ? [`${part}: ${t.name}`] : []; }).join(', ')
    : texture;
  const details = area
    ? `${rub.format(area)} м², ${name} ${thickness / 10} см, ${colored ? 'цветная' : 'серая'}, ${chosen || 'фактура не выбрана'}, от ${rub.format(result.total)} руб`
    : undefined;

  const section = <PanelSection insulation={insulation} thickness={thickness} colored={colored} />;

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
        <fieldset>
          <legend>Утеплитель</legend>
          <div className="segments">
            {insulations.map((i) => (
              <label key={i.id}><input type="radio" name="insulation" checked={insulation === i.id} onChange={() => setInsulation(i.id)} /><span>{i.name}</span></label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Толщина</legend>
          <div className="segments">
            {thicknesses.map((t) => (
              <label key={t}><input type="radio" name="thickness" checked={thickness === t} onChange={() => setThickness(t)} /><span>{t / 10} см</span></label>
            ))}
          </div>
          {section}
        </fieldset>
        <fieldset>
          <legend>Цвет панели</legend>
          <div className="segments">
            <label><input type="radio" name="color" checked={!colored} onChange={() => setColored(false)} /><span>Серая, под покраску</span></label>
            <label><input type="radio" name="color" checked={colored} onChange={() => setColored(true)} /><span>Цветная, +{colorExtra} руб/м²</span></label>
          </div>
        </fieldset>
        {tiles ? (
          <fieldset>
            <legend>Фактура (на цену не влияет)</legend>
            <div className="outfit">
              {([['wall', 'Стена'], ['base', 'Цоколь']] as const).map(([part, label]) => {
                const tile = tiles.find((t) => t.id === outfit[part]);
                return (
                  <label key={part}><b>{label}</b>
                    <span className="outfit-swatch" style={tile && { backgroundImage: `url(${tile.thumb})` }} />
                    <select value={outfit[part]} onChange={(e) => setOutfit({ [part]: e.target.value })}>
                      <option value="">Пока не выбрал</option>
                      {tiles.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ) : (
          <label className="num wide">Фактура (на цену не влияет)
            <select value={texture} onChange={(e) => setTexture(e.target.value)}>
              <option value="">Пока не выбрал</option>
              {textures.map((t) => <option key={t.id}>{t.name}</option>)}
            </select>
          </label>
        )}
      </div>
      <div className="calc-result">
        {section}
        <div className="calc-price" aria-live="polite">
          {area > 0 ? (
            <>
              <p className="calc-label">Панели на {rub.format(area)} м²</p>
              <p className="calc-total">от {rub.format(result.total)} руб</p>
              <p>от {result.perMeter} руб/м², {result.delivery}.</p>
            </>
          ) : <p className="calc-label">Укажите размеры, и мы покажем цену.</p>}
        </div>
        <p className="hint">{colored ? 'Без монтажа и доставки.' : 'Без покраски, монтажа и доставки.'} Точную цену назовём после замера.</p>
        <LeadForm details={details} button="Получить точный расчёт" />
      </div>
    </div>
  );
}
