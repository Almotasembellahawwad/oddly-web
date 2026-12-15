import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { m, useMotionValue, useSpring } from 'framer-motion';
import { EASE_OUT, useMotionControl } from '../context/MotionControlContext';

export type CursorMode = 'hidden' | 'ring' | 'DRAG' | 'OPEN' | 'TURN IT UP';

interface CursorContextValue {
  setCursorMode: (mode: CursorMode) => void;
}

const CursorContext = createContext<CursorContextValue>({
  setCursorMode: () => {},
});

function ProductCursorOverlay({
  subscribe,
}: {
  subscribe: (fn: (next: CursorMode) => void) => () => void;
}) {
  const { motionPaused, isTouch, isDesktop } = useMotionControl();
  const [mode, setMode] = useState<CursorMode>('hidden');

  const mx = useMotionValue(-100);
  const my = useMotionValue(-100);
  // Overdamped spring (zeta > 1): fast, mechanical, zero overshoot
  const sx = useSpring(mx, { stiffness: 750, damping: 55, mass: 0.3 });
  const sy = useSpring(my, { stiffness: 750, damping: 55, mass: 0.3 });

  useEffect(() => {
    return subscribe((next) => {
      if (isTouch || !isDesktop || motionPaused) {
        setMode('hidden');
      } else {
        setMode(next);
      }
    });
  }, [isDesktop, isTouch, motionPaused, subscribe]);

  const active = mode !== 'hidden' && !isTouch && isDesktop && !motionPaused;
  const expanded = mode === 'DRAG' || mode === 'OPEN' || mode === 'TURN IT UP';

  useEffect(() => {
    if (!active) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mx.set(e.clientX);
      my.set(e.clientY);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [active, mx, my]);

  if (!active) return null;

  return (
    <m.div
      aria-hidden="true"
      className="fixed left-0 top-0 z-[95] pointer-events-none select-none hidden lg:flex items-center justify-center -translate-x-1/2 -translate-y-1/2"
      style={{ x: sx, y: sy }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
    >
      <m.div
        className="w-[56px] h-[56px] rounded-full border-[1.5px] border-[var(--color-warm-white)] flex items-center justify-center bg-[var(--color-carbon)]/30"
        animate={{ scale: expanded ? 1 : 12 / 56 }}
        transition={{ duration: 0.3, ease: EASE_OUT }}
      >
        <m.span
          className="type-mono text-[9px] tracking-[0.1em] text-[var(--color-warm-white)] text-center leading-tight px-1"
          animate={{ opacity: expanded ? 1 : 0 }}
          transition={{ duration: 0.15 }}
        >
          {expanded ? mode : ''}
        </m.span>
      </m.div>
    </m.div>
  );
}

export function CustomCursorProvider({ children }: { children: ReactNode }) {
  const listenersRef = useRef<Set<(mode: CursorMode) => void>>(new Set());

  const setCursorMode = useCallback((next: CursorMode) => {
    listenersRef.current.forEach((fn) => fn(next));
  }, []);

  const subscribe = useCallback((fn: (mode: CursorMode) => void) => {
    listenersRef.current.add(fn);
    return () => {
      listenersRef.current.delete(fn);
    };
  }, []);

  const ctxValue = useMemo(() => ({ setCursorMode }), [setCursorMode]);

  return (
    <CursorContext.Provider value={ctxValue}>
      {children}
      <ProductCursorOverlay subscribe={subscribe} />
    </CursorContext.Provider>
  );
}

export function useProductCursor() {
  return useContext(CursorContext);
}
