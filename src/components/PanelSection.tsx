import { useId } from 'react';
import { insulations, thicknesses, type InsulationId, type Thickness } from '../data/catalog';

/** Пикселей на миллиметр: утеплитель и плитка нарисованы в масштабе, стена условно */
const S = 1.3;
const WALL = 58;
const FACE = 20 * S;
const H = 232;
/** Место под шкалу толщин */
const SCALE = 44;
const LABEL_X = 228;

/** Рельеф лицевого слоя: ряд 75 мм, плитка 20 мм, в шве тоньше */
const relief = (() => {
  const joint = 14 * S, row = 75 * S;
  let d = `M0 0H${FACE}`;
  for (let y = row * 0.6; y < H; y += row) d += `V${y - 5}L${joint} ${y - 2}V${y + 5}L${FACE} ${y + 8}`;
  return `${d}V${H}H0Z`;
})();

export default function PanelSection({ insulation, thickness, colored }: { insulation: InsulationId; thickness: Thickness; colored: boolean }) {
  const name = insulations.find((i) => i.id === insulation)!.name;
  const width = thickness * S;
  // На странице два разреза (для телефона и для широкого экрана), id узоров не должны совпадать
  const id = useId();
  return (
    <figure className="panel-section">
      <svg viewBox={`0 0 340 ${H + SCALE}`} role="img" aria-label={`Разрез: стена дома, ${name.toLowerCase()} ${thickness / 10} см, ${colored ? 'цветной ' : ''}лицевой слой бетона около 2 см`}>
        <defs>
          <pattern id={`${id}wall`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V9" stroke="#a79ca3" strokeWidth="2" /></pattern>
          <pattern id={`${id}penoplast`} width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#f4f5f3" /><path d="M3 0a3 3 0 1 0 .01 0M9 6a3 3 0 1 0 .01 0" fill="none" stroke="#c9cdca" /></pattern>
          <pattern id={`${id}penopleks`} width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#ea8a4e" /><path d="M1 2h1M5 6h1M6 1h1M2 5h1" stroke="#c96a30" /></pattern>
          <pattern id={`${id}kamennaya-vata`} width="26" height="10" patternUnits="userSpaceOnUse"><rect width="26" height="10" fill="#b7a261" /><path d="M0 3q6.5-4 13 0t13 0M0 8q6.5 3 13 0t13 0" fill="none" stroke="#8c783d" /></pattern>
          <pattern id={`${id}face`} width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#8f8f89" /><path d="M1 1h1M4 5h1M5 2h1" stroke="#66665f" /></pattern>
        </defs>
        <rect width={WALL} height={H} fill="#ddd6da" /><rect width={WALL} height={H} fill={`url(#${id}wall)`} />
        <path className="sec-line" d={`M${WALL} 187H${LABEL_X - 6}`} />
        <rect className="sec-insulation" x={WALL} height={H} style={{ width }} fill={`url(#${id}${insulation})`} stroke="#6a5b64" />
        <g className="sec-face" style={{ transform: `translateX(${WALL + width}px)` }}>
          <path d={relief} fill={`url(#${id}face)`} stroke="#4c4c47" />
          <path className="sec-color" d={relief} style={{ opacity: colored ? 1 : 0 }} />
          <circle cx={FACE / 2} cy="187" r="4" />
        </g>
        <path className="sec-line" d={`M${WALL / 2} 40H${LABEL_X - 6}M${WALL + 16} 112H${LABEL_X - 6}`} />
        <circle cx={WALL / 2} cy="40" r="4" /><circle cx={WALL + 16} cy="112" r="4" />
        <text x={LABEL_X} y="45">Стена дома</text>
        <text x={LABEL_X} y="108">{name}</text><text className="sec-size" x={LABEL_X} y="128">{thickness / 10} см</text>
        <text x={LABEL_X} y="183">Бетон</text><text className="sec-size" x={LABEL_X} y="203">около 2 см</text>
        {thicknesses.map((t) => {
          const x = WALL + t * S;
          return (
            <g key={t} className={t === thickness ? 'sec-tick sec-tick-on' : 'sec-tick'}>
              {t > thickness && <path className="sec-ghost" d={`M${x} 0V${H}`} />}
              <path d={`M${x} ${H + 6}v12`} />
              <text x={x} y={H + 36} textAnchor="middle">{t / 10}</text>
            </g>
          );
        })}
        <path className="sec-line" d={`M${WALL} ${H + 12}h${100 * S}M${WALL} ${H + 6}v12`} />
        <path className="sec-measure" d={`M${WALL} ${H + 12}h${100 * S}`} style={{ strokeDashoffset: (100 - thickness) * S }} strokeDasharray={100 * S} />
        <text x={LABEL_X} y={H + 36}>см утеплителя</text>
      </svg>
      <figcaption>Утеплитель и плитка в масштабе</figcaption>
    </figure>
  );
}
