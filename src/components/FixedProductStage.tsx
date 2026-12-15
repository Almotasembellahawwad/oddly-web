import { sitePath } from '../sitePath';
import { useEffect, useRef } from 'react';
import {
  cubicBezier,
  m,
  useAnimationFrame,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { EASE_INOUT, EASE_OUT, useMotionControl } from '../context/MotionControlContext';
import { useSound } from '../context/SoundContext';
import { useProductCursor } from './ProductCursor';
import { ProductShadow } from './ProductShadow';

const easeInOutBez = cubicBezier(0.65, 0, 0.35, 1);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

const CX = 500;
const CY = 400;
const RX = 440;
const RY = 230;
const TILT_RAD = (-24 * Math.PI) / 180;
const COS_T = Math.cos(TILT_RAD);
const SIN_T = Math.sin(TILT_RAD);
const T0 = 3.473;

function getDotPctCoords(theta: number) {
  const lx = RX * Math.cos(theta);
  const ly = RY * Math.sin(theta);
  const x = CX + lx * COS_T - ly * SIN_T;
  const y = CY + lx * SIN_T + ly * COS_T;
  // Return normalized % coordinates in the 1000x800 orbit box so the dot moves as a pure HTML GPU layer
  return { xPct: x / 10, yPct: y / 8 };
}

function OrbitEllipseStatic() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1000 800"
      fill="none"
      className="w-full h-full block"
    >
      <ellipse
        cx="500"
        cy="400"
        rx="440"
        ry="230"
        transform="rotate(-24 500 400)"
        stroke="#FF641C"
        strokeWidth="2.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

interface FixedProductStageProps {
  corridorProgress: MotionValue<number>;
  heroScrollProgress: MotionValue<number>;
  inlineMode?: boolean;
  pointerNX: MotionValue<number>;
  pointerNY: MotionValue<number>;
}

export function FixedProductStage({
  corridorProgress,
  heroScrollProgress,
  inlineMode = false,
  pointerNX,
  pointerNY,
}: FixedProductStageProps) {
  const { motionPaused, isDesktop, isTouch } = useMotionControl();
  const { playTick, playSweep, playPress } = useSound();
  const { setCursorMode } = useProductCursor();

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const hitAreaRef = useRef<HTMLDivElement | null>(null);
  const orbitBackWrapRef = useRef<HTMLDivElement | null>(null);
  const dotBackRef = useRef<HTMLDivElement | null>(null);
  const dotFrontRef = useRef<HTMLDivElement | null>(null);
  const inHeroOrWipeRef = useRef(true);
  const orbitVisibleRef = useRef(true);
  const willChangeTimerRef = useRef<number | null>(null);
  const orbitSizeRef = useRef({ w: 0, h: 0 });
  const viewportRef = useRef({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  });
  const angleRef = useRef(T0);
  const sweepTriggeredRef = useRef(false);

  const orbitPrecess = useMotionValue(0);

  // Cache viewport and orbit container sizes outside animation/scroll loops
  useEffect(() => {
    const syncViewport = () => {
      viewportRef.current = { w: window.innerWidth || 1440, h: window.innerHeight || 900 };
    };
    syncViewport();
    window.addEventListener('resize', syncViewport, { passive: true });
    return () => window.removeEventListener('resize', syncViewport);
  }, []);

  useEffect(() => {
    const el = orbitBackWrapRef.current;
    if (!el) return;
    const syncSize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      orbitSizeRef.current = { w, h };
      const { xPct, yPct } = getDotPctCoords(angleRef.current);
      const tr = `translate3d(${((xPct / 100) * w).toFixed(1)}px, ${((yPct / 100) * h).toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (dotBackRef.current) dotBackRef.current.style.transform = tr;
      if (dotFrontRef.current) dotFrontRef.current.style.transform = tr;
    };
    syncSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);

  // Overdamped pointer parallax (no overshoot)
  const parallaxFactor = isDesktop ? 1 : 0.5;
  const targetPX = useTransform(pointerNX, [-1, 1], [-12 * parallaxFactor, 12 * parallaxFactor]);
  const targetPY = useTransform(pointerNY, [-1, 1], [-8 * parallaxFactor, 8 * parallaxFactor]);
  const targetRot = useTransform(pointerNX, [-1, 1], [-3 * parallaxFactor, 3 * parallaxFactor]);
  const px = useSpring(targetPX, { stiffness: 120, damping: 30, mass: 0.3 });
  const py = useSpring(targetPY, { stiffness: 120, damping: 30, mass: 0.3 });
  const pRot = useSpring(targetRot, { stiffness: 120, damping: 30, mass: 0.3 });

  // Step 2 explicit corridor choreography (0-0.25 wipe approach, 0.25-0.50 upward-right exit, 0 opacity by 0.50)
  const scrubScale = useTransform(corridorProgress, (p) => {
    if (p <= 0.25) return 1 + 0.35 * easeInOutBez(clamp01(p / 0.25));
    return 1.35 + (0.8 - 1.35) * easeInOutBez(clamp01((p - 0.25) / 0.25));
  });
  const scrubX = useTransform(corridorProgress, (p) => {
    const vw = viewportRef.current.w;
    if (p <= 0.25) return easeInOutBez(clamp01(p / 0.25)) * (vw * 0.08);
    return (0.08 + 0.24 * easeInOutBez(clamp01((p - 0.25) / 0.25))) * vw;
  });
  const scrubY = useTransform(corridorProgress, (p) => {
    const vh = viewportRef.current.h;
    if (p <= 0.25) return easeInOutBez(clamp01(p / 0.25)) * (vh * -0.06);
    return (-0.06 - 1.14 * easeInOutBez(clamp01((p - 0.25) / 0.25))) * vh;
  });
  const scrubRot = useTransform(corridorProgress, (p) => {
    if (p <= 0.25) return -6 * easeInOutBez(clamp01(p / 0.25));
    return -6 - 6 * easeInOutBez(clamp01((p - 0.25) / 0.25));
  });
  const orbitFade = useTransform(heroScrollProgress, [0, 0.3], [1, 0]);
  const shadowFade = useTransform(corridorProgress, [0, 0.26], [0.82, 0]);
  // Fade product to 0 strictly in the last 30% of the [0.25, 0.50] exit window (0.425 -> 0.50)
  const layerOpacity = useTransform(corridorProgress, (p) => {
    if (p <= 0.425) return 1;
    return 1 - easeInOutBez(clamp01((p - 0.425) / 0.075));
  });

  const markMoving = () => {
    const el = wrapperRef.current;
    if (!el) return;
    if (el.style.willChange !== 'transform') el.style.willChange = 'transform';
    if (willChangeTimerRef.current) window.clearTimeout(willChangeTimerRef.current);
    willChangeTimerRef.current = window.setTimeout(() => {
      if (wrapperRef.current) wrapperRef.current.style.willChange = 'auto';
    }, 450);
  };

  useMotionValueEvent(corridorProgress, 'change', (v) => {
    markMoving();
    const visible = v < 0.5;
    inHeroOrWipeRef.current = visible;
    if (hitAreaRef.current) {
      hitAreaRef.current.style.pointerEvents = visible ? 'auto' : 'none';
    }
  });

  useMotionValueEvent(heroScrollProgress, 'change', (v) => {
    orbitVisibleRef.current = v < 0.32;
    if (v > 0.12 && v < 0.92 && !sweepTriggeredRef.current) {
      sweepTriggeredRef.current = true;
      playSweep(0.35);
    } else if (v <= 0.04) {
      sweepTriggeredRef.current = false;
    }
  });

  // Shares Framer Motion's single unified RAF loop; moves GPU HTML dot div without layout reads or SVG repaint
  useAnimationFrame((time, delta) => {
    if (motionPaused || !inHeroOrWipeRef.current || !orbitVisibleRef.current || time < 1000) return;
    const dt = Math.min(0.05, delta / 1000);
    angleRef.current = (angleRef.current + dt * ((2 * Math.PI) / 16)) % (2 * Math.PI);
    const { xPct, yPct } = getDotPctCoords(angleRef.current);
    const { w, h } = orbitSizeRef.current;
    if (w > 0 && h > 0) {
      const tr = `translate3d(${((xPct / 100) * w).toFixed(1)}px, ${((yPct / 100) * h).toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (dotBackRef.current) dotBackRef.current.style.transform = tr;
      if (dotFrontRef.current) dotFrontRef.current.style.transform = tr;
    }
    if (heroScrollProgress.get() < 0.02) {
      orbitPrecess.set(Math.sin(angleRef.current) * 3.5);
    }
  });

  const useFixedDesktopLayer = !inlineMode && isDesktop && !motionPaused;

  return (
    <m.div
      ref={wrapperRef}
      className={
        useFixedDesktopLayer
          ? 'fixed left-[40.3vw] top-[52vh] -translate-y-1/2 w-[54.4vw] select-none z-25 pointer-events-none'
          : 'relative lg:absolute lg:left-[40.3vw] lg:top-[52%] lg:-translate-y-1/2 w-full max-w-[34rem] mx-auto lg:max-w-none lg:mx-0 lg:w-[54.4vw] select-none z-20 mt-4 lg:mt-0'
      }
      style={
        useFixedDesktopLayer
          ? {
              scale: scrubScale,
              x: scrubX,
              y: scrubY,
              rotate: scrubRot,
              opacity: layerOpacity,
            }
          : undefined
      }
    >
      {/* Mobile gentle 6s float (+-6px) */}
      <m.div
        className="relative w-full"
        animate={!isDesktop && !motionPaused ? { y: [-6, 6, -6] } : { y: 0 }}
        transition={
          !isDesktop && !motionPaused
            ? { duration: 6, repeat: Infinity, ease: EASE_INOUT }
            : { duration: 0.2 }
        }
      >
        <m.div
          className="relative w-full"
          style={
            motionPaused || isTouch
              ? undefined
              : {
                  x: px,
                  y: py,
                  rotate: pRot,
                }
          }
        >
          {/* Orbit Back Layer (static SVG + independent GPU dot layer) */}
          <m.div
            ref={orbitBackWrapRef}
            aria-hidden="true"
            className="absolute left-[8.8%] top-[10.8%] w-[79.8%] aspect-[1000/800] z-0 pointer-events-none"
            style={
              motionPaused
                ? undefined
                : {
                    rotate: orbitPrecess,
                    opacity: useFixedDesktopLayer ? orbitFade : 1,
                  }
            }
            initial={motionPaused ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: motionPaused ? 0.2 : 0.75,
              delay: motionPaused ? 0 : 1.0,
              ease: EASE_OUT,
            }}
          >
            <OrbitEllipseStatic />
            <div
              ref={dotBackRef}
              className="absolute left-0 top-0 w-[2%] aspect-square rounded-full bg-[var(--color-signal-orange)]"
              style={{ transform: 'translate3d(10.95%, 55.05%, 0)' }}
            />
          </m.div>

          {/* Pre-rendered Soft Deep Blue Product Shadow (opacity only, zero CSS blur) */}
          <m.div
            aria-hidden="true"
            className="absolute left-[14%] bottom-[8%] w-[72%] h-[28%] z-[5] pointer-events-none"
            style={useFixedDesktopLayer ? { opacity: shadowFade } : undefined}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.85 }}
            transition={{
              duration: motionPaused ? 0.2 : 0.7,
              delay: motionPaused ? 0 : 0.45,
            }}
          >
            <ProductShadow className="w-full h-full" />
          </m.div>

          {/* Object 001 Hero Image */}
          <m.div
            ref={hitAreaRef}
            className="relative z-10 w-full oddly-product-hitarea pointer-events-auto"
            style={{ willChange: motionPaused ? 'auto' : 'transform, opacity' }}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse' && isDesktop && !motionPaused && inHeroOrWipeRef.current) {
                setCursorMode('ring');
                playTick();
              }
            }}
            onPointerLeave={() => setCursorMode('hidden')}
            onClick={() => playPress()}
            initial={
              motionPaused
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    x: 72,
                    scale: 1.08,
                    rotate: 4,
                    clipPath: 'inset(0% 0% 0% 100%)',
                  }
            }
            animate={
              motionPaused
                ? { opacity: 1 }
                : {
                    opacity: 1,
                    x: 0,
                    scale: 1,
                    rotate: 0,
                    clipPath: 'inset(0% 0% 0% 0%)',
                  }
            }
            transition={{
              duration: motionPaused ? 0.2 : 0.7,
              delay: motionPaused ? 0 : 0.3,
              ease: EASE_OUT,
            }}
            onAnimationComplete={() => {
              if (hitAreaRef.current) hitAreaRef.current.style.willChange = 'auto';
            }}
          >
            <img
              src={sitePath('/images/object-001/orbit/frame-000.webp')}
              alt="ODDLY Object 001 portable speaker in orange anodised aluminium"
              width={800}
              height={525}
              fetchPriority="high"
              draggable={false}
              className="block w-full h-auto"
            />
          </m.div>

          {/* Orbit Front Layer */}
          <m.div
            aria-hidden="true"
            className="absolute left-[8.8%] top-[10.8%] w-[79.8%] aspect-[1000/800] z-20 pointer-events-none"
            style={{
              clipPath: 'polygon(0% 56%, 100% 48%, 100% 100%, 0% 100%)',
              opacity: useFixedDesktopLayer ? orbitFade : 1,
            }}
          >
            <m.div
              className="relative w-full h-full"
              style={motionPaused ? undefined : { rotate: orbitPrecess }}
              initial={motionPaused ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: motionPaused ? 0.2 : 0.75,
                delay: motionPaused ? 0 : 1.0,
                ease: EASE_OUT,
              }}
            >
              <OrbitEllipseStatic />
              <div
                ref={dotFrontRef}
                className="absolute left-0 top-0 w-[2%] aspect-square rounded-full bg-[var(--color-signal-orange)]"
                style={{ transform: 'translate3d(10.95%, 55.05%, 0)' }}
              />
            </m.div>
          </m.div>
        </m.div>
      </m.div>
    </m.div>
  );
}
