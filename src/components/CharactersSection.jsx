import { useRef } from 'react';
import { RevealLines } from './motion/RevealLines';
import { ScrambleText } from './motion/ScrambleText';
import { Artwork } from './Artwork';
import { AsciiPeek } from './fx/AsciiPeek';
import { characters, sheetsAll } from '../data/works';
import { useLenis } from '../providers/SmoothScroll';

/**
 * Every character and all their sheets: a row of names (hover one for a preview, click to
 * jump), then each character's sheets stacked under a sticky vertical name.
 */
export function CharactersSection() {
  const lenis = useLenis();
  const index = useRef(null);
  const jump = (e, id) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (lenis) lenis.scrollTo(target, { offset: -80 });
    else target.scrollIntoView();
  };

  return (
    <section id="characters" className="characters" aria-labelledby="chars-title">
      <div className="container chars-head">
        <div className="section-head">
          <RevealLines as="h2" id="chars-title" className="section-title">
            Characters
          </RevealLines>
          <p className="section-note">
            Turnarounds, outfits, poses and expressions for five characters. Click any sheet to read it at full resolution.
          </p>
        </div>
        <ul ref={index} className="char-index" aria-label="Jump to a character">
          {characters.map((c) => (
            <li key={c.id}>
              <a href={`#${c.id}`} onClick={(e) => jump(e, c.id)} data-peek={c.art[0].src} data-peek-ratio={c.art[0].ratio}>
                <ScrambleText text={c.name} />
                <span className="char-count">{c.sheets.length === 1 ? '1 sheet' : `${c.sheets.length} sheets`}</span>
              </a>
            </li>
          ))}
        </ul>
        <AsciiPeek scopeRef={index} />
      </div>

      {characters.map((c) => (
        <section key={c.id} id={c.id} className="char container" aria-label={c.name}>
          <div className="char-name">
            <ScrambleText as="h3" text={c.name} className="char-name-text" duration={1} />
          </div>
          <div className="char-sheets">
            {c.art.map((a) => {
              const item = sheetsAll.find((s) => s.slug === a.slug);
              return (
                <Artwork
                  key={a.slug}
                  item={item}
                  group={sheetsAll}
                  index={sheetsAll.indexOf(item)}
                  sizes="(min-width: 900px) 85vw, 100vw"
                  caption={false}
                />
              );
            })}
          </div>
        </section>
      ))}
    </section>
  );
}
