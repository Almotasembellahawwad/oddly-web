import { useCallback, useEffect, useRef } from 'react';
import { cancelFrame, frame } from 'framer-motion';
import { useMotionControl } from '../context/MotionControlContext';
import { useSound } from '../context/SoundContext';

// Pure Latin WOFF2 glyph subset so scrambling never triggers fallback font relayout
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0138X/#+-';

interface ScrambleTextProps {
  text: string;
  className?: string;
  delayMs?: number;
  durationMs?: number;
  triggerOnHover?: boolean;
  twoFrameHover?: boolean;
  hoverOnly?: boolean;
  triggerOnView?: boolean;
  ready?: boolean;
  reigniteKey?: number;
  isActive?: boolean;
  soundTicks?: boolean;
}

export function ScrambleText({
  text,
  className = '',
  delayMs = 0,
  durationMs = 400,
  triggerOnHover = false,
  twoFrameHover = false,
  hoverOnly = false,
  triggerOnView = false,
  ready = true,
  reigniteKey = 0,
  isActive = true,
  soundTicks = true,
}: ScrambleTextProps) {
  const { motionPaused, isDesktop } = useMotionControl();
  const { playScrambleTick, playScrambleLock } = useSound();

  const effectiveDuration = !isDesktop ? Math.min(durationMs, 300) : durationMs;
  const ref = useRef<HTMLSpanElement | null>(null);
  const visualRef = useRef<HTMLSpanElement | null>(null);

  const frameTaskRef = useRef<(() => void) | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const hoverTimersRef = useRef<number[]>([]);
  const hasRunInitial = useRef(false);
  const lastReignite = useRef(reigniteKey);
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;

  const setVisualText = useCallback((val: string) => {
    if (visualRef.current && visualRef.current.textContent !== val) {
      visualRef.current.textContent = val;
    }
  }, []);

  const unlockContainment = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.minWidth = '';
    el.style.contain = '';
  }, []);

  const clearPending = useCallback(() => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (frameTaskRef.current) {
      cancelFrame(frameTaskRef.current);
      frameTaskRef.current = null;
    }
    hoverTimersRef.current.forEach((id) => window.clearTimeout(id));
    hoverTimersRef.current = [];
    unlockContainment();
  }, [unlockContainment]);

  const lockContainment = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0) {
      el.style.minWidth = `${Math.ceil(rect.width)}px`;
      el.style.contain = 'layout style';
    }
  }, []);

  const runScramble = useCallback(
    (framesOnly = false) => {
      clearPending();
      if (motionPaused || !isActiveRef.current) {
        setVisualText(text);
        return;
      }

      lockContainment();

      if (framesOnly) {
        const makeFrame = () =>
          text
            .split('')
            .map((ch) =>
              ch === ' ' || ch === '.' || ch === ','
                ? ch
                : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)],
            )
            .join('');
        setVisualText(makeFrame());
        const t1 = window.setTimeout(() => setVisualText(makeFrame()), 48);
        const t2 = window.setTimeout(() => {
          setVisualText(text);
          unlockContainment();
        }, 96);
        hoverTimersRef.current.push(t1, t2);
        return;
      }

      const start = performance.now();
      const chars = text.split('');
      const maxTicks = Math.min(12, Math.max(8, chars.length));
      let lastTickStep = -1;
      let lastRenderTime = 0;

      // Uses Motion's unified RAF ticker (zero extra requestAnimationFrame loops)
      const step = () => {
        const now = performance.now();
        if (!isActiveRef.current) {
          setVisualText(text);
          unlockContainment();
          frameTaskRef.current = null;
          return;
        }
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / effectiveDuration);
        if (progress < 1 && now - lastRenderTime < 45) {
          return;
        }
        lastRenderTime = now;
        const lockedCount = Math.floor(progress * chars.length);

        let next = '';
        for (let i = 0; i < chars.length; i++) {
          const ch = chars[i];
          if (ch === ' ' || ch === '.' || ch === ',' || i < lockedCount) {
            next += ch;
          } else {
            next += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          }
        }

        setVisualText(next);

        if (soundTicks) {
          const tickStep = Math.floor(progress * maxTicks);
          if (tickStep > lastTickStep && progress < 1) {
            lastTickStep = tickStep;
            playScrambleTick(tickStep);
          }
        }

        if (progress >= 1) {
          if (frameTaskRef.current) {
            cancelFrame(frameTaskRef.current);
            frameTaskRef.current = null;
          }
          setVisualText(text);
          unlockContainment();
          if (soundTicks) playScrambleLock();
        }
      };

      frameTaskRef.current = step;
      frame.update(step, true);
    },
    [
      clearPending,
      effectiveDuration,
      lockContainment,
      motionPaused,
      playScrambleLock,
      playScrambleTick,
      setVisualText,
      soundTicks,
      text,
      unlockContainment,
    ],
  );

  const revert = useCallback(() => {
    clearPending();
    setVisualText(text);
    hasRunInitial.current = false;
  }, [clearPending, setVisualText, text]);

  // Trigger once on mount or once at 25% in view via native IntersectionObserver (StrictMode-idempotent)
  useEffect(() => {
    if (motionPaused) {
      setVisualText(text);
      return;
    }
    if (!ready) return;
    if ((twoFrameHover || hoverOnly) && !triggerOnView) return;

    const triggerOnce = () => {
      if (hasRunInitial.current) return;
      hasRunInitial.current = true;
      timeoutRef.current = window.setTimeout(() => {
        runScramble(false);
      }, delayMs);
    };

    if (!triggerOnView) {
      triggerOnce();
      return () => revert();
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      triggerOnce();
      return () => revert();
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          obs.disconnect();
          triggerOnce();
        }
      },
      { threshold: 0.2 },
    );
    obs.observe(el);

    return () => {
      obs.disconnect();
      revert();
    };
  }, [delayMs, hoverOnly, motionPaused, ready, revert, runScramble, setVisualText, text, triggerOnView, twoFrameHover]);

  useEffect(() => {
    if (reigniteKey === lastReignite.current) return;
    lastReignite.current = reigniteKey;
    if (motionPaused) return;
    const t = window.setTimeout(() => runScramble(false), delayMs);
    return () => {
      window.clearTimeout(t);
      revert();
    };
  }, [delayMs, motionPaused, reigniteKey, revert, runScramble]);

  useEffect(() => {
    if (!isActive) {
      revert();
    }
  }, [isActive, revert]);

  const onHover = () => {
    if (!isDesktop) return;
    if (twoFrameHover) runScramble(true);
    else if (triggerOnHover) runScramble(false);
  };

  return (
    <span
      ref={ref}
      className={`inline-block align-top ${className}`}
      onMouseEnter={triggerOnHover || twoFrameHover ? onHover : undefined}
      onFocus={triggerOnHover || twoFrameHover ? onHover : undefined}
    >
      <span ref={visualRef}>{text}</span>
    </span>
  );
}
