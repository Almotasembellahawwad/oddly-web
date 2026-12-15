import { useEffect, useRef, useState } from 'react';
import {
  LazyMotion,
  MotionConfig,
  cancelFrame,
  domAnimation,
  frame,
  useMotionValue,
  useScroll,
  useTransform,
} from 'framer-motion';
import Lenis from 'lenis';
import { BagDrawer } from './components/BagDrawer';
import { FixedProductStage } from './components/FixedProductStage';
import { GrainOverlay } from './components/GrainOverlay';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MaterialStudy } from './components/MaterialStudy';
import { ProductPage } from './components/ProductPage';
import {
  AboutPage, BagPage, CheckoutPage, ContactPage, HomeObject,
  NotFoundPage, ObjectsPage, ProcessPage,
} from './components/SitePages';
import { CustomCursorProvider } from './components/ProductCursor';
import { SoundLabFooter } from './components/SoundLabFooter';
import { MotionControlProvider, useMotionControl } from './context/MotionControlContext';
import { SoundProvider } from './context/SoundContext';

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function OddlyExperience() {
  const { motionPaused, isTouch, isDesktop, registerScrollTo } = useMotionControl();
  const pathname = window.location.pathname.slice(import.meta.env.BASE_URL.length - 1).replace(/\/+$/, '') || '/';
  const active = pathname === '/object-001' ? '/objects/object-001' : pathname === '/manifesto' ? '/about' : pathname;
  const isHome = active === '/';
  const [inBag, setInBag] = useState(() => {
    try { return localStorage.getItem('oddly_bag_object_001') === '1'; }
    catch { return false; }
  });
  const [bagOpen, setBagOpen] = useState(false);

  useEffect(() => {
    try { localStorage.setItem('oddly_bag_object_001', inBag ? '1' : '0'); }
    catch { /* Keep the current bag usable when browser storage is blocked. */ }
  }, [inBag]);

  useEffect(() => {
    if (document.querySelector('meta[property="og:title"]') && active !== '/404') return;
    const titles: Record<string, string> = {
      '/': 'A new shape of sound', '/objects': 'Objects',
      '/objects/object-001': 'Object 001', '/sound-lab': 'Sound Lab', '/process': 'Process',
      '/about': 'About', '/contact': 'Contact', '/bag': 'Bag', '/checkout': 'Launch updates',
    };
    document.title = 'ODDLY? / ' + (titles[active] ?? 'Page not found');
  }, [active]);


  const heroSectionRef = useRef<HTMLDivElement | null>(null);
  const corridorRef = useRef<HTMLDivElement | null>(null);
  const studyGridRef = useRef<HTMLDivElement | null>(null);
  const pointerNX = useMotionValue(0);
  const pointerNY = useMotionValue(0);

  // Cached layout geometry (updated only on mount & resize, NEVER during scroll frames)
  const metricsRef = useRef({
    heroH: 900,
    corridorStart: 0,
    corridorEnd: 2000,
    gridStart: 400,
    gridEnd: 2200,
  });

  useEffect(() => {
    if (!isHome) return;
    const measure = () => {
      const vh = window.innerHeight || 900;
      const sy = window.scrollY || 0;
      const heroEl = heroSectionRef.current;
      const corrEl = corridorRef.current;
      const gridEl = studyGridRef.current;

      const heroH = heroEl ? Math.max(1, heroEl.offsetHeight) : vh;
      const corridorStart = corrEl ? corrEl.getBoundingClientRect().top + sy : 0;
      const corridorEnd = corrEl ? corridorStart + Math.max(1, corrEl.offsetHeight) : vh * 2;
      const gridRect = gridEl?.getBoundingClientRect();
      const gridTop = gridRect ? gridRect.top + sy : corridorStart + heroH;
      const gridHeight = gridEl ? Math.max(1, gridEl.offsetHeight) : vh;

      metricsRef.current = {
        heroH,
        corridorStart,
        corridorEnd,
        gridStart: gridTop - vh,
        gridEnd: gridTop + gridHeight,
      };
    };

    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (heroSectionRef.current) ro?.observe(heroSectionRef.current);
    if (corridorRef.current) ro?.observe(corridorRef.current);
    if (studyGridRef.current) ro?.observe(studyGridRef.current);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [isHome]);

  // Single root useScroll() with NO target ref -> zero per-frame offsetParent DOM walks
  const { scrollY } = useScroll();
  const heroScrollProgress = useTransform(scrollY, (y) =>
    clamp01(y / metricsRef.current.heroH),
  );
  const corridorProgress = useTransform(scrollY, (y) => {
    const { corridorStart, corridorEnd } = metricsRef.current;
    const span = corridorEnd - corridorStart;
    return span > 0 ? clamp01((y - corridorStart) / span) : 0;
  });
  const macroScroll = useTransform(scrollY, (y) => {
    const { gridStart, gridEnd } = metricsRef.current;
    const span = gridEnd - gridStart;
    return span > 0 ? clamp01((y - gridStart) / span) : 0;
  });

  // Single unified RAF: Framer Motion's frame.read drives Lenis (zero duplicate RAF loops)
  useEffect(() => {
    if (!isHome || motionPaused || isTouch) return;

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      prevent: (node) => Boolean(node.closest('[data-lenis-prevent]')),
    });

    registerScrollTo((target) => {
      lenis.scrollTo(target, { duration: 1.1 });
    });

    const tick = ({ timestamp }: { timestamp: number }) => {
      lenis.raf(timestamp);
    };
    frame.read(tick, true);

    return () => {
      cancelFrame(tick);
      registerScrollTo(null);
      lenis.destroy();
    };
  }, [isHome, isTouch, motionPaused, registerScrollTo]);

  const toggleBag = () => setInBag((previous) => !previous);

  const pages = {
    '/objects': <ObjectsPage />,
    '/objects/object-001': <ProductPage inBag={inBag} onToggleBag={toggleBag} />,
    '/sound-lab': <SoundLabFooter mode="lab" />,
    '/process': <ProcessPage />,
    '/about': <AboutPage />,
    '/contact': <ContactPage />,
    '/bag': <BagPage inBag={inBag} onToggleBag={toggleBag} />,
    '/checkout': <CheckoutPage />,
  };

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to content</a>
      {isHome && <GrainOverlay />}
      <div className="relative min-h-screen flex flex-col bg-[var(--bg-primary)]">
        <Header pathname={active} scrollY={scrollY} bagCount={inBag ? 1 : 0} onBagClick={() => setBagOpen(true)} />
        <main id="main-content" tabIndex={-1} className={isHome ? 'flex-1' : 'site-inner flex-1'}>
          {isHome ? (
            <>
              <div ref={corridorRef} className="relative">
                <div ref={heroSectionRef} className="relative">
                  <Hero corridorProgress={corridorProgress} heroScrollProgress={heroScrollProgress} pointerNX={pointerNX} pointerNY={pointerNY} />
                </div>
                {isDesktop && !motionPaused && (
                  <FixedProductStage corridorProgress={corridorProgress} heroScrollProgress={heroScrollProgress} pointerNX={pointerNX} pointerNY={pointerNY} />
                )}
                <MaterialStudy heroScrollProgress={heroScrollProgress} corridorProgress={corridorProgress} macroScroll={macroScroll} gridRef={studyGridRef} />
              </div>
              <HomeObject />
              <SoundLabFooter mode="lab" />
            </>
          ) : (Object.hasOwn(pages, active) ? pages[active as keyof typeof pages] : <NotFoundPage />)}
        </main>
        <SoundLabFooter mode="footer" />
      </div>
      <BagDrawer open={bagOpen} inBag={inBag} onClose={() => setBagOpen(false)} onToggleBag={toggleBag} />
    </>
  );
}

export function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <MotionControlProvider>
          <SoundProvider>
            <CustomCursorProvider>
              <OddlyExperience />
            </CustomCursorProvider>
          </SoundProvider>
        </MotionControlProvider>
      </MotionConfig>
    </LazyMotion>
  );
}

export default App;
