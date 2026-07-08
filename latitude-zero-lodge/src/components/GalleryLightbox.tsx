import { useEffect, useState, useCallback } from "react";

type Shot = { src: string; alt: string };

export default function GalleryLightbox({ shots }: { shots: Shot[] }) {
  const [idx, setIdx] = useState<number | null>(null);
  const open = idx !== null;

  const close = useCallback(() => setIdx(null), []);
  const move = useCallback(
    (d: number) => setIdx((i) => (i === null ? i : (i + d + shots.length) % shots.length)),
    [shots.length]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close, move]);

  return (
    <>
      <div className="gallery-grid">
        {shots.map((s, i) => (
          <button key={i} className="gallery-cell" onClick={() => setIdx(i)}
            aria-label={`View photo: ${s.alt}`}>
            <img src={s.src} alt={s.alt} loading={i < 3 ? "eager" : "lazy"} />
          </button>
        ))}
      </div>

      {open && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={close}>
          <button className="lightbox__btn lightbox__close" onClick={close} aria-label="Close">×</button>
          <button className="lightbox__btn lightbox__prev" onClick={(e) => { e.stopPropagation(); move(-1); }} aria-label="Previous">‹</button>
          <figure className="lightbox__fig" onClick={(e) => e.stopPropagation()}>
            <img src={shots[idx!].src} alt={shots[idx!].alt} />
            <figcaption>{shots[idx!].alt}</figcaption>
          </figure>
          <button className="lightbox__btn lightbox__next" onClick={(e) => { e.stopPropagation(); move(1); }} aria-label="Next">›</button>
        </div>
      )}

      <style>{`
        .gallery-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.9rem; }
        .gallery-cell { padding: 0; border: 0; cursor: pointer; background: var(--color-surface); border-radius: 14px; overflow: hidden; aspect-ratio: 4/3; }
        .gallery-cell img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s var(--ease); }
        .gallery-cell:hover img { transform: scale(1.06); }
        .gallery-cell:nth-child(6n+1) { grid-column: span 2; aspect-ratio: 16/9; }
        @media (max-width: 720px) { .gallery-grid { grid-template-columns: repeat(2, 1fr); } .gallery-cell:nth-child(6n+1) { grid-column: span 2; } }
        @media (max-width: 460px) { .gallery-grid { grid-template-columns: 1fr; } .gallery-cell, .gallery-cell:nth-child(6n+1) { grid-column: span 1; aspect-ratio: 4/3; } }
        .lightbox { position: fixed; inset: 0; z-index: 100; background: rgba(1,20,24,0.92); display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
        .lightbox__fig { margin: 0; max-width: min(1000px, 92vw); max-height: 88vh; display: flex; flex-direction: column; gap: 0.6rem; }
        .lightbox__fig img { max-height: 78vh; width: auto; max-width: 100%; margin-inline: auto; border-radius: 8px; box-shadow: 0 20px 60px rgba(0,0,0,0.5); }
        .lightbox__fig figcaption { color: rgba(253,248,239,0.85); text-align: center; font-size: 0.9rem; }
        .lightbox__btn { position: absolute; background: rgba(253,248,239,0.12); color: #fff; border: 0; width: 48px; height: 48px; border-radius: 999px; font-size: 1.8rem; line-height: 1; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background 0.2s; }
        .lightbox__btn:hover { background: rgba(238,155,0,0.9); color: #3a2600; }
        .lightbox__close { top: 1.2rem; right: 1.2rem; }
        .lightbox__prev { left: 1rem; top: 50%; transform: translateY(-50%); }
        .lightbox__next { right: 1rem; top: 50%; transform: translateY(-50%); }
      `}</style>
    </>
  );
}
