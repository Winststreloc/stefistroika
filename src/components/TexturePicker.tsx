import { useState } from 'react';

export interface TextureView { id: string; name: string; size: string; image?: { thumb: string; full: string } }

export default function TexturePicker({ items }: { items: TextureView[] }) {
  const [current, setCurrent] = useState(items[0]);

  return (
    <div className="picker">
      <figure>
        {current.image ? <img src={current.image.full} width={960} height={720} alt={`Термопанель «${current.name}»`} /> : (
          <div className="picker-no-photo"><span>Внешний вид фактуры уточняйте при заказе</span></div>
        )}
        <figcaption>
          <strong><a href={`/faktury/${current.id}/`}>{current.name}</a></strong>
          <small>Панель {current.size}</small>
        </figcaption>
      </figure>
      <div className="picker-list">
        {items.map((t) => (
          <button key={t.id} type="button" aria-pressed={t.id === current.id} onClick={() => setCurrent(t)}>
            {t.image ? <img src={t.image.thumb} width={320} height={240} alt="" loading="lazy" /> : <span className="picker-no-photo">Фото уточняйте</span>}<span>{t.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
