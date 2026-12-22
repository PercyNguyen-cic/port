import { useEffect, useRef } from 'react';
import { RevealLines } from '../components/motion/RevealLines';
import { STAGE, TITLE_LAYERS, GAME_URL } from '../data/lori';

const M = '/media/lori';

/** The game's title screen, rebuilt from its own layers so every clock and wave drifts like it does in the museum. */
function TitleScreen() {
  const wrap = useRef(null);
  // Phones see one screen at a time (like the game's one-screen view), starting on the middle one.
  useEffect(() => {
    const el = wrap.current;
    if (el.scrollWidth > el.clientWidth + 4) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);
  const pct = (v, of) => `${(v / of) * 100}%`;
  return (
    <figure className="lori-title-fig">
      <div ref={wrap} className="lori-title-wrap" tabIndex={0} aria-label="Title screen, scroll sideways to see all three screens">
        <div className="lori-title">
          <img
            className="lori-title-bg"
            src={`${M}/menu_background.webp`}
            srcSet={`${M}/menu_background-1440.webp 1440w, ${M}/menu_background.webp 2880w`}
            sizes="(max-width: 760px) 300vw, 100vw"
            width="2880"
            height="540"
            alt="Time Traveller Lori's title screen: Lori the beetle floats with a magnifying glass among melting clocks on swirling teal waves, beside a Play button and the line Carry forward tradition through art."
          />
          {TITLE_LAYERS.map((l) => (
            <img
              key={l.key}
              className={`lori-layer${l.pulse ? ' is-pulse' : ''}${l.key === 'menu_lori' ? ' lori-glow' : ''}`}
              src={`${M}/${l.key}.webp`}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              style={{
                left: pct(l.x, STAGE.w),
                top: pct(l.y, STAGE.h),
                width: pct(l.w, STAGE.w),
                '--dx': l.dx,
                '--dy': l.dy,
                '--rot': `${l.rot}deg`,
                '--secs': `${l.secs}s`,
                '--delay': `${l.delay}s`,
              }}
            />
          ))}
          <span className="lori-seam" style={{ left: '33.333%' }} aria-hidden="true" />
          <span className="lori-seam" style={{ left: '66.666%' }} aria-hidden="true" />
        </div>
      </div>
      <figcaption className="lori-cap">The title screen across all three screens. Each clock, wave and Lori himself drift on their own loop.</figcaption>
    </figure>
  );
}

const STEPS = [
  {
    name: 'Press Play',
    text: 'A clock spins up across all three screens and the whole table time-travels.',
    img: { src: `${M}/title-screen-2.webp`, w: 960, h: 540, alt: 'The middle screen of the title screen, with Lori and the Play button.' },
  },
  {
    name: 'Meet Lori',
    text: '“Bzzzt! Hi there, time-traveller! I am Lori, your beetle buddy!” He flies in, explains the trip, and asks the child to pick a tool: a stone-tipped arrow, a stone adze or a fishing spear.',
    img: { src: `${M}/lori.webp`, w: 640, h: 769, alt: 'Lori, a green beetle with spiral glasses, a blue cap and a green satchel, giving a thumbs up.' },
    cutout: true,
  },
  {
    name: 'Forage',
    text: 'The forest stretches over all three screens. The child runs along it to find a shaft, a point and a binding, choosing between two real materials for each, and Lori says what makes each one good.',
    img: { src: `${M}/forest-1440.webp`, w: 1440, h: 270, alt: 'A painted forest riverbed with stones, a stump and a red dogwood shrub, spread across three screens.' },
    wide: true,
  },
  {
    name: 'Build',
    text: 'Lori’s workshop has one station per screen. Tap the stone to chip it into a point, drag it onto the shaft, then rub the joint to wrap the binding on.',
    parts: true,
  },
  {
    name: 'Visit the museum',
    text: 'The finished tool goes on a pedestal with what it was used for, next to photos of the real thing. Then the child can build another, or the game resets for the next visitor.',
    img: { src: `${M}/arrow.webp`, w: 476, h: 402, alt: 'The finished stone-tipped arrow: a white ash shaft with a flaked stone point.' },
    cutout: true,
  },
];

const DECISIONS = [
  ['Made for running around', 'It is a one-player game on purpose. Every stage spreads across all three screens, so the child keeps moving from one end of the table to the other and burns off energy while they learn.'],
  ['Lori shows where to look', 'Lori always sits on the screen the child should be looking at, in the first spot that doesn’t cover anything they need to tap.'],
  ['Every choice teaches something', 'Each material has two real options, like red osier dogwood or white ash for the shaft. Picking one is the moment Lori explains why people chose it.'],
  ['Built for small hands', 'Big tap targets, even around tiny pebbles. Pieces fly back if you change your mind, and swapping is a single tap.'],
  ['Ready for any wall', 'Museums don’t always have three screens. One key switches between all three screens, a two-screen view that follows the action, and one screen at a time.'],
  ['Resets itself', 'If nobody touches it for a while, a “Still there?” countdown appears, then the game goes back to the title screen for the next family.'],
];

export default function Lori() {
  return (
    <div className="lori">
      <section className="page-head container">
        <RevealLines as="h1" className="page-title lori-name" immediate>
          Time Traveller Lori
        </RevealLines>
        <p className="page-lede">
          A touchscreen game for a children’s history museum. Lori, a time-travelling beetle, takes kids back to build Indigenous
          tools from the materials around them.
        </p>
        <dl className="lori-facts">
          <div><dt>Role</dt><dd>Concept, illustration, game design and development</dd></div>
          <div><dt>Format</dt><dd>Three 1080p touchscreens, 5760 × 1080</dd></div>
          <div><dt>One game</dt><dd>5 to 10 minutes</dd></div>
          <div><dt>Built with</dt><dd>React, TypeScript, Vite</dd></div>
        </dl>
      </section>

      <TitleScreen />

      <section className="lori-setup-sec container" aria-labelledby="setup-title">
        <div className="lori-two">
          <div>
            <RevealLines as="h2" id="setup-title" className="lori-h">
              Three screens around a table
            </RevealLines>
            <p className="lori-p">
              The screens stand in a half circle around a table, tilted up between 45 and 60 degrees.
              The whole game is one 5760-pixel-wide stage, and every scene uses all of it.
            </p>
          </div>
          <div className="lori-setup" aria-hidden="true">
            {[1, 2, 3].map((n) => (
              <img key={n} className={`lori-screen lori-screen-${n}`} src={`${M}/title-screen-${n}.webp`} width="960" height="540" alt="" loading="lazy" />
            ))}
          </div>
        </div>
      </section>

      <section className="lori-steps-sec container" aria-labelledby="steps-title">
        <RevealLines as="h2" id="steps-title" className="lori-h">
          How a visit goes
        </RevealLines>
        <ol className="lori-steps">
          {STEPS.map((s, i) => (
            <li key={s.name} className={`lori-step${s.wide ? ' is-wide' : ''}`}>
              <div className="lori-step-copy">
                <span className="lori-step-n">{i + 1}</span>
                <h3 className="lori-step-name">{s.name}</h3>
                <p className="lori-p">{s.text}</p>
              </div>
              <div className={`lori-step-art${s.cutout ? ' is-cutout' : ''}`}>
                {s.img && (
                  <img
                    className={s.cutout ? 'lori-glow' : undefined}
                    src={s.img.src}
                    width={s.img.w}
                    height={s.img.h}
                    alt={s.img.alt}
                    loading="lazy"
                    decoding="async"
                  />
                )}
                {s.parts && (
                  <div className="lori-parts">
                    <img className="lori-glow" src={`${M}/chert.webp`} width="88" height="101" alt="A chipped Onondaga chert point." loading="lazy" />
                    <img className="lori-glow" src={`${M}/dogwood.webp`} width="418" height="289" alt="A red osier dogwood shaft." loading="lazy" />
                    <img className="lori-glow" src={`${M}/rawhide.webp`} width="141" height="560" alt="A strip of wet rawhide for the binding." loading="lazy" />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="lori-decisions-sec container" aria-labelledby="dec-title">
        <RevealLines as="h2" id="dec-title" className="lori-h">
          Design decisions
        </RevealLines>
        <dl className="lori-decisions">
          {DECISIONS.map(([t, d]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd>{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="lori-test container" aria-labelledby="test-title">
        <div className="lori-two">
          <div>
            <RevealLines as="h2" id="test-title" className="lori-h">
              Playtesting
            </RevealLines>
            <p className="lori-p">
              About ten people played it, from classmates to friends online, including two staff from the Canadian Museum of
              History. Their feedback was positive.
            </p>
          </div>
          <img className="lori-head lori-glow" src={`${M}/lori-head.webp`} width="400" height="328" alt="" loading="lazy" />
        </div>
      </section>

      <section className="lori-play container" aria-labelledby="play-title">
        <h2 id="play-title" className="lori-h">Try it</h2>
        <p className="lori-p">
          It’s made for three screens side by side, so it’s best seen on the real setup. On a laptop, press Space to switch
          between three, two and one screen, and use the arrow keys to move between screens.
        </p>
        <a className="button lori-button" href={GAME_URL} target="_blank" rel="noopener">
          Open the game
        </a>
        <p className="lori-credit">Design, art and development by Phong (Percy) Nguyen, Interactive Multimedia &amp; Design, Carleton University.</p>
      </section>
    </div>
  );
}
