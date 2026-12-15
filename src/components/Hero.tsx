import { sitePath } from '../sitePath';
import { useEffect, useRef, useState } from 'react';
import { m, useTransform, type MotionValue } from 'framer-motion';
import arrowRightRaw from '../assets/graphics/arrow_right_long.svg?raw';
import arrowDownRaw from '../assets/graphics/arrow_down.svg?raw';
import bracketsRaw from '../assets/graphics/brackets.svg?raw';
import crosshairRaw from '../assets/graphics/crosshair.svg?raw';
import pagerRaw from '../assets/graphics/pager.svg?raw';
import waveformRaw from '../assets/graphics/waveform.svg?raw';
import { EASE_OUT, useMotionControl } from '../context/MotionControlContext';
import { useSound } from '../context/SoundContext';
import { FixedProductStage } from './FixedProductStage';
import { ScrambleText } from './ScrambleText';

interface HeroProps {
  corridorProgress: MotionValue<number>;
  heroScrollProgress: MotionValue<number>;
  pointerNX: MotionValue<number>;
  pointerNY: MotionValue<number>;
}

export function Hero({
  corridorProgress,
  heroScrollProgress,
  pointerNX,
  pointerNY,
}: HeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const { motionPaused, isDesktop, isTouch, scrollTo } = useMotionControl();
  const { reigniteKey, playTick, playPress, playSectionTick } = useSound();
  const [isInView, setIsInView] = useState(true);
  const sectionTickPlayed = useRef(false);

  // Reuses shared heroScrollProgress instead of spawning another useScroll observer
  const heroTextFade = useTransform(heroScrollProgress, [0, 0.45], [1, 0.16]);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (motionPaused || isTouch || !isInView || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerNX.set(Math.max(-1, Math.min(1, nx)));
    pointerNY.set(Math.max(-1, Math.min(1, ny)));
  };

  const handleMouseLeave = () => {
    pointerNX.set(0);
    pointerNY.set(0);
  };

  const detailAnim = (delay: number) => ({
    initial: motionPaused ? { opacity: 0 } : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: motionPaused ? 0.2 : 0.45,
      delay: motionPaused ? 0 : delay,
      ease: EASE_OUT,
    },
  });

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    playPress();
    scrollTo(href);
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-label="Object 001 Hero"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative z-12 flex flex-col justify-between w-full min-h-[100svh] pt-[clamp(4.5rem,6.2vw,9.75rem)] pb-[clamp(1.5rem,2.7vw,4.3rem)]"
    >
      {/* Main Hero Grid */}
      <div className="relative flex-1 flex flex-col lg:flex-row lg:items-center w-full">
        {/* Left Vertical Rail */}
        <m.aside
          aria-label="Section index"
          {...detailAnim(1.4)}
          className="hidden lg:flex flex-col items-center absolute left-[clamp(1.25rem,2.65vw,4.25rem)] top-[clamp(3rem,6.5vw,10.5rem)] z-30"
        >
          <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-warm-white)] oddly-vertical-rail whitespace-nowrap">
            01 / 03
          </span>
          <div
            aria-hidden="true"
            className="w-[1.5px] h-[clamp(3.75rem,7.4vw,11.875rem)] bg-[var(--color-warm-white)] my-[clamp(0.65rem,1.2vw,1.9rem)]"
          />
          <nav aria-label="Section pager" className="relative flex flex-col items-center">
            <span
              aria-hidden="true"
              className="block w-[clamp(0.625rem,0.7vw,1.125rem)] [&>svg]:w-full [&>svg]:h-auto [&>svg]:block"
              dangerouslySetInnerHTML={{ __html: pagerRaw }}
            />
            <div className="absolute -inset-x-2 -inset-y-2 flex flex-col justify-between items-center">
              <a
                href="#hero"
                aria-label="Section 01: Hero"
                onClick={(e) => handleNavClick(e, '#hero')}
                className="w-6 h-6 block"
              />
              <a
                href="#material-study"
                aria-label="Section 02: Material Study 01"
                onClick={(e) => handleNavClick(e, '#material-study')}
                className="w-6 h-6 block"
              />
              <a
                href="#object-001"
                aria-label="Section 03: Object 001"
                onClick={(e) => handleNavClick(e, '#object-001')}
                className="w-6 h-6 block"
              />
            </div>
          </nav>
        </m.aside>

        {/* Left Main Column: Headline + Side Manifesto + Subline */}
        <div className="relative z-30 w-full pl-[clamp(1.25rem,5.47vw,8.75rem)] pr-[clamp(1.25rem,5.47vw,8.75rem)] pt-[clamp(1rem,1.4vw,2.25rem)] pb-[clamp(0.5rem,2.2vw,3.5rem)] pointer-events-none">
          <div className="relative max-w-full lg:max-w-[49vw] pointer-events-auto">
            <m.div
              className="relative inline-block"
              style={isDesktop && !motionPaused ? { opacity: heroTextFade } : undefined}
            >
              <h1
                aria-label="MAKE SOME NOISE."
                className="type-display m-0 text-[var(--color-warm-white)]"
              >
                <span className="block overflow-hidden">
                  <m.span
                    className="block cursor-default"
                    initial={motionPaused ? { opacity: 0 } : { y: '105%' }}
                    animate={motionPaused ? { opacity: 1 } : { y: '0%' }}
                    transition={{
                      duration: motionPaused ? 0.2 : 0.8,
                      delay: motionPaused ? 0 : 0.42,
                      ease: EASE_OUT,
                    }}
                  >
                    <ScrambleText
                      text="MAKE"
                      delayMs={500}
                      durationMs={480}
                      triggerOnHover
                      reigniteKey={reigniteKey}
                      isActive={isInView}
                    />
                  </m.span>
                </span>

                <span className="block overflow-hidden">
                  <m.span
                    className="block cursor-default"
                    initial={motionPaused ? { opacity: 0 } : { y: '105%' }}
                    animate={motionPaused ? { opacity: 1 } : { y: '0%' }}
                    transition={{
                      duration: motionPaused ? 0.2 : 0.8,
                      delay: motionPaused ? 0 : 0.5,
                      ease: EASE_OUT,
                    }}
                  >
                    <ScrambleText
                      text="SOME"
                      delayMs={580}
                      durationMs={480}
                      triggerOnHover
                      reigniteKey={reigniteKey}
                      isActive={isInView}
                    />
                  </m.span>
                </span>

                <span className="block overflow-hidden">
                  <m.span
                    className="block oddly-lean text-[var(--color-signal-orange)] cursor-default"
                    initial={motionPaused ? { opacity: 0 } : { y: '105%' }}
                    animate={motionPaused ? { opacity: 1 } : { y: '0%' }}
                    transition={{
                      duration: motionPaused ? 0.2 : 0.8,
                      delay: motionPaused ? 0 : 0.58,
                      ease: EASE_OUT,
                    }}
                  >
                    <ScrambleText
                      text="NOISE."
                      delayMs={1150}
                      durationMs={520}
                      triggerOnHover
                      reigniteKey={reigniteKey}
                      isActive={isInView}
                    />
                  </m.span>
                </span>
              </h1>

              {/* Voice tag pinned cleanly beside MAKE */}
              <m.p
                {...detailAnim(1.45)}
                className="hidden lg:block absolute left-[clamp(21rem,38.4vw,61.5rem)] top-[0.25em] type-mono text-[length:var(--text-nav)] leading-[1.85] text-[var(--color-warm-white)] m-0 whitespace-nowrap"
              >
                <span className="block">A NEW</span>
                <span className="block">SHAPE</span>
                <span className="block">OF</span>
                <span className="block">SOUND.</span>
              </m.p>
            </m.div>

            {/* Scrambled Mono Subline */}
            <m.p
              {...detailAnim(1.55)}
              className="type-mono text-[clamp(0.75rem,1.02vw,1.625rem)] text-[var(--color-warm-white)] mt-[clamp(1rem,2.3vw,3.7rem)] mb-0 flex flex-wrap items-center gap-x-[0.75em] gap-y-1 tracking-[0.12em]"
            >
              <span aria-hidden="true">F€EL_TH3 FR3QUENCY_</span>
              <span className="hidden sm:inline-flex items-center gap-[0.75em]">
                <span aria-hidden="true" className="text-[0.85em] leading-none">
                  ▸
                </span>
                <ScrambleText
                  text="FEEL THE FREQUENCY."
                  delayMs={1550}
                  durationMs={400}
                  reigniteKey={reigniteKey}
                  isActive={isInView}
                  soundTicks={false}
                />
              </span>
              <span className="sr-only sm:hidden">FEEL THE FREQUENCY.</span>
            </m.p>

            {/* Desktop Primary CTA */}
            <m.div
              {...detailAnim(1.68)}
              className="hidden sm:block mt-[clamp(1.15rem,2.1vw,3.35rem)]"
            >
              <a
                href={sitePath('/objects/object-001')}
                onMouseEnter={() => isDesktop && playTick()}
                onClick={playPress}
                className="inline-flex items-center gap-[clamp(1rem,1.75vw,2.8rem)] pb-[clamp(0.5rem,0.9vw,1.45rem)] border-b-[3px] border-[var(--color-warm-white)] type-mono text-[clamp(0.75rem,1.02vw,1.625rem)] text-[var(--color-warm-white)] hover:text-[var(--color-signal-orange)] transition-colors duration-150 no-underline group"
              >
                <span>DISCOVER OBJECT 001</span>
                <span
                  aria-hidden="true"
                  className="inline-block w-[clamp(2.25rem,3.1vw,5rem)] [&>svg]:w-full [&>svg]:h-auto [&>svg]:block transition-transform duration-300 ease-[var(--ease-out)] lg:group-hover:translate-x-[8px]"
                  dangerouslySetInnerHTML={{ __html: arrowRightRaw }}
                />
              </a>
            </m.div>
          </div>
        </div>

        {/* Inline Product Fallback on Mobile/Tablet or Reduced/Paused Motion */}
        {(!isDesktop || motionPaused) && (
          <FixedProductStage
            corridorProgress={corridorProgress}
            heroScrollProgress={heroScrollProgress}
            inlineMode
            pointerNX={pointerNX}
            pointerNY={pointerNY}
          />
        )}

        {/* Mobile CTA below product matching Image 6 */}
        <div className="sm:hidden px-[clamp(1.25rem,5.47vw,8.75rem)] pt-2 pb-4">
          <a
            href={sitePath('/objects/object-001')}
            onClick={playPress}
            className="inline-flex items-center gap-4 pb-2.5 border-b-[3px] border-[var(--color-warm-white)] type-mono text-[13px] text-[var(--color-warm-white)] no-underline"
          >
            <span>DISCOVER OBJECT 001</span>
            <span
              aria-hidden="true"
              className="inline-block w-9 [&>svg]:w-full [&>svg]:h-auto [&>svg]:block"
              dangerouslySetInnerHTML={{ __html: arrowRightRaw }}
            />
          </a>
        </div>

        {/* Desktop Right Column */}
        <aside
          aria-label="Object specifications and telemetry"
          className="hidden lg:flex flex-col items-start absolute right-[clamp(1.25rem,1.25vw,2rem)] top-[clamp(1.25rem,2.4vw,3.9rem)] w-[clamp(10rem,12.1vw,19.35rem)] z-30"
        >
          <m.div
            {...detailAnim(1.45)}
            onAnimationComplete={() => {
              if (!sectionTickPlayed.current) {
                sectionTickPlayed.current = true;
                playSectionTick();
              }
            }}
            className="relative w-full aspect-[300/150] p-[clamp(0.65rem,0.9vw,1.4rem)] flex flex-col justify-center"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 w-full h-full [&>svg]:w-full [&>svg]:h-full [&>svg]:block"
              dangerouslySetInnerHTML={{ __html: bracketsRaw }}
            />
            <p className="type-mono text-[clamp(0.625rem,0.78vw,1.25rem)] text-[var(--color-warm-white)] m-0 mb-[0.45em] font-medium">
              OBJECT 001 / 2026
            </p>
            <p className="type-mono text-[length:var(--text-micro)] leading-[1.6] text-[var(--color-warm-white)] opacity-90 m-0">
              PORTABLE SPEAKER
              <br />
              WIRELESS
              <br />
              HI-FI AUDIO
            </p>
          </m.div>

          <m.div
            aria-hidden="true"
            {...detailAnim(1.6)}
            className="w-full mt-[clamp(3.75rem,12.5vw,20rem)] [&>svg]:w-full [&>svg]:h-auto [&>svg]:block"
            dangerouslySetInnerHTML={{ __html: waveformRaw }}
          />

          <m.div
            {...detailAnim(1.75)}
            className="mt-[clamp(1.1rem,2.3vw,3.65rem)] pl-[4%]"
          >
            <p className="type-mono text-[clamp(0.75rem,0.92vw,1.475rem)] leading-[1.48] text-[var(--color-warm-white)] m-0">
              SOUND,
              <br />
              UNCOMPROMISED.
            </p>
            <div
              aria-hidden="true"
              className="w-[clamp(3.2rem,3.9vw,6.25rem)] h-[3px] bg-[var(--color-signal-orange)] mt-[clamp(0.45rem,0.8vw,1.25rem)]"
            />
          </m.div>

          <m.div
            {...detailAnim(1.9)}
            className="mt-[clamp(2.25rem,6.5vw,10.4rem)] pl-[4%] flex items-center gap-[clamp(0.6rem,0.85vw,1.35rem)]"
          >
            <span
              aria-hidden="true"
              className="w-[clamp(1.2rem,1.55vw,2.5rem)] shrink-0 [&>svg]:w-full [&>svg]:h-auto [&>svg]:block"
              dangerouslySetInnerHTML={{ __html: crosshairRaw }}
            />
            <p className="type-mono text-[length:var(--text-micro)] leading-[1.7] text-[var(--color-warm-white)] m-0">
              30.0444° N
              <br />
              31.2357° E
            </p>
          </m.div>
        </aside>
      </div>

      {/* Bottom Bar: Ticker Strip + Scroll Indicator */}
      <div className="relative z-30 flex items-end justify-between w-full px-[clamp(1.25rem,5.47vw,8.75rem)] lg:pr-[clamp(1.25rem,8.1vw,13rem)] pt-[clamp(0.75rem,1vw,1.6rem)]">
        <m.div
          {...detailAnim(1.85)}
          className="relative w-full lg:w-[clamp(28rem,46.1vw,73.75rem)] border-t-[1.5px] border-b-[1.5px] border-[var(--color-warm-white)] py-[clamp(0.6rem,1.1vw,1.75rem)] flex items-center gap-[clamp(1rem,3.5vw,5.6rem)] overflow-hidden lg:overflow-visible"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 48 40"
            className="hidden sm:block w-[clamp(1.25rem,1.875vw,3rem)] h-auto shrink-0 ml-[clamp(0.15rem,0.28vw,0.45rem)]"
            fill="none"
          >
            <path
              d="M2 20V39M11 8V39M20 16V39M29 0V39M38 24V39M46 12V39"
              stroke="#F5F0E6"
              strokeWidth="3"
            />
          </svg>
          <p className="type-mono text-[clamp(0.625rem,0.85vw,1.35rem)] text-[var(--color-warm-white)] m-0 whitespace-nowrap overflow-hidden text-ellipsis">
            TURN IT UP &nbsp;—&nbsp; BREAK THE SHAPE &nbsp;—&nbsp; FEEL SOMETHING &nbsp;—
          </p>
        </m.div>

        <m.a
          href="#material-study"
          aria-label="Scroll to Material Study 01"
          onMouseEnter={() => isDesktop && playTick()}
          onClick={(e) => handleNavClick(e, '#material-study')}
          {...detailAnim(2.0)}
          className="hidden lg:flex flex-col items-center gap-[clamp(0.6rem,0.9vw,1.45rem)] no-underline group"
        >
          <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-warm-white)] group-hover:text-[var(--color-signal-orange)] transition-colors">
            SCROLL
          </span>
          <span
            aria-hidden="true"
            className="w-[clamp(0.85rem,0.9vw,1.45rem)] [&>svg]:w-full [&>svg]:h-auto [&>svg]:block transition-transform duration-300 ease-[var(--ease-out)] group-hover:translate-y-1.5"
            dangerouslySetInnerHTML={{ __html: arrowDownRaw }}
          />
        </m.a>
      </div>
    </section>
  );
}
