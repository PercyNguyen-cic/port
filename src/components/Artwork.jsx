import { useRef, useState } from 'react';
import { useLightbox } from './Lightbox';
import { InkReveal } from './motion/InkReveal';
import { gsap } from '../lib/gsap';
import { useGsapContext } from '../hooks/useGsapContext';

/**
 * One piece: never cropped (its box takes the image's own aspect ratio), opens the
 * full-size viewer on click. It "develops" the first time it scrolls into view. With
 * `reveal`, it starts under a sheet of paper that the visitor washes away, then dries.
 */
export function Artwork({ item, group, index, sizes = '50vw', reveal = false, caption = true, eager = false, className = '' }) {
  const openLightbox = useLightbox();
  const ref = useRef(null);
  const imgRef = useRef(null);
  const [veiled, setVeiled] = useState(reveal);
  const [drying, setDrying] = useState(false);
  const zoomSrc = item.full; // the loupe reads detail from the full-resolution original

  useGsapContext(
    ({ motion }) => {
      if (!motion || reveal || eager) return;
      gsap.from(imgRef.current, {
        filter: 'blur(14px) saturate(0.1) brightness(1.25)',
        scale: 1.035,
        duration: 1.4,
        ease: 'power2.out',
        clearProps: 'filter,scale',
        scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
      });
    },
    [],
    ref
  );

  return (
    <figure ref={ref} className={`art ${className}`} style={{ '--r': item.ratio, '--c': item.color }}>
      <div className={`art-frame${drying ? ' is-drying' : ''}`}>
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
            data-zoom={zoomSrc}
          />
        </button>
        {veiled && (
          <InkReveal
            onRevealed={() => {
              setVeiled(false);
              setDrying(true);
              setTimeout(() => setDrying(false), 2200);
            }}
          />
        )}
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
