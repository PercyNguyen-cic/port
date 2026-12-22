import { RevealLines } from '../components/motion/RevealLines';
import { ScrambleText } from '../components/motion/ScrambleText';
import { Artwork } from '../components/Artwork';
import { art, links } from '../data/works';

// Highest price first.
const RATES = [
  {
    name: 'Character reference sheet',
    price: 175,
    from: true,
    text: 'Two pages per commission, covering turnarounds, outfits, poses and expressions for your character.',
    examples: [
      { ...art('icarus-1'), title: 'Icarus', note: 'Reference sheet, page 1' },
      { ...art('icarus-2'), title: 'Icarus', note: 'Reference sheet, page 2' },
    ],
  },
  {
    name: 'Complete artwork with background',
    price: 125,
    text: 'A finished illustration with a full painted scene behind your character.',
    examples: [{ ...art('throne-knight'), title: 'Complete artwork', note: 'With background' }],
  },
  {
    name: 'One character, full colour',
    price: 50,
    text: 'A single character in full colour with shading.',
    examples: [{ ...art('ghost-masks'), title: 'Full colour', note: 'With shading' }],
  },
];
const examples = RATES.flatMap((r) => r.examples);

export default function Commissions() {
  return (
    <>
      <section className="page-head container">
        <RevealLines as="h1" className="page-title" immediate>
          Commissions
        </RevealLines>
        <p className="page-lede">
          I&rsquo;ve drawn more than 300 commissions since 2021. Prices are in US dollars and can vary with detail, so reach out
          and tell me what you have in mind.
        </p>
      </section>

      <section className="container" aria-label="Rates">
        <ul className="rates">
          {RATES.map((r) => (
            <li key={r.name} className="rate">
              <div className="rate-copy">
                <p className="rate-price">
                  {r.from && <span className="rate-from">From</span>}${r.price}
                  <span className="rate-cur"> USD</span>
                </p>
                <h2 className="rate-name">{r.name}</h2>
                <p className="rate-text">{r.text}</p>
              </div>
              <div className={`rate-art${r.examples.length > 1 ? ' is-pages' : ''}`}>
                {r.examples.map((ex) => (
                  <Artwork key={ex.slug} item={ex} group={examples} index={examples.indexOf(ex)} sizes="(min-width: 900px) 45vw, 100vw" caption={false} />
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="enquire container" aria-labelledby="enquire-title">
        <RevealLines as="h2" id="enquire-title" className="section-title">
          Reach out
        </RevealLines>
        <p className="page-lede">For inquiries, email me or send a message on Instagram.</p>
        <div className="enquire-links">
          <a className="button" href={`mailto:${links.email}?subject=Commission%20inquiry`}>
            <ScrambleText text="Email me" onView={false} duration={0.5} />
          </a>
          <a className="enquire-alt" href={links.instagram} target="_blank" rel="noopener">
            Message @ponka_pone on Instagram
          </a>
        </div>
      </section>
    </>
  );
}
