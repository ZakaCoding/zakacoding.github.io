import { useRef, useState } from 'react';
import { GALLERY } from './content';

const WRAP = 932;

// Straight frames scattered like prints on a desk. With a mouse or pen they can
// be dragged anywhere and stay there until the page reloads; on a phone the
// strip scrolls sideways instead.
export function Gallery() {
  const [offsets, setOffsets] = useState(() => GALLERY.map(() => ({ x: 0, y: 0 })));
  const [order, setOrder] = useState(() => GALLERY.map((_, index) => index));
  const [dragging, setDragging] = useState(-1);
  const drag = useRef(null);

  const onPointerDown = (event, index) => {
    if (event.pointerType === 'touch' || event.button !== 0) return;
    if (!window.matchMedia('(min-width: 900px)').matches) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { index, x: event.clientX, y: event.clientY, from: offsets[index] };
    setDragging(index);
    setOrder((current) => [...current.filter((item) => item !== index), index]);
  };

  const onPointerMove = (event) => {
    const active = drag.current;
    if (!active) return;
    const next = { x: active.from.x + event.clientX - active.x, y: active.from.y + event.clientY - active.y };
    setOffsets((current) => current.map((offset, index) => (index === active.index ? next : offset)));
  };

  const onPointerUp = () => {
    drag.current = null;
    setDragging(-1);
  };

  return (
    <div className="gallery" aria-label="Photos">
      {GALLERY.map((photo, index) => (
        <div
          key={photo.alt}
          className={`frame${dragging === index ? ' is-dragging' : ''}${photo.fit === 'contain' ? ' is-object' : ''}`}
          style={{
            '--x': `${(photo.x / WRAP) * 100}%`,
            '--y': `${photo.y}px`,
            '--w': `${(photo.w / WRAP) * 100}%`,
            '--h': `${photo.h}px`,
            '--ratio': `${photo.w} / ${photo.h}`,
            '--dx': `${offsets[index].x}px`,
            '--dy': `${offsets[index].y}px`,
            zIndex: order.indexOf(index) + 1,
          }}
          onPointerDown={(event) => onPointerDown(event, index)}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <img src={photo.src} alt={photo.alt} loading="lazy" draggable="false" />
        </div>
      ))}
    </div>
  );
}
