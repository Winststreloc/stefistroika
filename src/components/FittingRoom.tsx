import { useEffect, useState, type CSSProperties } from 'react';
import { setOutfit, useOutfit, type Outfit } from '../lib/outfit';

/** Фрагмент фактуры, который повторяется по стене. Размеры в метрах. */
export interface Tile { id: string; name: string; url: string; thumb: string; width: number; height: number }

/** Во что одет дом, пока посетитель ничего не выбрал */
const defaults: Outfit = { wall: 'kladka-koroed', base: 'vyvetrennyj-slanec' };

const cloth = (t: Tile): CSSProperties => ({
  backgroundImage: `url(${t.url})`,
  backgroundSize: `calc(${t.width} * var(--m)) calc(${t.height} * var(--m))`,
});

/** Слой облицовки: новая фактура поднимается рядами поверх старой, как при монтаже. */
function Cladding({ tile, className }: { tile: Tile; className: string }) {
  const [shown, setShown] = useState<{ now: Tile; before?: Tile }>({ now: tile });

  useEffect(() => {
    if (tile.id === shown.now.id) return;
    let live = true;
    const image = new Image();
    image.src = tile.url;
    const swap = () => { if (live) setShown((s) => ({ now: tile, before: s.now })); };
    image.decode().then(swap, swap);
    return () => { live = false; };
  }, [tile, shown.now.id]);

  return (
    <div className={`cladding ${className}`}>
      {shown.before && <div style={cloth(shown.before)} />}
      <div key={shown.now.id} className={shown.before && 'mounting'} style={cloth(shown.now)} />
    </div>
  );
}

function Swatches({ legend, name, tiles, value, onPick }: {
  legend: string; name: string; tiles: Tile[]; value: Tile; onPick: (id: string) => void;
}) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="swatches">
        {tiles.map((t) => (
          <label key={t.id} title={t.name} onPointerEnter={() => { new Image().src = t.url; }}>
            <input type="radio" name={name} checked={t.id === value.id} onChange={() => onPick(t.id)} aria-label={t.name} />
            <span style={{ backgroundImage: `url(${t.thumb})` }} />
          </label>
        ))}
      </div>
      <a className="swatch-name" href={`/faktury/${value.id}/`}>{value.name}</a>
    </fieldset>
  );
}

/** Размеры окна и двери в сантиметрах. Свет падает слева сверху, как на фото фактур. */
const HouseWindow = () => (
  <svg className="fac-window" viewBox="0 0 150 150" aria-hidden="true">
    <path d="M150 8 158 16V178H2L-6 158H150Z" fill="#1c1018" opacity=".34" />
    <path d="M0 0H150V150H0Z" fill="#f1f1ee" />
    <path d="M9 9H141V146H9Z" fill="#d3d4d0" />
    <path d="M9 9H141L133 19H18V146H9Z" fill="#8d8d8b" />
    <path d="M18 19H141V146H18Z" fill="#f7f7f5" />
    <path d="M25 26H76V139H25ZM83 26H134V139H83Z" fill="url(#glass)" />
    <path d="M25 26H76V32H31V139H25ZM83 26H134V32H89V139H83Z" fill="#0e171c" opacity=".5" />
    <path d="M44 139 76 74V112L62 139ZM96 139 134 60V84L107 139Z" fill="#fff" opacity=".1" />
    <path d="M-7 150H157V158H-7Z" fill="#fafaf8" />
    <path d="M-7 156H157V158H-7Z" fill="#b9bab6" />
    <defs><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#5f7782" /><stop offset=".55" stopColor="#2f414a" /><stop offset="1" stopColor="#223038" /></linearGradient></defs>
  </svg>
);

const HouseDoor = () => (
  <svg className="fac-door" viewBox="0 0 110 270" aria-hidden="true">
    <path d="M110 8 118 16V215H110Z" fill="#1c1018" opacity=".34" />
    <path d="M0 0H110V215H0Z" fill="#f1f1ee" />
    <path d="M8 8H102V215H8Z" fill="#2c061d" />
    <path d="M15 17H102V215H15Z" fill="#4d0c33" />
    <path d="M26 30H91V96H26ZM26 112H91V198H26Z" fill="#5f1a43" />
    <path d="M26 30H91V34H30V96H26ZM26 112H91V116H30V198H26Z" fill="#2c061d" />
    <path d="M92 104H96V122H92Z" fill="#e9e9e5" />
    <path d="M-20 215H130V270H-20Z" fill="#a9aaa5" />
    <path d="M-20 215H130V220H-20ZM-20 233H130V238H-20ZM-20 251H130V256H-20Z" fill="#dcddd8" />
    <path d="M-20 220H130V224H-20ZM-20 238H130V242H-20ZM-20 256H130V260H-20Z" fill="#7d7e7a" />
  </svg>
);

export default function FittingRoom({ tiles }: { tiles: Tile[] }) {
  const chosen = useOutfit();
  const find = (part: keyof Outfit) => tiles.find((t) => t.id === (chosen[part] || defaults[part])) ?? tiles[0];
  const wall = find('wall');
  const base = find('base');

  return (
    <>
      <div className="facade" role="img" aria-label={`Фасад дома: стена «${wall.name}», цоколь «${base.name}»`}>
        <Cladding tile={wall} className="fac-wall" />
        <Cladding tile={base} className="fac-base" />
        <div className="fac-eave" /><div className="fac-ledge" /><div className="fac-ground" />
        <div className="fac-openings wrap"><HouseWindow /><HouseDoor /></div>
      </div>
      <div className="wrap">
        <div className="fitting-panel">
          <h2>Примерьте фасад</h2>
          <div className="fitting-parts">
            <Swatches legend="Стена" name="fit-wall" tiles={tiles} value={wall} onPick={(id) => setOutfit({ wall: id })} />
            <Swatches legend="Цоколь" name="fit-base" tiles={tiles} value={base} onPick={(id) => setOutfit({ base: id })} />
          </div>
          <a className="btn" href="#raschet" onClick={() => setOutfit({ wall: wall.id, base: base.id })}>Рассчитать этот фасад</a>
          <p className="hint">Визуализация по фото фактур. Панели из серого бетона под покраску или цветные. <a href="/katalog/">Весь каталог</a></p>
        </div>
      </div>
    </>
  );
}
