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

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
export const EASE_INOUT = [0.65, 0, 0.35, 1] as const;

interface MotionControlValue {
  motionPaused: boolean;
  osReducedMotion: boolean;
  userPaused: boolean;
  toggleUserPause: () => void;
  isTouch: boolean;
  isDesktop: boolean;
  scrollTo: (target: string | number) => void;
  registerScrollTo: (fn: ((target: string | number) => void) | null) => void;
}

const MotionControlContext = createContext<MotionControlValue>({
  motionPaused: false,
  osReducedMotion: false,
  userPaused: false,
  toggleUserPause: () => {},
  isTouch: false,
  isDesktop: true,
  scrollTo: () => {},
  registerScrollTo: () => {},
});

export function MotionControlProvider({ children }: { children: ReactNode }) {
  const [osReducedMotion, setOsReducedMotion] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [userPaused, setUserPaused] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const lenisScrollToRef = useRef<((t: string | number) => void) | null>(null);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setOsReducedMotion(preference.matches);
    preference.addEventListener('change', sync);
    sync();
    return () => preference.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const updateEnv = () => {
      const fine = window.matchMedia('(pointer: fine)').matches;
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      setIsTouch(coarse && !fine);
      setIsDesktop(window.innerWidth >= 1024);
    };
    updateEnv();
    window.addEventListener('resize', updateEnv, { passive: true });
    return () => window.removeEventListener('resize', updateEnv);
  }, []);

  const motionPaused = osReducedMotion || userPaused;

  const toggleUserPause = useCallback(() => {
    setUserPaused((p) => !p);
  }, []);

  const registerScrollTo = useCallback((fn: ((target: string | number) => void) | null) => {
    lenisScrollToRef.current = fn;
  }, []);

  const scrollTo = useCallback(
    (target: string | number) => {
      if (lenisScrollToRef.current && !motionPaused && !isTouch) {
        lenisScrollToRef.current(target);
        return;
      }
      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: motionPaused ? 'auto' : 'smooth' });
        return;
      }
      const el = document.querySelector(target);
      if (el) {
        el.scrollIntoView({ behavior: motionPaused ? 'auto' : 'smooth' });
      }
    },
    [isTouch, motionPaused],
  );

  const value = useMemo(
    () => ({
      motionPaused,
      osReducedMotion,
      userPaused,
      toggleUserPause,
      isTouch,
      isDesktop,
      scrollTo,
      registerScrollTo,
    }),
    [
      isDesktop,
      isTouch,
      motionPaused,
      osReducedMotion,
      registerScrollTo,
      scrollTo,
      toggleUserPause,
      userPaused,
    ],
  );

  return (
    <MotionControlContext.Provider value={value}>
      {children}
    </MotionControlContext.Provider>
  );
}

export function useMotionControl() {
  return useContext(MotionControlContext);
}
