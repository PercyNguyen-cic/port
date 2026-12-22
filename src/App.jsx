import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { SmoothScroll, useLenis } from './providers/SmoothScroll';
import { LightboxProvider } from './components/Lightbox';
import { Header, Footer } from './components/Layout';
import { gsap, ScrollTrigger, prefersReducedMotion } from './lib/gsap';
import { whenReady } from './lib/motionStore';
import Home from './pages/Home';
import { PageInk } from './components/fx/PageInk';
import { Loader } from './components/fx/Loader';

const InkBackground = lazy(() => import('./webgl/InkBackground').then((m) => ({ default: m.InkBackground })));
const Lori = lazy(() => import('./pages/Lori'));
const Commissions = lazy(() => import('./pages/Commissions'));
const Resume = lazy(() => import('./pages/Resume'));
const Process = lazy(() => import('./pages/Process'));
const About = lazy(() => import('./pages/About'));

const TITLES = {
  '/': 'Percy Nguyen | Illustrator & Splash Artist',
  '/lori': 'Time Traveller Lori | Percy Nguyen',
  '/commissions': 'Commissions | Percy Nguyen',
  '/resume': 'Resume | Percy Nguyen',
  '/process': 'Process | Percy Nguyen',
  '/about': 'About | Percy Nguyen',
};

function NotFound() {
  return (
    <section className="page-head container">
      <h1 className="page-title">Not here</h1>
      <p className="page-lede">
        That page doesn&rsquo;t exist. <Link to="/">Go to the work</Link>.
      </p>
    </section>
  );
}

/** Resets scroll on navigation, handles #anchors through Lenis, and fades each page in. */
function RouteEffects({ mainRef }) {
  const { pathname, hash, key } = useLocation();
  const lenis = useLenis();
  const first = useRef(true);
  const lastPath = useRef(pathname);

  useLayoutEffect(() => {
    // Pages with their own palette (the Lori case study wears the game's colours).
    document.documentElement.dataset.theme = pathname === '/lori' ? 'lori' : '';
    document.title = TITLES[pathname] || (pathname === '/characters' ? TITLES['/'] : 'Page not found | Percy Nguyen');
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    first.current = false; // page arrival is handled by <PageInk />
  }, [pathname, lenis, mainRef]);

  useEffect(() => {
    // Let lazy pages and images lay out, then recalculate every ScrollTrigger.
    const id = setTimeout(() => ScrollTrigger.refresh(), 150);
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    return () => {
      clearTimeout(id);
      window.removeEventListener('load', onLoad);
    };
  }, [pathname]);

  // Clicking a link to the page you're already on (e.g. Work while reading Characters) goes back to the top.
  useEffect(() => {
    const samePage = lastPath.current === pathname;
    lastPath.current = pathname;
    if (!samePage || hash) return;
    if (lenis) lenis.scrollTo(0, { duration: 1.2 });
    else window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!hash) return undefined;
    let id = 0;
    // On a first visit the loading screen holds the page still; jump once it hands over.
    const cancel = whenReady(() => {
      id = setTimeout(() => {
        const el = document.querySelector(hash);
        if (!el) return;
        if (lenis) lenis.scrollTo(el, { offset: -40, duration: 1.4 });
        else el.scrollIntoView();
      }, 250);
    });
    return () => {
      cancel();
      clearTimeout(id);
    };
  }, [hash, pathname, key, lenis]);

  return null;
}

export default function App() {
  const main = useRef(null);
  return (
    <SmoothScroll>
      <LightboxProvider>
        <Suspense fallback={null}>
          <InkBackground />
        </Suspense>
        <PageInk />
        <Loader />
        <a className="skip-link" href="#main">Skip to content</a>
        <Header />
        <main id="main" ref={main}>
          <RouteEffects mainRef={main} />
          <Suspense fallback={<div className="page-loading" />}>
            <Routes>
              <Route path="/" element={<Home />} />
              {/* Characters now live on the Work page; old links land on that section. */}
              <Route path="/characters" element={<Navigate to="/#characters" replace />} />
              <Route path="/lori" element={<Lori />} />
              <Route path="/commissions" element={<Commissions />} />
              <Route path="/resume" element={<Resume />} />
              <Route path="/process" element={<Process />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </LightboxProvider>
    </SmoothScroll>
  );
}
