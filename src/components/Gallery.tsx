import { useRef, useState, type KeyboardEvent } from 'react';

export interface Photo { thumb: string; full: string; width: number; height: number; alt: string }

export default function Gallery({ photos, lead = false }: { photos: Photo[]; lead?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const photo = index === null ? null : photos[index];
  const move = (step: number) => setIndex((i) => ((i ?? 0) + step + photos.length) % photos.length);

  function onKey(e: KeyboardEvent) {
    if (e.key === 'ArrowRight') move(1);
    if (e.key === 'ArrowLeft') move(-1);
  }

  return (
    <>
      <div className={lead ? 'gallery gallery-lead' : 'gallery'}>
        {photos.map((p, i) => (
          <button key={p.full} type="button" aria-label={`Открыть фото: ${p.alt}`} onClick={() => { setIndex(i); dialog.current?.showModal(); }}>
            <img src={p.thumb} width={480} height={360} alt={p.alt} loading="lazy" />
          </button>
        ))}
      </div>
      <dialog ref={dialog} className="lightbox" aria-label="Просмотр фото" onKeyDown={onKey} onClose={() => setIndex(null)}
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}>
        {photo && <img src={photo.full} width={photo.width} height={photo.height} alt={photo.alt} />}
        <div className="lightbox-bar">
          <button type="button" onClick={() => move(-1)}>Назад</button>
          <span>{(index ?? 0) + 1} из {photos.length}</span>
          <button type="button" onClick={() => move(1)}>Вперёд</button>
          <button type="button" onClick={() => dialog.current?.close()}>Закрыть</button>
        </div>
      </dialog>
    </>
  );
}
