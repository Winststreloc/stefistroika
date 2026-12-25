import { useState } from 'react';

export interface TextureView { id: string; name: string; size?: string; thumb: string; full: string }

export default function TexturePicker({ items }: { items: TextureView[] }) {
  const [current, setCurrent] = useState(items[0]);

  return (
    <div className="picker">
      <figure>
        <img src={current.full} width={960} height={720} alt={`Термопанель «${current.name}», визуализация`} />
        <figcaption>
          <strong><a href={`/faktury/${current.id}/`}>{current.name}</a></strong>
          <small>{current.size && `Панель ${current.size}. `}Визуализация по фото фактуры</small>
        </figcaption>
      </figure>
      <div className="picker-list">
        {items.map((t) => (
          <button key={t.id} type="button" aria-pressed={t.id === current.id} onClick={() => setCurrent(t)}>
            <img src={t.thumb} width={320} height={240} alt="" loading="lazy" /><span>{t.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
