import { sitePath } from '../sitePath';
import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  cubicBezier,
  m,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { EASE_OUT, useMotionControl } from '../context/MotionControlContext';
import { useSound } from '../context/SoundContext';
import { DisplayLineReveal, ImageClipReveal, RuleReveal } from './RevealPrimitives';
import { ScrambleText } from './ScrambleText';

const easeInOutBez = cubicBezier(0.65, 0, 0.35, 1);

function CornerCrosshairs() {
  const pos = [
    'top-0 left-0 -translate-x-1/2 -translate-y-1/2',
    'top-0 right-0 translate-x-1/2 -translate-y-1/2',
    'bottom-0 left-0 -translate-x-1/2 translate-y-1/2',
    'bottom-0 right-0 translate-x-1/2 translate-y-1/2',
  ];
  return (
    <>
      {pos.map((cls, i) => (
        <svg
          key={i}
          aria-hidden="true"
          viewBox="0 0 16 16"
          className={`absolute ${cls} w-3.5 h-3.5 z-20 pointer-events-none`}
          fill="none"
        >
          <path d="M8 0V16M0 8H16" stroke="#111111" strokeWidth="1.2" />
        </svg>
      ))}
    </>
  );
}

const MATERIAL_LIST = [
  { num: '01', text: 'ANODISED ALUMINIUM, PERFORATED' },
  { num: '02', text: 'FROSTED ORANGE GLASS' },
  { num: '03', text: 'POLISHED CHROME' },
];

interface MaterialStudyProps {
  heroScrollProgress: MotionValue<number>;
  corridorProgress: MotionValue<number>;
  macroScroll: MotionValue<number>;
  gridRef: RefObject<HTMLDivElement | null>;
}

export function MaterialStudy({
  heroScrollProgress,
  corridorProgress,
  macroScroll,
  gridRef,
}: MaterialStudyProps) {
  const { motionPaused, isDesktop, isTouch, scrollTo } = useMotionControl();
  const { playSectionTick, playPress } = useSound();
  const sectionRef = useRef<HTMLElement | null>(null);
  const wipeCircleRef = useRef<HTMLDivElement | null>(null);
  const [pointerOverGrid, setPointerOverGrid] = useState(false);

  const shouldGatePanels = isDesktop && !motionPaused;
  const [panelsReady, setPanelsReady] = useState(
    () => !shouldGatePanels || corridorProgress.get() >= 0.45,
  );
  const panelsReadyRef = useRef(panelsReady);

  useEffect(() => {
    if (!shouldGatePanels || corridorProgress.get() >= 0.45) {
      panelsReadyRef.current = true;
      setPanelsReady(true);
    }
  }, [corridorProgress, shouldGatePanels]);

  const crossX = useMotionValue(-100);
  const crossY = useMotionValue(-100);

  // GPU-only scale() circle wipe (min 0.001 avoids singular scale(0) transform projection bug)
  const wipeScale = useTransform(heroScrollProgress, (v) =>
    Math.max(0.001, easeInOutBez(v < 0 ? 0 : v > 1 ? 1 : v) * 6.2),
  );
  const wipeX = useTransform(corridorProgress, (v) =>
    v > 0.001 && v < 0.54 ? 0 : -5000,
  );

  useMotionValueEvent(corridorProgress, 'change', (v) => {
    const active = v > 0.001 && v < 0.54;
    if (wipeCircleRef.current) {
      const nextWC = active ? 'transform' : 'auto';
      if (wipeCircleRef.current.style.willChange !== nextWC) {
        wipeCircleRef.current.style.willChange = nextWC;
      }
    }
    if (v >= 0.45 && !panelsReadyRef.current) {
      panelsReadyRef.current = true;
      setPanelsReady(true);
    }
  });

  // Two macro images with different parallax speeds (spaced so FIG. 01 caption & FIG. 02 never collide)
  const travel = isDesktop ? 36 : 16;
  const macroLeftY = useTransform(macroScroll, [0, 1], [-travel, travel]);
  const macroRightY = useTransform(macroScroll, [0, 1], [travel, -travel]);

  const handleGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDesktop || isTouch || motionPaused || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    crossX.set(e.clientX - rect.left);
    crossY.set(e.clientY - rect.top);
  };

  return (
    <section
      ref={sectionRef}
      id="material-study"
      aria-labelledby="material-study-heading"
      className="relative z-20 w-full bg-[var(--color-warm-white)] text-[var(--color-carbon)] pt-[clamp(5.5rem,9vw,10rem)] pb-[clamp(5rem,8vw,9rem)] pl-[clamp(1.25rem,5.47vw,8.75rem)] pr-[clamp(1.25rem,5.47vw,8.75rem)]"
    >
      {/* Pre-sized GPU-scaled Warm White circle wipe (512px circle scaled via GPU transform only) */}
      {isDesktop && !motionPaused && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-15 pointer-events-none overflow-hidden"
        >
          <m.div
            ref={wipeCircleRef}
            className="absolute left-[67.5vw] top-[52vh] w-[512px] h-[512px] -ml-[256px] -mt-[256px] rounded-full bg-[var(--color-warm-white)]"
            style={{
              x: wipeX,
              scale: wipeScale,
              transformOrigin: 'center center',
            }}
          />
        </div>
      )}

      {/* Left Vertical Rail */}
      <aside
        aria-label="Section 02 index"
        className="hidden lg:flex flex-col items-center absolute left-[clamp(1.25rem,2.65vw,4.25rem)] top-[clamp(8rem,12vw,14rem)] z-30"
      >
        <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-carbon)] oddly-vertical-rail whitespace-nowrap">
          02 / 03
        </span>
        <div
          aria-hidden="true"
          className="w-[1.5px] h-[clamp(3.75rem,7.4vw,10rem)] bg-[var(--color-carbon)] my-4"
        />
        <div className="flex flex-col gap-3 items-center">
          <a
            href="#hero"
            aria-label="Jump to Section 01"
            onClick={(e) => {
              e.preventDefault();
              playPress();
              scrollTo('#hero');
            }}
            className="w-2.5 h-2.5 border-[1.5px] border-[var(--color-carbon)] block"
          />
          <span className="w-2.5 h-2.5 bg-[var(--color-signal-orange)] block" aria-hidden="true" />
          <a
            href="#object-001"
            aria-label="Jump to Section 03"
            onClick={(e) => {
              e.preventDefault();
              playPress();
              scrollTo('#object-001');
            }}
            className="w-2.5 h-2.5 border-[1.5px] border-[var(--color-carbon)] block"
          />
        </div>
      </aside>

      {/* Main Asymmetric Split Layout */}
      <div className="relative z-30 grid grid-cols-1 lg:grid-cols-12 gap-[clamp(2rem,4vw,5rem)] items-start">
        <div className="lg:col-span-5 flex flex-col justify-between lg:min-h-[36rem]">
          <div>
            <m.div
              initial={motionPaused ? { opacity: 0 } : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: motionPaused ? 0.2 : 0.45, ease: EASE_OUT }}
              onViewportEnter={() => playSectionTick()}
            >
              <span className="type-mono text-[length:var(--text-nav)] text-[var(--color-carbon)] block mb-2.5">
                <ScrambleText text="MATERIAL STUDY 01" triggerOnView durationMs={400} soundTicks={false} />
              </span>
              <div className="relative w-full max-w-[20rem] h-[1.5px]">
                <RuleReveal className="w-full h-full bg-[var(--color-carbon)]" />
                <div
                  aria-hidden="true"
                  className="absolute left-0 top-0 h-full w-[32%] bg-[var(--color-signal-orange)]"
                />
              </div>
            </m.div>

            <h2
              id="material-study-heading"
              aria-label="NOTHING NORMAL HERE."
              className="mt-[clamp(2rem,3.5vw,4rem)] mb-0 font-display uppercase leading-[0.88] text-[clamp(2.75rem,4.6vw,4.75rem)]"
            >
              <DisplayLineReveal className="text-[var(--color-electric-blue)]">
                NOTHING
              </DisplayLineReveal>
              <DisplayLineReveal delay={0.08} className="text-[var(--color-electric-blue)]">
                NORMAL
              </DisplayLineReveal>
              <DisplayLineReveal
                delay={0.16}
                className="text-[var(--color-burnt-orange)] oddly-lean"
              >
                <ScrambleText
                  text="HERE."
                  triggerOnView
                  delayMs={720}
                  durationMs={400}
                  soundTicks={false}
                />
              </DisplayLineReveal>
            </h2>
          </div>

          <div className="mt-[clamp(3rem,6vw,7rem)] max-w-[24rem]">
            <RuleReveal className="w-full h-[1px] bg-[var(--color-carbon)]/60" />
            {MATERIAL_LIST.map((item, idx) => (
              <div key={item.num}>
                <div className="py-3.5 flex items-baseline gap-5">
                  <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-burnt-orange)] font-medium">
                    {item.num}
                  </span>
                  <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-carbon)]">
                    <ScrambleText
                      text={item.text}
                      triggerOnView
                      delayMs={idx * 60}
                      durationMs={400}
                      soundTicks={false}
                    />
                  </span>
                </div>
                <RuleReveal
                  delay={idx * 0.06}
                  className="w-full h-[1px] bg-[var(--color-carbon)]/60"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Staggered 2-Image Parallax Grid */}
        <div
          ref={gridRef}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse' && isDesktop && !motionPaused) {
              setPointerOverGrid(true);
            }
          }}
          onPointerMove={handleGridPointerMove}
          onPointerLeave={() => setPointerOverGrid(false)}
          className="lg:col-span-7 relative flex flex-col gap-[clamp(4.5rem,7.5vw,8rem)]"
        >
          {isDesktop && !isTouch && !motionPaused && pointerOverGrid && (
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden z-40">
              <m.div
                className="absolute top-0 bottom-0 w-[1px] bg-[var(--color-signal-orange)]/80"
                style={{ x: crossX }}
              />
              <m.div
                className="absolute left-0 right-0 h-[1px] bg-[var(--color-signal-orange)]/80"
                style={{ y: crossY }}
              />
              <m.div
                className="absolute w-5 h-5 -translate-x-1/2 -translate-y-1/2 border border-[var(--color-signal-orange)]"
                style={{ x: crossX, y: crossY }}
              />
            </div>
          )}

          {/* FIG. 01 (reveals only at 0.45+ after the speaker has exited upward-right) */}
          <m.figure
            className="m-0 w-full lg:w-[82%] relative"
            style={motionPaused ? undefined : { y: macroLeftY }}
          >
            <div className={panelsReady ? 'opacity-100' : 'opacity-0'}>
              <div className="relative">
                <CornerCrosshairs />
                <ImageClipReveal delay={0.05} ready={panelsReady}>
                  <picture>
                    <img
                      src={sitePath('/images/object-001/grille.webp')}
                      alt="Close-up macro of the perforated orange anodised aluminium grille, polished chrome bezel, and frosted glass end cap"
                      width={1400}
                      height={1000}
                      loading="lazy"
                      decoding="async"
                      className="block w-full h-auto"
                    />
                  </picture>
                </ImageClipReveal>
              </div>
              <figcaption className="mt-3 flex items-baseline gap-4">
                <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-burnt-orange)] font-medium">
                  FIG. 01
                </span>
                <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-carbon)]">
                  <ScrambleText
                    text="ANODISED ALUMINIUM, PERFORATED"
                    triggerOnView
                    ready={panelsReady}
                    durationMs={400}
                    soundTicks={false}
                  />
                </span>
              </figcaption>
            </div>
          </m.figure>

          {/* FIG. 02 (reveals only at 0.45+ after the speaker has exited upward-right) */}
          <m.figure
            className="m-0 w-full md:w-[75%] lg:w-[58%] self-end relative"
            style={motionPaused ? undefined : { y: macroRightY }}
          >
            <div className={panelsReady ? 'opacity-100' : 'opacity-0'}>
              <div className="relative bg-[var(--color-electric-blue)]">
                <CornerCrosshairs />
                <ImageClipReveal delay={0.14} ready={panelsReady}>
                  <picture>
                    <img
                      src={sitePath('/images/object-001/controls.webp')}
                      alt="Close-up macro of the top control spine showing three carbon rubber buttons, chrome collars, and the illuminated LED ring"
                      width={1400}
                      height={1000}
                      loading="lazy"
                      decoding="async"
                      className="block w-full h-auto"
                    />
                  </picture>
                </ImageClipReveal>
              </div>
              <figcaption className="mt-3 flex items-baseline gap-4">
                <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-burnt-orange)] font-medium">
                  FIG. 02
                </span>
                <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-carbon)]">
                  <ScrambleText
                    text="CARBON RUBBER, LED RING"
                    triggerOnView
                    ready={panelsReady}
                    delayMs={120}
                    durationMs={400}
                    soundTicks={false}
                  />
                </span>
              </figcaption>
            </div>
          </m.figure>
        </div>
      </div>
    </section>
  );
}
