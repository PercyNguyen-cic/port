import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useLightbox } from './Lightbox';
import { InkReveal } from './motion/InkReveal';
import { prefersReducedMotion } from '../lib/gsap';

const KaidaScene = lazy(() => import('../webgl/KaidaScene'));

/**
 * One piece: never cropped (its box takes the image's own aspect ratio), opens the
 * full-size viewer on click. With `reveal`, it starts under a sheet of paper that the
 * visitor washes away. A `live` piece (Kaida) plays its animated layers over the still.
 */
export function Artwork({ item, group, index, sizes = '50vw', reveal = false, caption = true, eager = false, className = '' }) {
  const openLightbox = useLightbox();
  const ref = useRef(null);
  const imgRef = useRef(null);
  const [veiled, setVeiled] = useState(reveal);
  const [near, setNear] = useState(false);

  // A live piece loads its scene only once it is close to the screen.
  useEffect(() => {
    if (!item.live || prefersReducedMotion()) return undefined;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '600px 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [item.live]);

  return (
    <figure ref={ref} className={`art${item.live ? ' art-live' : ''} ${className}`} style={{ '--r': item.ratio, '--c': item.color }}>
      <div className="art-frame">
        <button
          type="button"
          className="art-open"
          onClick={() => openLightbox(group || [item], index || 0, imgRef.current)}
          aria-label={item.title ? `View ${item.title} full size` : 'View full size'}
          inert={veiled || undefined}
        >
          <img
            ref={imgRef}
            src={item.src}
            srcSet={item.srcset}
            sizes={sizes}
            width={item.w}
            height={item.h}
            alt={item.alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
          />
          {near && (
            <Suspense fallback={null}>
              <KaidaScene />
            </Suspense>
          )}
        </button>
        {veiled && <InkReveal onRevealed={() => setVeiled(false)} />}
      </div>
      {caption && (item.title || item.note) && (
        <figcaption>
          {item.title && <span className="art-title">{item.title}</span>}
          {item.note && <span className="art-note">{item.note}</span>}
        </figcaption>
      )}
    </figure>
  );
}
