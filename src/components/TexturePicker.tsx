import { useState } from 'react';

export interface TextureView { id: string; name: string; thumb: string; full: string; fullColored?: string }

export default function TexturePicker({ items }: { items: TextureView[] }) {
  const [current, setCurrent] = useState(items[0]);
  const [colored, setColored] = useState(false);
  const showColored = colored && current.fullColored;

  return (
    <div className="picker">
      <figure>
        <img src={showColored ? current.fullColored : current.full} width={720} height={720} alt={`Фактура «${current.name}»${showColored ? ', цветная' : ''}`} />
        <figcaption>
          <strong><a href={`/faktury/${current.id}/`}>{current.name}</a></strong>
          {current.fullColored && (
            <label className="check"><input type="checkbox" checked={colored} onChange={(e) => setColored(e.target.checked)} />Показать цветную</label>
          )}
        </figcaption>
      </figure>
      <div className="picker-list">
        {items.map((t) => (
          <button key={t.id} type="button" aria-pressed={t.id === current.id} onClick={() => setCurrent(t)}>
            <img src={t.thumb} width={200} height={200} alt="" loading="lazy" /><span>{t.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
