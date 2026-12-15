import { sitePath } from '../sitePath';
import { useRef, useState } from 'react';
import { m, useInView } from 'framer-motion';
import arrowRightRaw from '../assets/graphics/arrow_right_long.svg?raw';
import bracketsRaw from '../assets/graphics/brackets.svg?raw';
import orbitRaw from '../assets/graphics/orbit.svg?raw';
import { EASE_OUT, useMotionControl } from '../context/MotionControlContext';
import { useSound } from '../context/SoundContext';
import { useProductCursor } from './ProductCursor';
import { DisplayLineReveal, NumberCountUp, RuleReveal } from './RevealPrimitives';
import { ProductShadow } from './ProductShadow';
import { ScrambleText } from './ScrambleText';

interface ObjectSpecProps {
  inBag: boolean;
  onToggleBag: () => void;
}

type HotspotId = 'controls' | 'grille' | 'endcap';

interface Hotspot {
  id: HotspotId;
  num: string;
  label: string;
  detail: string;
  xPct: number;
  yPct: number;
  pan: number;
  macro: 'controls' | 'grille';
}

const HOTSPOTS: Hotspot[] = [
  {
    id: 'controls',
    num: '01',
    label: 'CONTROL SPINE',
    detail: '3 BUTTONS + LED RING',
    xPct: 50,
    yPct: 33.8,
    pan: 0,
    macro: 'controls',
  },
  {
    id: 'grille',
    num: '02',
    label: 'PERFORATED BODY',
    detail: 'ANODISED ALUMINIUM',
    xPct: 40,
    yPct: 53.3,
    pan: -0.35,
    macro: 'grille',
  },
  {
    id: 'endcap',
    num: '03',
    label: 'END CAP',
    detail: 'FROSTED ORANGE GLASS',
    xPct: 77.5,
    yPct: 55.2,
    pan: 0.45,
    macro: 'grille',
  },
];

interface SpecRow {
  label: string;
  num?: number;
  decimals?: number;
  pad?: number;
  suffix?: string;
  textValue?: string;
}

const SPECS: SpecRow[] = [
  { label: 'BODY', textValue: 'ANODISED ALUMINIUM' },
  { label: 'GRILLE', num: 54, pad: 2, suffix: ' COL · PERFORATED' },
  { label: 'END CAPS', num: 1.45, decimals: 2, suffix: ' IOR · FROSTED GLASS' },
  { label: 'RIMS', textValue: 'POLISHED CHROME' },
  { label: 'CONTROLS', num: 3, pad: 1, suffix: ' BUTTONS + LED' },
  { label: 'STATUS', num: 2026, pad: 4, suffix: ' · CONCEPT' },
];

export function ObjectSpec({ inBag, onToggleBag }: ObjectSpecProps) {
  const { motionPaused, isDesktop, scrollTo } = useMotionControl();
  const { playTick, playPress, playSweep, playSectionTick } = useSound();
  const { setCursorMode } = useProductCursor();
  const [activeHotspot, setActiveHotspot] = useState<HotspotId>('controls');
  const [showSideView, setShowSideView] = useState(false);
  const stageOuterRef = useRef<HTMLDivElement | null>(null);
  const stageAnimRef = useRef<HTMLDivElement | null>(null);
  const stageInView = useInView(stageOuterRef, { once: true, amount: 0.2 });

  const currentSpot = HOTSPOTS.find((h) => h.id === activeHotspot) ?? HOTSPOTS[0];

  const activateHotspot = (spot: Hotspot) => {
    setActiveHotspot(spot.id);
    playPress();
    playSweep(spot.pan);
  };

  return (
    <section
      id="object-001"
      aria-labelledby="object-001-heading"
      className="relative z-30 w-full min-h-[100svh] flex flex-col justify-between bg-[var(--color-electric-blue)] text-[var(--color-warm-white)] border-t-[1.5px] border-[var(--color-warm-white)]/30 py-[clamp(4.5rem,7vw,7.5rem)] pl-[clamp(1.25rem,5.47vw,8.75rem)] pr-[clamp(1.25rem,5.47vw,8.75rem)] overflow-hidden"
    >
      {/* Matching Macro Crossfade Backdrop (300ms) subtly behind active hotspot */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-0">
        <picture
          className={`absolute inset-0 block w-full h-full transition-opacity duration-300 ease-[var(--ease-out)] ${
            currentSpot.macro === 'controls' ? 'opacity-15' : 'opacity-0'
          }`}
        >
          <source type="image/avif" srcSet={sitePath('/images/macro_01_controls.avif')} />
          <source type="image/webp" srcSet={sitePath('/images/macro_01_controls.webp')} />
          <img
            src={sitePath('/images/macro_01_controls.png')}
            alt=""
            width={1400}
            height={1000}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        </picture>
        <picture
          className={`absolute inset-0 block w-full h-full transition-opacity duration-300 ease-[var(--ease-out)] ${
            currentSpot.macro === 'grille' ? 'opacity-15' : 'opacity-0'
          }`}
        >
          <source type="image/avif" srcSet={sitePath('/images/macro_02_grille.avif')} />
          <source type="image/webp" srcSet={sitePath('/images/macro_02_grille.webp')} />
          <img
            src={sitePath('/images/macro_02_grille.png')}
            alt=""
            width={1400}
            height={1000}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        </picture>
      </div>

      {/* Left Vertical Rail */}
      <aside
        aria-label="Section 03 index"
        className="hidden lg:flex flex-col items-center absolute left-[clamp(1.25rem,2.65vw,4.25rem)] top-[clamp(8rem,14vw,15rem)] z-30"
      >
        <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-warm-white)] oddly-vertical-rail whitespace-nowrap">
          03 / 03
        </span>
        <div
          aria-hidden="true"
          className="w-[1.5px] h-[clamp(3.75rem,7.4vw,10rem)] bg-[var(--color-warm-white)] my-4"
        />
        <div className="flex flex-col gap-1 items-center">
          <a
            href="#hero"
            aria-label="Jump to Section 01"
            onClick={(e) => {
              e.preventDefault();
              playPress();
              scrollTo('#hero');
            }}
            className="p-1.5 block"
          >
            <span className="w-2.5 h-2.5 border-[1.5px] border-[var(--color-warm-white)] block" />
          </a>
          <a
            href="#material-study"
            aria-label="Jump to Section 02"
            onClick={(e) => {
              e.preventDefault();
              playPress();
              scrollTo('#material-study');
            }}
            className="p-1.5 block"
          >
            <span className="w-2.5 h-2.5 border-[1.5px] border-[var(--color-warm-white)] block" />
          </a>
          <span className="p-1.5 block" aria-hidden="true">
            <span className="w-2.5 h-2.5 bg-[var(--color-signal-orange)] block" />
          </span>
        </div>
      </aside>

      {/* Main Content Grid matching Image 3 */}
      <div className="relative z-20 grid grid-cols-1 lg:grid-cols-12 gap-[clamp(1.5rem,3vw,3.5rem)] items-center flex-1">
        {/* Top-Left Title + Center Product Stage (Cols 1-9) */}
        <div className="lg:col-span-9 flex flex-col justify-between">
          <m.div
            initial={motionPaused ? { opacity: 0 } : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: motionPaused ? 0.2 : 0.45, ease: EASE_OUT }}
            onViewportEnter={() => playSectionTick()}
          >
            <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-warm-white)] block mb-2">
              <ScrambleText text="OBJECT 001 / 2026" triggerOnView durationMs={400} soundTicks={false} />
            </span>
            <h2
              id="object-001-heading"
              aria-label="OBJECT 001."
              className="m-0 font-display uppercase leading-[0.86] text-[clamp(2.75rem,5.5vw,5.75rem)] text-[var(--color-warm-white)]"
            >
              <DisplayLineReveal>OBJECT</DisplayLineReveal>
              <DisplayLineReveal delay={0.08} className="text-[var(--color-signal-orange)] oddly-lean">
                <ScrambleText text="001." triggerOnView delayMs={640} durationMs={400} soundTicks={false} />
              </DisplayLineReveal>
            </h2>
          </m.div>

          {/* Centered Product Stage with Bottom Re-Entry (110vh -> 0, 700ms easeOut) */}
          <div ref={stageOuterRef} className="relative mx-auto w-full max-w-[44rem] my-[clamp(1.5rem,2.5vw,3rem)]">
            <m.div
              ref={stageAnimRef}
              className="relative w-full"
              initial={motionPaused ? { opacity: 0 } : { y: '110vh', opacity: 0 }}
              animate={
                motionPaused
                  ? { opacity: stageInView ? 1 : 0 }
                  : stageInView
                    ? { y: '0vh', opacity: 1 }
                    : { y: '110vh', opacity: 0 }
              }
              transition={{ duration: motionPaused ? 0.2 : 0.7, ease: EASE_OUT }}
              onAnimationStart={() => {
                if (stageAnimRef.current && !motionPaused) {
                  stageAnimRef.current.style.willChange = 'transform';
                }
              }}
              onAnimationComplete={() => {
                if (stageAnimRef.current) stageAnimRef.current.style.willChange = 'auto';
              }}
            >
            {/* Orbit Ring Behind */}
            <div
              aria-hidden="true"
              className="absolute left-[8.8%] top-[10.8%] w-[79.8%] aspect-[1000/800] z-0 pointer-events-none opacity-85 [&>svg]:w-full [&>svg]:h-full [&>svg]:block"
              dangerouslySetInnerHTML={{ __html: orbitRaw }}
            />

            <ProductShadow className="absolute left-[14%] bottom-[8%] w-[72%] h-[28%] z-[5] opacity-85" />

            {/* Returning Object 001 Product (or Side Elevation toggle) */}
            <picture className="relative z-10 block">
              <source
                type="image/avif"
                srcSet={showSideView ? '/images/side.avif' : '/images/hero.avif'}
              />
              <source
                type="image/webp"
                srcSet={showSideView ? '/images/side.webp' : '/images/hero.webp'}
              />
              <img
                src={showSideView ? '/images/side.png' : '/images/hero.png'}
                alt="ODDLY Object 001 portable wireless speaker showing controls, perforated grille, and frosted orange glass end cap"
                width={1400}
                height={showSideView ? 760 : 1050}
                loading={showSideView ? 'lazy' : 'eager'}
                decoding="async"
                className="block w-full h-auto"
              />
            </picture>

            {/* Orbit Front Clip */}
            {!showSideView && (
              <div
                aria-hidden="true"
                className="absolute left-[8.8%] top-[10.8%] w-[79.8%] aspect-[1000/800] z-15 pointer-events-none opacity-85 [&>svg]:w-full [&>svg]:h-full [&>svg]:block"
                style={{ clipPath: 'polygon(0% 56%, 100% 48%, 100% 100%, 0% 100%)' }}
                dangerouslySetInnerHTML={{ __html: orbitRaw }}
              />
            )}

            {/* 3 Interactive Hotspots + Leader Lines + Bracket Callout (matching Image 3) */}
            {!showSideView &&
              HOTSPOTS.map((spot) => {
                const isActive = activeHotspot === spot.id;
                return (
                  <div
                    key={spot.id}
                    style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-25"
                  >
                    <button
                      type="button"
                      aria-pressed={isActive}
                      aria-label={`${spot.label}: ${spot.detail}`}
                      onMouseEnter={() => {
                        if (!isDesktop) return;
                        setCursorMode('OPEN');
                        playTick();
                        setActiveHotspot(spot.id);
                      }}
                      onMouseLeave={() => setCursorMode('hidden')}
                      onClick={() => activateHotspot(spot)}
                      className={`w-7 h-7 md:w-8 md:h-8 rounded-full border-[1.5px] bg-[var(--color-carbon)]/45 flex items-center justify-center cursor-pointer transition-colors duration-150 ${
                        isActive
                          ? 'border-[var(--color-signal-orange)]'
                          : 'border-[var(--color-warm-white)]/85 hover:border-[var(--color-signal-orange)]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`w-2 h-2 rounded-full block ${
                          isActive ? 'bg-[var(--color-signal-orange)]' : 'bg-[var(--color-warm-white)]'
                        }`}
                      />
                    </button>

                    {/* Desktop Leader Line (400ms) + Label */}
                    <div
                      className={`hidden md:flex items-center pointer-events-none absolute ${
                        spot.id === 'controls'
                          ? 'bottom-full left-1/2 -translate-x-1/2 flex-col-reverse mb-1'
                          : spot.id === 'grille'
                            ? 'right-full top-1/2 -translate-y-1/2 flex-row-reverse mr-1'
                            : 'left-full top-1/2 -translate-y-1/2 flex-row ml-1'
                      }`}
                    >
                      <m.div
                        aria-hidden="true"
                        initial={false}
                        animate={
                          spot.id === 'controls'
                            ? { scaleY: isActive ? 1 : 0.55, opacity: isActive ? 1 : 0.65 }
                            : { scaleX: isActive ? 1 : 0.55, opacity: isActive ? 1 : 0.65 }
                        }
                        transition={{ duration: motionPaused ? 0.15 : 0.4, ease: EASE_OUT }}
                        style={{
                          transformOrigin:
                            spot.id === 'controls'
                              ? 'bottom'
                              : spot.id === 'grille'
                                ? 'right'
                                : 'left',
                        }}
                        className={
                          spot.id === 'controls'
                            ? 'w-[1.5px] h-10 bg-[var(--color-warm-white)]'
                            : 'w-16 lg:w-24 h-[1.5px] bg-[var(--color-warm-white)]'
                        }
                      />

                      <div
                        className={`relative px-3.5 py-2 whitespace-nowrap bg-[var(--color-electric-blue)]/85 transition-opacity duration-200 ${
                          isActive ? 'opacity-100' : 'opacity-75'
                        } ${spot.id === 'controls' ? 'mb-1.5' : spot.id === 'grille' ? 'mr-2 text-right' : 'ml-2 text-left'}`}
                      >
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 w-full h-full [&>svg]:w-full [&>svg]:h-full [&>svg]:block"
                            dangerouslySetInnerHTML={{ __html: bracketsRaw }}
                          />
                        )}
                        <span className="type-mono text-[10px] text-[var(--color-warm-white)] block">
                          <span className="inline-block w-1.5 h-1.5 bg-[var(--color-signal-orange)] mr-1.5 align-middle" />
                          {spot.num} {spot.label}
                        </span>
                        <span className="type-mono text-[10px] text-[var(--color-warm-white)]/85 block mt-0.5">
                          {spot.detail}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </m.div>
          </div>

          {/* Mobile Active Hotspot Callout + Quick Switcher */}
          <div className="md:hidden relative p-4 mb-4 border-[1.5px] border-[var(--color-warm-white)] bg-[var(--color-electric-blue)]">
            <p className="type-mono text-[11px] text-[var(--color-warm-white)] m-0">
              <span className="inline-block w-2 h-2 bg-[var(--color-signal-orange)] mr-2" />
              {currentSpot.num} {currentSpot.label} — {currentSpot.detail}
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {HOTSPOTS.map((spot) => (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => activateHotspot(spot)}
                  className={`type-mono text-[10px] px-3 py-2 border cursor-pointer ${
                    activeHotspot === spot.id
                      ? 'bg-[var(--color-warm-white)] text-[var(--color-carbon)] border-[var(--color-warm-white)]'
                      : 'bg-transparent text-[var(--color-warm-white)] border-[var(--color-warm-white)]/60'
                  }`}
                >
                  {spot.num} {spot.label}
                </button>
              ))}
            </div>
          </div>

          {/* Bottom-left CTA row matching Image 3 */}
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onMouseEnter={() => isDesktop && playTick()}
              onClick={() => {
                playPress();
                onToggleBag();
              }}
              aria-pressed={inBag}
              className="type-mono text-[length:var(--text-nav)] text-[var(--color-warm-white)] hover:text-[var(--color-signal-orange)] pb-2.5 border-0 border-b-[3px] border-[var(--color-warm-white)] bg-transparent inline-flex items-center gap-5 cursor-pointer transition-colors duration-150 group"
            >
              <span>{inBag ? 'OBJECT 001 IN BAG' : 'ADD OBJECT 001 TO BAG'}</span>
              <span
                aria-hidden="true"
                className="inline-block w-11 [&>svg]:w-full [&>svg]:h-auto [&>svg]:block transition-transform duration-300 ease-[var(--ease-out)] lg:group-hover:translate-x-[8px]"
                dangerouslySetInnerHTML={{ __html: arrowRightRaw }}
              />
            </button>

            <button
              type="button"
              onMouseEnter={() => isDesktop && playTick()}
              onClick={() => {
                playPress();
                setShowSideView((v) => !v);
              }}
              className="type-mono text-[length:var(--text-micro)] text-[var(--color-warm-white)] border-[1.5px] border-[var(--color-warm-white)]/70 hover:border-[var(--color-warm-white)] bg-transparent px-3.5 py-2 cursor-pointer transition-colors"
            >
              {showSideView ? 'HERO 3/4 VIEW' : 'SIDE ELEVATION'}
            </button>
          </div>
        </div>

        {/* Right Edge Minimal SPEC Table (Cols 10-12 matching Image 3) */}
        <div className="lg:col-span-3 flex flex-col justify-center">
          <div className="mb-4 flex items-center justify-between">
            <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-warm-white)]">
              <span className="inline-block w-1.5 h-1.5 bg-[var(--color-signal-orange)] mr-2" />
              SPEC
            </span>
            <span
              role="status"
              aria-live="polite"
              className="type-mono text-[10px] text-[var(--color-warm-white)]/80"
            >
              {inBag ? 'BAG 01' : 'EDITION 2026'}
            </span>
          </div>

          <RuleReveal className="w-full h-[1px] bg-[var(--color-warm-white)]/70" />
          <table aria-label="Object 001 technical specifications" className="w-full border-collapse">
            <tbody>
              {SPECS.map((row, idx) => (
                <tr key={row.label}>
                  <td className="py-3 border-b-[1px] border-[var(--color-warm-white)]/45">
                    <span className="type-mono text-[10px] text-[var(--color-warm-white)]/70 block mb-1">
                      <ScrambleText
                        text={row.label}
                        triggerOnView
                        delayMs={idx * 60}
                        durationMs={400}
                        soundTicks={false}
                      />
                    </span>
                    <span className="type-mono text-[11px] text-[var(--color-warm-white)] block">
                      {row.num !== undefined ? (
                        <NumberCountUp
                          target={row.num}
                          decimals={row.decimals ?? 0}
                          pad={row.pad ?? 0}
                          suffix={row.suffix ?? ''}
                          delayMs={idx * 60}
                        />
                      ) : (
                        row.textValue
                      )}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
