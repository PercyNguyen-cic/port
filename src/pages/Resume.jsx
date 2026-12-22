import { RevealLines } from '../components/motion/RevealLines';
import { ScrambleText } from '../components/motion/ScrambleText';

const PDF = '/media/percy-nguyen-resume.pdf';

const EXPERIENCE = [
  {
    role: 'Visual Designer & Illustrator',
    org: '“Void God” collectible card game, independent studio, United States',
    when: 'Sept 2026 to present',
    points: [
      'Concept art for characters, UI elements and printable card layouts, working with the card designers and project leads.',
      'Work to milestone schedules and keep clean files the team can build from.',
    ],
  },
  {
    role: 'Freelance Commission Artist',
    org: 'Self-employed, Ontario',
    when: 'May 2021 to present',
    points: [
      'Designed and delivered 300+ commissions at $75 to $375 a piece: animatics, fully rendered art, comics, GIFs, stickers and emojis, marketed on social media.',
      'Run an art network with 60,000+ TikTok followers and 2 million likes.',
      'Sell prints, physical art and merchandise at large events; work installed at Bell High School.',
      'Created and launched a 10-part video course teaching artists marketing, portfolio protection and running their own storefront.',
    ],
  },
  {
    role: 'Marketing & Design Intern',
    org: 'One Mount Group (Vingroup & Techcombank ecosystem), Hanoi',
    when: 'July to Sept 2025',
    points: [
      'Designed stickers and art for 30+ members of the workforce, each showing their personality, for an overseas event, in a week.',
      'Made social posts, email newsletters, banners, story posts and flyers, and worked with a 4+ person creative team on storyboards and an ongoing mascot design.',
    ],
  },
  {
    role: 'Motion Graphics Artist',
    org: 'Craig Cardiff Studio, Ontario',
    when: 'Aug 2024 to Aug 2025',
    points: [
      'Edited promotional videos and lyric visuals for several album releases as Song Collab Studio.',
      'Managed upload schedules and production data in Excel, and mentored newcomers to the team.',
    ],
  },
  {
    role: 'Art & Design Instructor',
    org: 'Art Teaching Center (Hai Xuan), Hanoi',
    when: 'May 2020 to Dec 2022',
    points: [
      'Co-taught weekly classes of up to 30 students in watercolour and digital media.',
      'Made lesson guides and speedpaint demos on anatomy and colour theory, and handled progress tracking and parent communication.',
    ],
  },
];

const PROJECTS = [
  {
    role: 'Designer & Visual Communications',
    org: 'College of Humanities website, Carleton University',
    when: 'Sept to Dec 2025',
    points: [
      'Met with the people who run the College’s websites, then presented information layout and cognitive load theory to a non-technical audience to explain the improvements, in a team of four.',
    ],
  },
];

const SKILLS = [
  ['Design & layout', 'Photoshop, Illustrator, InDesign, Clip Studio Paint, Canva, CapCut'],
  ['Video & motion', 'Premiere Pro, After Effects'],
  ['3D', 'Autodesk Maya'],
  ['UI/UX & prototyping', 'Figma, HTML/CSS, JavaScript, accessibility (UX for older adults)'],
  ['Operations', 'Excel, PowerPoint, Word, Notion, Google Workspace, Gumroad'],
];

function Entries({ items }) {
  return (
    <ol className="cv-list">
      {items.map((e) => (
        <li key={e.role + e.when} className="cv-item">
          <p className="cv-when">{e.when}</p>
          <div>
            <h3 className="cv-role">{e.role}</h3>
            <p className="cv-org">{e.org}</p>
            <ul className="cv-points">
              {e.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function Resume() {
  return (
    <>
      <section className="page-head container">
        <RevealLines as="h1" className="page-title" immediate>
          Resume
        </RevealLines>
        <p className="page-lede">
          Illustrator, designer and third-year Interactive Multimedia &amp; Design student at Carleton University. Available for
          12 months from January 2027.
        </p>
        <a className="button cv-download" href={PDF} download="Phong-Percy-Nguyen-Resume-2026.pdf">
          <ScrambleText text="Download the PDF" onView={false} duration={0.5} />
        </a>
      </section>

      <div className="container cv">
        <section className="cv-sec" aria-labelledby="cv-exp">
          <h2 id="cv-exp" className="cv-h">Experience</h2>
          <Entries items={EXPERIENCE} />
        </section>
        <section className="cv-sec" aria-labelledby="cv-proj">
          <h2 id="cv-proj" className="cv-h">Applied projects</h2>
          <Entries items={PROJECTS} />
        </section>
        <section className="cv-sec" aria-labelledby="cv-edu">
          <h2 id="cv-edu" className="cv-h">Education</h2>
          <ol className="cv-list">
            <li className="cv-item">
              <p className="cv-when">Aug 2024 to Apr 2029 (expected)</p>
              <div>
                <h3 className="cv-role">Bachelor of Information Technology</h3>
                <p className="cv-org">Interactive Multimedia &amp; Design, Carleton University, Ottawa. Third-year standing.</p>
              </div>
            </li>
          </ol>
        </section>
        <section className="cv-sec" aria-labelledby="cv-skills">
          <h2 id="cv-skills" className="cv-h">Skills</h2>
          <dl className="cv-skills">
            {SKILLS.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="cv-sec" aria-labelledby="cv-else">
          <h2 id="cv-else" className="cv-h">Also</h2>
          <ul className="cv-points cv-also">
            <li>Member of BITSoc at Carleton.</li>
            <li>Directed studies on more accessible UX design for older adults.</li>
            <li>Proposals for independent webtoon creation and adaptations.</li>
            <li>Volunteer at thrift and clothing stores across Canada.</li>
          </ul>
        </section>
      </div>
    </>
  );
}
