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
    text: 'Turnarounds, outfits, poses and expressions for your character, all on one sheet.',
    example: { ...art('vera-1'), title: 'Vera', note: 'Reference sheet' },
  },
  {
    name: 'Complete artwork with background',
    price: 125,
    text: 'A finished illustration with a full painted scene behind your character.',
    example: { ...art('helmet-and-sword'), title: 'Complete artwork', note: 'With background' },
  },
  {
    name: 'One character, full colour',
    price: 50,
    text: 'A single character in full colour with shading.',
    example: { ...art('lilac'), title: 'One character', note: 'Full colour and shading' },
  },
];
const examples = RATES.map((r) => r.example);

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
          {RATES.map((r, i) => (
            <li key={r.name} className="rate">
              <div className="rate-copy">
                <p className="rate-price">
                  {r.from && <span className="rate-from">From</span>}${r.price}
                  <span className="rate-cur"> USD</span>
                </p>
                <h2 className="rate-name">{r.name}</h2>
                <p className="rate-text">{r.text}</p>
              </div>
              <div className="rate-art">
                <Artwork item={r.example} group={examples} index={i} sizes="(min-width: 900px) 45vw, 100vw" caption={false} />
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
