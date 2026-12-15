import { useEffect, useRef, type ReactNode } from 'react';
import { cancelFrame, frame, m, useInView } from 'framer-motion';
import { EASE_INOUT, EASE_OUT, useMotionControl } from '../context/MotionControlContext';

interface RuleRevealProps {
  className?: string;
  delay?: number;
  origin?: 'left' | 'right';
}

export function RuleReveal({
  className = '',
  delay = 0,
  origin = 'left',
}: RuleRevealProps) {
  const { motionPaused } = useMotionControl();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });

  if (motionPaused) {
    return (
      <div ref={ref} aria-hidden="true">
        <m.div
          className={className}
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.2 }}
        />
      </div>
    );
  }

  return (
    <div ref={ref} aria-hidden="true">
      <m.div
        className={className}
        style={{ transformOrigin: origin }}
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.6, delay, ease: EASE_INOUT }}
      />
    </div>
  );
}

interface ImageClipRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  ready?: boolean;
}

export function ImageClipReveal({
  children,
  className = '',
  delay = 0,
  ready = true,
}: ImageClipRevealProps) {
  const { motionPaused } = useMotionControl();
  const outerRef = useRef<HTMLDivElement | null>(null);
  const clipRef = useRef<HTMLDivElement | null>(null);
  const scaleRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(outerRef, { once: true, amount: 0.15 });
  const visible = inView && ready;

  if (motionPaused) {
    return (
      <div ref={outerRef} className={className}>
        <m.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {children}
        </m.div>
      </div>
    );
  }

  return (
    <div ref={outerRef} className={`overflow-hidden ${className}`}>
      <m.div
        ref={clipRef}
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        animate={
          visible
            ? { clipPath: 'inset(0% 0% 0% 0%)' }
            : { clipPath: 'inset(100% 0% 0% 0%)' }
        }
        transition={{ duration: 0.9, delay, ease: EASE_OUT }}
        onAnimationStart={() => {
          if (clipRef.current) clipRef.current.style.willChange = 'clip-path';
        }}
        onAnimationComplete={() => {
          if (clipRef.current) clipRef.current.style.willChange = 'auto';
        }}
      >
        <m.div
          ref={scaleRef}
          initial={{ scale: 1.15 }}
          animate={visible ? { scale: 1 } : { scale: 1.15 }}
          transition={{ duration: 0.9, delay, ease: EASE_OUT }}
          onAnimationStart={() => {
            if (scaleRef.current) scaleRef.current.style.willChange = 'transform';
          }}
          onAnimationComplete={() => {
            if (scaleRef.current) scaleRef.current.style.willChange = 'auto';
          }}
        >
          {children}
        </m.div>
      </m.div>
    </div>
  );
}

interface DisplayLineRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  block?: boolean;
}

export function DisplayLineReveal({
  children,
  className = '',
  delay = 0,
  block = true,
}: DisplayLineRevealProps) {
  const { motionPaused } = useMotionControl();
  const outerRef = useRef<HTMLSpanElement | null>(null);
  const innerRef = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(outerRef, { once: true, amount: 0.25 });

  return (
    <span
      ref={outerRef}
      className={`${block ? 'block' : 'inline-block align-bottom'} overflow-hidden`}
    >
      <m.span
        ref={innerRef}
        className={`${block ? 'block' : 'inline-block'} ${className}`}
        initial={motionPaused ? { opacity: 0 } : { y: '105%' }}
        animate={
          motionPaused
            ? { opacity: inView ? 1 : 0 }
            : { y: inView ? '0%' : '105%' }
        }
        transition={{
          duration: motionPaused ? 0.2 : 0.8,
          delay: motionPaused ? 0 : delay,
          ease: EASE_OUT,
        }}
        onAnimationStart={() => {
          if (innerRef.current && !motionPaused) innerRef.current.style.willChange = 'transform';
        }}
        onAnimationComplete={() => {
          if (innerRef.current) innerRef.current.style.willChange = 'auto';
        }}
      >
        {children}
      </m.span>
    </span>
  );
}

interface NumberCountUpProps {
  target: number;
  decimals?: number;
  pad?: number;
  prefix?: string;
  suffix?: string;
  delayMs?: number;
  className?: string;
}

export function NumberCountUp({
  target,
  decimals = 0,
  pad = 0,
  prefix = '',
  suffix = '',
  delayMs = 0,
  className = '',
}: NumberCountUpProps) {
  const { motionPaused } = useMotionControl();
  const ref = useRef<HTMLSpanElement | null>(null);
  const hasPlayed = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const formatNum = (val: number) => {
      const fixed = val.toFixed(decimals);
      if (pad > 0 && decimals === 0) {
        return `${prefix}${String(Math.round(val)).padStart(pad, '0')}${suffix}`;
      }
      return `${prefix}${fixed}${suffix}`;
    };
    const finalStr = formatNum(target);
    if (motionPaused) {
      el.textContent = finalStr;
      return;
    }

    let frameTask: (() => void) | null = null;
    let timer = 0;

    const startCount = () => {
      if (hasPlayed.current) return;
      hasPlayed.current = true;
      timer = window.setTimeout(() => {
        const start = performance.now();
        const duration = 600;
        const tick = () => {
          const t = Math.min(1, (performance.now() - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = formatNum(target * eased);
          if (t >= 1 && frameTask) {
            cancelFrame(frameTask);
            frameTask = null;
            el.textContent = finalStr;
          }
        };
        frameTask = tick;
        frame.update(tick, true);
      }, delayMs);
    };

    const obs =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              if (entry.isIntersecting) {
                obs?.disconnect();
                startCount();
              }
            },
            { threshold: 0.25 },
          )
        : null;
    if (obs) obs.observe(el);
    else startCount();

    return () => {
      obs?.disconnect();
      window.clearTimeout(timer);
      if (frameTask) cancelFrame(frameTask);
      el.textContent = finalStr;
      hasPlayed.current = false;
    };
  }, [decimals, delayMs, motionPaused, pad, prefix, suffix, target]);

  const initialStr =
    pad > 0 && decimals === 0
      ? `${prefix}${String(Math.round(target)).padStart(pad, '0')}${suffix}`
      : `${prefix}${target.toFixed(decimals)}${suffix}`;

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {initialStr}
    </span>
  );
}
