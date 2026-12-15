import { sitePath } from '../sitePath';
import { useEffect, useRef, useState } from 'react';
import {
  animate,
  m,
  useMotionValue,
  useMotionValueEvent,
  type MotionValue,
} from 'framer-motion';
import wordmarkBlueRaw from '../assets/logo/oddly_wordmark_blue.svg?raw';
import wordmarkWarmRaw from '../assets/logo/oddly_wordmark_warmwhite.svg?raw';
import { EASE_OUT, useMotionControl } from '../context/MotionControlContext';
import { useSound } from '../context/SoundContext';
import { ScrambleText } from './ScrambleText';

interface HeaderProps {
  scrollY: MotionValue<number>;
  bagCount: number;
  pathname: string;
  onBagClick?: () => void;
}

function RollingDigits({ value }: { value: string }) {
  const { motionPaused } = useMotionControl();
  return (
    <span className="inline-flex overflow-hidden h-[1.2em] leading-[1.2em] tabular-nums">
      {value.split('').map((digit, idx) => (
        <span key={idx} className="relative inline-block w-[0.65em] h-[1.2em] overflow-hidden">
          <m.span
            key={`${idx}-${digit}`}
            initial={motionPaused ? { opacity: 0.7 } : { y: '100%' }}
            animate={{ y: '0%' }}
            transition={{ duration: motionPaused ? 0.15 : 0.25, ease: EASE_OUT }}
            className="block text-center"
          >
            {digit}
          </m.span>
        </span>
      ))}
    </span>
  );
}

const NAV_LINKS = [
  { label: 'OBJECTS', href: '/objects' },
  { label: 'SOUND LAB', href: '/sound-lab' },
  { label: 'PROCESS', href: '/process' },
  { label: 'ABOUT', href: '/about' },
];

export function Header({ scrollY, bagCount, pathname, onBagClick }: HeaderProps) {
  const { motionPaused, scrollTo } = useMotionControl();
  const { soundOn, toggleSound, playTick, playPress } = useSound();
  const headerY = useMotionValue('0%');
  const headerRef = useRef<HTMLElement | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const home = pathname === '/';
  const current = (href: string) => pathname === href || pathname.startsWith(href + '/');

  const lastYRef = useRef(0);
  const isHiddenRef = useRef(false);

  const formattedCount = String(bagCount).padStart(2, '0');

  // Toggle CSS data-theme via IntersectionObserver without triggering React re-renders
  useEffect(() => {
    const studyEl = document.getElementById('material-study');
    const hdr = headerRef.current;
    if (!studyEl || !hdr || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (headerRef.current) {
          headerRef.current.dataset.theme = entry.isIntersecting ? 'light' : 'dark';
        }
      },
      { rootMargin: '-48px 0px -88% 0px', threshold: 0 },
    );
    obs.observe(studyEl);
    return () => obs.disconnect();
  }, []);

  // Zero React state updates inside scroll handler: animate motion value directly
  useMotionValueEvent(scrollY, 'change', (latest) => {
    if (!home || motionPaused || mobileMenuOpen) return;
    const prev = lastYRef.current;
    lastYRef.current = latest;

    if (latest < 64) {
      if (isHiddenRef.current) {
        isHiddenRef.current = false;
        animate(headerY, '0%', { duration: motionPaused ? 0.15 : 0.3, ease: EASE_OUT });
      }
      return;
    }
    if (latest > prev + 6 && !isHiddenRef.current) {
      isHiddenRef.current = true;
      animate(headerY, '-100%', { duration: motionPaused ? 0.15 : 0.3, ease: EASE_OUT });
    } else if (latest < prev - 6 && isHiddenRef.current) {
      isHiddenRef.current = false;
      animate(headerY, '0%', { duration: motionPaused ? 0.15 : 0.3, ease: EASE_OUT });
    }
  });

  useEffect(() => {
    if (motionPaused) {
      isHiddenRef.current = false;
      headerY.set('0%');
    }
  }, [headerY, motionPaused]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileMenuOpen(false);
    playPress();
    if (href.startsWith('#')) {
      e.preventDefault();
      scrollTo(href);
    }
  };

  const inkText =
    'text-[var(--color-warm-white)] group-data-[theme=light]/hdr:text-[var(--color-carbon)]';
  const inkLine =
    'bg-[var(--color-warm-white)] group-data-[theme=light]/hdr:bg-[var(--color-carbon)]';
  const inkBorder =
    'border-[var(--color-warm-white)] group-data-[theme=light]/hdr:border-[var(--color-carbon)]';

  return (
    <m.header
      ref={headerRef}
      data-theme="dark"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: motionPaused ? 0.2 : 0.3, ease: EASE_OUT }}
      style={{ y: headerY }}
      onFocusCapture={() => {
        if (isHiddenRef.current) {
          isHiddenRef.current = false;
          animate(headerY, '0%', { duration: 0.2, ease: EASE_OUT });
        }
      }}
      data-inner={!home || undefined}
      className="oddly-site-header group/hdr fixed top-0 left-0 right-0 z-45 w-full pl-[clamp(1.25rem,5.47vw,8.75rem)] pr-[clamp(1.25rem,8.1vw,13rem)] pt-[clamp(1.25rem,2.73vw,4.375rem)] pb-[clamp(0.65rem,0.9vw,1.35rem)] bg-transparent data-[theme=light]:bg-[var(--color-warm-white)]"
    >
      <div className="flex items-center w-full">
        {/* Static ODDLY® Wordmark (CSS-toggled between light/dark without React re-render) */}
        <a
          href={sitePath('/')}
          aria-label="ODDLY home"
          onClick={(e) => handleNavClick(e, '/')}
          className="shrink-0 block w-[clamp(7.5rem,11.72vw,18.75rem)]"
        >
          <span
            className="block group-data-[theme=light]/hdr:hidden w-full h-auto [&>svg]:w-full [&>svg]:h-auto [&>svg]:block"
            dangerouslySetInnerHTML={{ __html: wordmarkWarmRaw }}
          />
          <span
            aria-hidden="true"
            className="hidden group-data-[theme=light]/hdr:block w-full h-auto [&>svg]:w-full [&>svg]:h-auto [&>svg]:block"
            dangerouslySetInnerHTML={{ __html: wordmarkBlueRaw }}
          />
        </a>

        {/* Technical horizontal rule */}
        <div
          aria-hidden="true"
          className={`hidden lg:block flex-1 h-[1.5px] ${inkLine} ml-[clamp(1.5rem,3.16vw,5.0625rem)] mr-[clamp(1.5rem,4.2vw,6.8rem)]`}
        />

        {/* Desktop Nav + Sound Toggle + Bag Counter */}
        <div className="ml-auto lg:ml-0 flex items-center shrink-0">
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-[clamp(1rem,2.2vw,3.5rem)]"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={sitePath(item.href)}
                aria-label={item.label}
                aria-current={current(item.href) ? 'page' : undefined}
                onMouseEnter={playTick}
                onClick={(e) => handleNavClick(e, item.href)}
                className={`relative group type-mono text-[length:var(--text-nav)] ${inkText} hover:text-[var(--color-signal-orange)] transition-colors duration-150 whitespace-nowrap no-underline py-1`}
              >
                <ScrambleText text={item.label} twoFrameHover soundTicks={false} />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 right-0 bottom-0 h-[1.5px] bg-[var(--color-signal-orange)] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-150"
                />
              </a>
            ))}
          </nav>

          {/* Desktop Sound Toggle */}
          <button
            type="button"
            onMouseEnter={playTick}
            onClick={() => toggleSound()}
            aria-pressed={soundOn}
            className={`hidden lg:inline-flex items-center gap-2 type-mono text-[length:var(--text-nav)] bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap transition-colors duration-150 ml-[clamp(1rem,1.8vw,2.75rem)] ${inkText} hover:text-[var(--color-signal-orange)]`}
          >
            <span
              aria-hidden="true"
              className={`w-[8px] h-[8px] border-[1.5px] ${
                soundOn
                  ? 'bg-[var(--color-signal-orange)] border-[var(--color-signal-orange)]'
                  : inkBorder
              }`}
            />
            <span>{soundOn ? 'SOUND ON' : 'SOUND OFF'}</span>
          </button>

          {/* Vertical divider */}
          <div
            aria-hidden="true"
            className={`hidden lg:block w-[1.5px] h-[clamp(1.75rem,2.73vw,4.375rem)] ${inkLine} mx-[clamp(1rem,1.75vw,2.75rem)]`}
          />

          {/* BAG 00 counter */}
          <button
            type="button"
            aria-label={`Shopping bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`}
            onMouseEnter={playTick}
            onClick={() => {
              playPress();
              onBagClick?.();
            }}
            className={`hidden lg:inline-flex type-mono text-[length:var(--text-nav)] ${inkText} items-center gap-[0.8em] bg-transparent border-0 p-0 cursor-pointer hover:opacity-85 transition-opacity whitespace-nowrap`}
          >
            <span>BAG </span>
            <span className="font-medium text-[var(--color-signal-orange)] group-data-[theme=light]/hdr:text-[var(--color-burnt-orange)]">
              <RollingDigits value={formattedCount} />
            </span>
          </button>

          {/* Mobile MENU + button */}
          <button
            type="button"
            onClick={() => {
              playPress();
              setMobileMenuOpen((v) => !v);
            }}
            aria-expanded={mobileMenuOpen}
            className={`lg:hidden type-mono text-[12px] ${inkText} bg-transparent border-0 p-2 cursor-pointer`}
          >
            {mobileMenuOpen ? 'CLOSE ×' : 'MENU +'}
          </button>
        </div>
      </div>

      {/* Mobile divider rule */}
      <div
        aria-hidden="true"
        className={`lg:hidden w-full h-[1.5px] ${inkLine} mt-3`}
      />

      {/* Mobile Dropdown Menu Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden mt-3 p-5 bg-[var(--color-electric-blue)] text-[var(--color-warm-white)] border-[1.5px] border-[var(--color-warm-white)] flex flex-col gap-4"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={sitePath(item.href)}
              aria-current={current(item.href) ? 'page' : undefined}
              onClick={(e) => handleNavClick(e, item.href)}
              className="type-mono text-[13px] text-[var(--color-warm-white)] no-underline py-1 border-b border-[var(--color-warm-white)]/30"
            >
              {item.label}
            </a>
          ))}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => toggleSound()}
              aria-pressed={soundOn}
              className="type-mono text-[12px] text-[var(--color-warm-white)] bg-transparent border border-[var(--color-warm-white)] px-3 py-2 cursor-pointer"
            >
              {soundOn ? 'SOUND ON' : 'SOUND OFF'}
            </button>
            <button
              type="button"
              onClick={() => {
                onBagClick?.();
              }}
              className="type-mono text-[12px] text-[var(--color-warm-white)] bg-transparent border border-[var(--color-warm-white)] px-3 py-2 cursor-pointer"
            >
              BAG {formattedCount}
            </button>
          </div>
        </nav>
      )}
    </m.header>
  );
}
