import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface Photo {
  thumb: string;
  srcSet: string;
  sizes: string;
  full: string;
  width: number;
  height: number;
  alt: string;
  links?: { href: string; label: string }[];
}

/** Пикселей в секунду */
const SPEED = 40;

/** Медленно двигает ленту. В ней две копии фото: дойдя до второй, незаметно возвращаемся к первой. */
function useLoop(on: boolean) {
  const strip = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => { if (on) setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches); }, [on]);

  useEffect(() => {
    const el = strip.current;
    if (!on || !el) return;
    const mouse = matchMedia('(hover: hover)').matches;
    let frame = 0, last = 0, pos = el.scrollLeft, holdUntil = 0, touching = false;

    function step(now: number) {
      frame = requestAnimationFrame(step);
      const dt = Math.min(now - last, 100);
      last = now;
      if (touching) return;
      // Листали пальцем или трекпадом: продолжаем с нового места, но не сразу
      if (Math.abs(el!.scrollLeft - pos) > 2) { pos = el!.scrollLeft; holdUntil = now + 1500; }
      const paused = !playing || now < holdUntil || (mouse && el!.matches(':hover')) || el!.querySelector(':focus-visible') || document.querySelector('dialog[open]');
      const loop = (el!.children[el!.children.length / 2] as HTMLElement).offsetLeft - (el!.children[0] as HTMLElement).offsetLeft;
      const next = (paused ? pos : pos + SPEED * dt / 1000);
      const wrapped = next >= loop ? next - loop : next < 1 ? next + loop : next;
      if (wrapped !== pos) { pos = wrapped; el!.scrollLeft = pos; }
    }
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(step); }
    });
    const down = () => { touching = true; };
    const up = () => { touching = false; };
    seen.observe(el);
    el.addEventListener('touchstart', down, { passive: true });
    el.addEventListener('touchend', up);
    el.addEventListener('touchcancel', up);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      el.removeEventListener('touchstart', down);
      el.removeEventListener('touchend', up);
      el.removeEventListener('touchcancel', up);
    };
  }, [on, playing]);

  return { strip, playing, toggle: () => setPlaying((p) => !p) };
}

export default function Gallery({ photos, lead = false, strip = false, captions = false }: {
  photos: Photo[];
  lead?: boolean;
  /** Бесконечная лента вместо сетки */
  strip?: boolean;
  captions?: boolean;
}) {
  const loop = useLoop(strip);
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
      <div ref={loop.strip} className={strip ? 'gallery-strip' : lead ? 'gallery gallery-lead' : 'gallery'}>
        {(strip ? [...photos, ...photos] : photos).map((p, n) => {
          const copy = n >= photos.length;
          const thumbnail = <img src={p.thumb} srcSet={p.srcSet} sizes={p.sizes} width={strip ? p.width : 480} height={strip ? p.height : 360} alt={copy ? '' : p.alt} loading="lazy" />;
          return captions && !strip ? (
            <figure className="gallery-caption" key={n}>
              <a className="gallery-photo-link" href={p.full} aria-label={`Открыть фото: ${p.alt}`} onClick={(event) => {
                if (!dialog.current || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                setIndex(n);
                dialog.current.showModal();
              }}>{thumbnail}</a>
              <figcaption>{p.alt}
                {p.links && p.links.length > 0 && <span className="gallery-caption-links">{p.links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}</span>}
              </figcaption>
            </figure>
          ) : (
            <button key={n} type="button" aria-label={`Открыть фото: ${p.alt}`} aria-hidden={copy || undefined} tabIndex={copy ? -1 : undefined}
              onClick={() => { setIndex(n % photos.length); dialog.current?.showModal(); }}>
              {thumbnail}
            </button>
          );
        })}
      </div>
      {strip && (
        <button type="button" className="strip-toggle" onClick={loop.toggle}>
          <svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor" aria-hidden="true"><path d={loop.playing ? 'M2 1h3v10H2zM7 1h3v10H7z' : 'M2 1l9 5-9 5z'} /></svg>
          {loop.playing ? 'Остановить' : 'Запустить'}
        </button>
      )}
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
