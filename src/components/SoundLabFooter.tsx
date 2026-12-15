import { sitePath } from '../sitePath';
import { useEffect, useRef, useState } from 'react';
import { m, useAnimationFrame, useInView } from 'framer-motion';
import { soundEngine } from '../audio/soundEngine';
import arrowDownRaw from '../assets/graphics/arrow_down.svg?raw';
import crosshairRaw from '../assets/graphics/crosshair.svg?raw';
import { EASE_OUT, useMotionControl } from '../context/MotionControlContext';
import { useSound } from '../context/SoundContext';
import { useProductCursor } from './ProductCursor';
import { DisplayLineReveal, RuleReveal } from './RevealPrimitives';
import { ScrambleText } from './ScrambleText';

// 76 symmetrical horizontal waveform bars matching Image 4 (outer Warm White, center Signal Orange)
const LAB_BARS = Array.from({ length: 76 }, (_, i) => {
  const norm = i / 75;
  const env = Math.sin(Math.PI * norm) ** 1.15;
  const detail = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.65 + Math.cos(i * 0.23) * 1.4));
  const halfH = Math.max(6, Math.round(env * detail * 88));
  return {
    x: 6 + i * 12.5,
    y1: 100 - halfH,
    y2: 100 + halfH,
    color: i < 14 || i > 73 ? '#F5F0E6' : '#FF641C',
  };
});

// Official ODDLY® wordmark split into 6 exact letter subpaths (viewBox 100.5 -700.0 4141.1 712.0)
const WORDMARK_LETTERS = [
  {
    id: 'O',
    d: 'M853.4 -344.0Q820.3 -170.0 706.0 -79.0Q591.7 12.0 413.7 12.0Q235.7 12.0 156.4 -78.5Q77.1 -169.0 110.4 -344.0Q143.6 -519.0 257.3 -609.5Q371.0 -700.0 549.0 -700.0Q727.0 -700.0 806.7 -609.0Q886.4 -518.0 853.4 -344.0ZM382.1 -406.0 370.0 -342.0Q356.1 -269.0 384.9 -226.0Q413.8 -183.0 484.8 -183.0Q555.8 -183.0 601.4 -226.0Q647.1 -269.0 661.0 -342.0L673.1 -406.0Q687.0 -479.0 657.7 -522.0Q628.4 -565.0 557.4 -565.0Q486.4 -565.0 441.2 -522.0Q396.0 -479.0 382.1 -406.0Z',
  },
  {
    id: 'D1',
    d: 'M1617.4 -344.0Q1552.0 0.0 1191.0 0.0H893.0L1023.7 -688.0H1321.7Q1682.7 -688.0 1617.4 -344.0ZM1145.3 -165.0H1218.3Q1357.3 -165.0 1385.7 -314.0L1397.1 -374.0Q1425.4 -523.0 1286.4 -523.0H1213.4Z',
  },
  {
    id: 'D2',
    d: 'M2381.4 -344.0Q2316.0 0.0 1955.0 0.0H1657.0L1787.7 -688.0H2085.7Q2446.7 -688.0 2381.4 -344.0ZM1909.3 -165.0H1982.3Q2121.3 -165.0 2149.7 -314.0L2161.1 -374.0Q2189.4 -523.0 2050.4 -523.0H1977.4Z',
  },
  {
    id: 'L',
    d: 'M2551.7 -688.0H2772.7L2675.4 -176.0H3028.4L2995.0 0.0H2421.0Z',
  },
  {
    id: 'Y',
    d: 'M3475.0 0.0H3254.0L3304.7 -267.0L3111.7 -688.0H3365.7L3454.2 -459.0H3458.2L3633.7 -688.0H3874.7L3525.7 -267.0Z',
  },
  {
    id: 'REG',
    d: 'M4238.6 -550.9Q4230.7 -509.3 4204.9 -475.1Q4179.1 -440.9 4141.0 -420.9Q4103.0 -401.0 4059.8 -401.0Q4016.5 -401.0 3986.3 -420.9Q3956.0 -440.9 3943.4 -475.1Q3930.8 -509.3 3938.7 -550.9Q3946.6 -592.5 3972.2 -626.5Q3997.8 -660.5 4035.5 -680.3Q4073.3 -700.0 4116.6 -700.0Q4159.8 -700.0 4190.3 -680.3Q4220.8 -660.5 4233.7 -626.5Q4246.5 -592.5 4238.6 -550.9ZM3971.1 -550.9Q3964.1 -514.4 3973.1 -486.4Q3982.1 -458.5 4005.7 -443.4Q4029.2 -428.3 4064.9 -428.3Q4100.6 -428.3 4130.2 -443.4Q4159.7 -458.5 4179.5 -486.4Q4199.3 -514.4 4206.3 -550.9Q4213.2 -587.4 4204.0 -615.2Q4194.8 -642.9 4171.0 -658.0Q4147.2 -673.1 4111.5 -673.1Q4075.8 -673.1 4046.4 -658.0Q4017.1 -642.9 3997.6 -615.2Q3978.0 -587.4 3971.1 -550.9ZM4169.1 -593.7Q4165.7 -576.1 4155.1 -565.6Q4144.5 -555.1 4132.7 -550.5L4132.3 -548.4Q4145.9 -544.6 4150.7 -533.7Q4155.6 -522.8 4152.7 -507.6Q4150.5 -495.9 4151.1 -487.3Q4151.8 -478.7 4159.8 -476.6L4157.8 -466.1Q4144.7 -461.0 4126.2 -461.0Q4106.5 -461.0 4098.2 -468.2Q4089.8 -475.3 4093.0 -492.1Q4095.9 -507.2 4093.4 -516.2Q4090.9 -525.3 4076.7 -525.3H4068.7L4057.0 -464.0H4001.2L4034.1 -637.4H4129.0Q4149.2 -637.4 4161.0 -625.2Q4172.7 -613.1 4169.1 -593.7ZM4076.0 -563.9H4090.7Q4097.4 -563.9 4103.0 -568.8Q4108.5 -573.6 4110.0 -581.1Q4111.3 -588.3 4107.6 -593.1Q4103.9 -597.9 4097.2 -597.9H4082.5Z',
  },
];

export function SoundLabFooter({ mode = 'both' }: { mode?: 'both' | 'lab' | 'footer' }) {
  const Heading = mode === 'lab' ? 'h1' : 'h2';
  const { motionPaused, userPaused, toggleUserPause, isDesktop, scrollTo } = useMotionControl();
  const {
    soundOn,
    volume,
    setVolume,
    toggleSound,
    turnSoundOff,
    triggerTurnItUp,
    playTick,
    playPress,
    playSectionTick,
  } = useSound();
  const { setCursorMode } = useProductCursor();

  const labRef = useRef<HTMLElement | null>(null);
  const labInView = useInView(labRef, { amount: 0.1 });
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const wordmarkInView = useInView(wordmarkRef, { once: true, amount: 0.15 });
  const barRefs = useRef<(SVGLineElement | null)[]>([]);
  const freqBinsRef = useRef(new Uint8Array(64));
  const motifStartRef = useRef(0);
  const motifTimer = useRef<number | undefined>(undefined);
  const motifRequest = useRef(0);
  const [pitch, setPitch] = useState(1);
  useEffect(() => () => {
    window.clearTimeout(motifTimer.current);
    motifRequest.current += 1;
  }, []);
  const [motifPlaying, setMotifPlaying] = useState(false);
  const [marqueeHovered, setMarqueeHovered] = useState(false);

  // Reset bar heights to static when off-screen or motion paused
  useEffect(() => {
    if (!labInView || motionPaused) {
      barRefs.current.forEach((el) => {
        if (el) el.style.transform = 'scaleY(1)';
      });
    }
  }, [labInView, motionPaused]);

  // Shares Framer Motion's single unified RAF loop (active only when Sound Lab is in view)
  useAnimationFrame((now) => {
    if (!labInView || motionPaused) return;
    if (motifPlaying) {
      const hasAudio = soundEngine.getAnalyserData(freqBinsRef.current);
      const elapsed = (performance.now() - motifStartRef.current) / 1000;
      const envelope = Math.sin(Math.min(1, elapsed / 1.2) * Math.PI);

      barRefs.current.forEach((el, idx) => {
        if (!el) return;
        const bin = freqBinsRef.current[idx % 32] ?? 0;
        const audioLevel = hasAudio && bin > 2 ? (bin / 255) * 1.45 : 0;
        const scripted = (0.45 + 0.55 * Math.abs(Math.sin(elapsed * 9 + idx * 0.45))) * envelope;
        const scale = Math.max(0.28, Math.min(1.65, 0.5 + Math.max(audioLevel, scripted)));
        el.style.transform = `scaleY(${scale.toFixed(3)})`;
      });
    } else {
      const t = now / 1000;
      barRefs.current.forEach((el, idx) => {
        if (!el) return;
        const scale = 0.88 + 0.12 * Math.sin(t * 1.4 + idx * 0.22);
        el.style.transform = `scaleY(${scale.toFixed(3)})`;
      });
    }
  });

  const handleTurnItUp = async () => {
    const request = ++motifRequest.current;
    window.clearTimeout(motifTimer.current);
    const duration = await triggerTurnItUp(pitch);
    if (request !== motifRequest.current) return;
    motifStartRef.current = performance.now();
    setMotifPlaying(true);
    motifTimer.current = window.setTimeout(() => setMotifPlaying(false), duration);
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    playPress();
    if (href.startsWith('#')) {
      e.preventDefault();
      scrollTo(href);
    }
  };

  return (
    <>
      {/* Section 4: SOUND LAB (Carbon #111111 matching Image 4) */}
      {mode !== 'footer' && <section
        ref={labRef}
        id="sound-lab"
        aria-labelledby="sound-lab-heading"
        className="relative z-30 w-full min-h-[92svh] flex flex-col justify-between bg-[var(--color-carbon)] text-[var(--color-warm-white)] border-t-[1.5px] border-[var(--color-warm-white)]/20 py-[clamp(4.5rem,7vw,7.5rem)] pl-[clamp(1.25rem,5.47vw,8.75rem)] pr-[clamp(1.25rem,5.47vw,8.75rem)]"
      >
        {/* Left Vertical Rail */}
        <aside
          aria-label="Sound Lab index"
          className="hidden lg:flex flex-col items-center absolute left-[clamp(1.25rem,2.65vw,4.25rem)] top-[clamp(8rem,14vw,15rem)] z-30"
        >
          <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-warm-white)] oddly-vertical-rail whitespace-nowrap">
            03 / 03
          </span>
          <div
            aria-hidden="true"
            className="w-[1.5px] h-[clamp(3.75rem,7.4vw,10rem)] bg-[var(--color-warm-white)] my-4"
          />
          <div className="flex flex-col gap-3 items-center">
            <span className="w-2.5 h-2.5 border-[1.5px] border-[var(--color-warm-white)] block" />
            <span className="w-2.5 h-2.5 border-[1.5px] border-[var(--color-warm-white)] block" />
            <span className="w-2.5 h-2.5 bg-[var(--color-signal-orange)] block" />
          </div>
        </aside>

        {/* Top Header */}
        <m.div
          initial={motionPaused ? { opacity: 0 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: motionPaused ? 0.2 : 0.45, ease: EASE_OUT }}
          onViewportEnter={() => playSectionTick()}
        >
          <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-warm-white)] block mb-3">
            <ScrambleText text="SOUND LAB" triggerOnView durationMs={400} soundTicks={false} />
          </span>
          <Heading
            id="sound-lab-heading"
            aria-label="TURN IT UP."
            className="m-0 font-display uppercase leading-[0.86] text-[clamp(2.75rem,5.5vw,5.75rem)] text-[var(--color-warm-white)]"
          >
            <DisplayLineReveal>TURN IT</DisplayLineReveal>
            <DisplayLineReveal delay={0.08} className="text-[var(--color-signal-orange)] oddly-lean">
              <ScrambleText text="UP." triggerOnView delayMs={640} durationMs={400} soundTicks={false} />
            </DisplayLineReveal>
          </Heading>
        </m.div>

        {mode === 'lab' && (
          <fieldset className="lab-pitch">
            <legend>Pitch</legend>
            {[{ label: 'Low', rate: 0.7 }, { label: 'Original', rate: 1 }, { label: 'High', rate: 1.45 }].map((option) => (
              <button type="button" key={option.rate} aria-pressed={pitch === option.rate}
                onClick={() => setPitch(option.rate)}>{option.label}</button>
            ))}
          </fieldset>
        )}
        {/* Full-Width Dual-Tone Waveform Visualizer */}
        <div
          className="my-[clamp(2rem,4vw,4.5rem)]"
          onMouseEnter={() => isDesktop && setCursorMode('TURN IT UP')}
          onMouseLeave={() => setCursorMode('hidden')}
          onClick={handleTurnItUp}
        >
          <svg
            role="img"
            aria-label={motifPlaying ? 'Active Sound Lab frequency waveform' : 'Idle Sound Lab waveform'}
            viewBox="0 0 960 200"
            fill="none"
            className="w-full h-auto block cursor-pointer"
          >
            {/* Center thin baseline */}
            <line x1="0" y1="100" x2="960" y2="100" stroke="#F5F0E6" strokeOpacity="0.4" strokeWidth="1" />
            {LAB_BARS.map((bar, idx) => (
              <line
                key={bar.x}
                ref={(el) => {
                  barRefs.current[idx] = el;
                }}
                x1={bar.x}
                y1={bar.y1}
                x2={bar.x}
                y2={bar.y2}
                stroke={bar.color}
                strokeWidth="3"
                style={{
                  transformOrigin: `${bar.x}px 100px`,
                  willChange: labInView && !motionPaused ? 'transform' : 'auto',
                }}
              />
            ))}
          </svg>
        </div>

        {/* Bottom Single-Line Hardware Audio Console matching Image 4 */}
        <div>
          <RuleReveal className="w-full h-[1px] bg-[var(--color-warm-white)]/50 mb-5" />
          <div className="flex flex-wrap items-center justify-between gap-6">
            {/* Play Motif Button */}
            <button
              type="button"
              onMouseEnter={() => {
                if (isDesktop) {
                  setCursorMode('TURN IT UP');
                  playTick();
                }
              }}
              onMouseLeave={() => setCursorMode('hidden')}
              onClick={handleTurnItUp}
              className="type-mono text-[length:var(--text-nav)] text-[var(--color-warm-white)] hover:text-[var(--color-signal-orange)] bg-transparent border-0 p-0 inline-flex items-center gap-3 cursor-pointer transition-colors"
            >
              <span aria-hidden="true" className="text-[var(--color-signal-orange)] text-[0.9em]">
                ▸
              </span>
              <span>{motifPlaying ? 'PLAYING MOTIF...' : 'TURN IT UP'}</span>
            </button>

            {/* SOUND [ON | OFF] Switch */}
            <div className="flex items-center gap-3">
              <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-warm-white)]/75">
                SOUND
              </span>
              <div className="inline-flex border border-[var(--color-warm-white)]/60">
                <button
                  type="button"
                  onClick={() => !soundOn && toggleSound()}
                  aria-pressed={soundOn}
                  className={`type-mono text-[10px] px-3 py-1.5 border-0 cursor-pointer transition-colors ${
                    soundOn
                      ? 'bg-[var(--color-signal-orange)] text-[var(--color-carbon)] font-medium'
                      : 'bg-transparent text-[var(--color-warm-white)]/80 hover:text-[var(--color-warm-white)]'
                  }`}
                >
                  ON
                </button>
                <button
                  type="button"
                  onClick={turnSoundOff}
                  aria-pressed={!soundOn}
                  className={`type-mono text-[10px] px-3 py-1.5 border-0 cursor-pointer transition-colors ${
                    !soundOn
                      ? 'bg-[var(--color-warm-white)] text-[var(--color-carbon)] font-medium'
                      : 'bg-transparent text-[var(--color-warm-white)]/80 hover:text-[var(--color-warm-white)]'
                  }`}
                >
                  OFF
                </button>
              </div>
            </div>

            {/* Volume Slider (default 40%) */}
            <div className="flex items-center gap-3 min-w-[12rem]">
              <label
                htmlFor="oddly-volume"
                className="type-mono text-[length:var(--text-micro)] text-[var(--color-warm-white)]/75 whitespace-nowrap"
              >
                VOLUME
              </label>
              <input
                id="oddly-volume"
                type="range"
                min={0}
                max={100}
                value={Math.round(volume * 100)}
                onChange={(e) => setVolume(Number(e.target.value) / 100)}
                className="oddly-slider flex-1 cursor-pointer"
              />
              <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-warm-white)] tabular-nums w-9 text-right">
                {Math.round(volume * 100)}%
              </span>
            </div>

            {/* Signature Readout */}
            <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-warm-white)]/80 whitespace-nowrap">
              SIGNATURE &nbsp; A3 · C4 · E4 &nbsp;/&nbsp; 1.2 S
            </span>
          </div>
        </div>
      </section>}

      {/* Section 5: Footer matching Image 5 (Electric Blue, 5-column links, Marquee, Controls, Giant Wordmark) */}
      {mode !== 'lab' && <footer className="relative z-30 w-full bg-[var(--color-electric-blue)] text-[var(--color-warm-white)] border-t-[1.5px] border-[var(--color-warm-white)]/30 pt-[clamp(3.5rem,5.5vw,6rem)] pb-[clamp(2rem,3vw,3.5rem)] overflow-hidden">
        {/* Top Row: 3 Link Columns + Coordinates + BACK TO TOP (-8px hover lift) */}
        <div className="px-[clamp(1.25rem,5.47vw,8.75rem)] pb-[clamp(3rem,5vw,5rem)] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-2">
            <span className="type-mono text-[10px] text-[var(--color-warm-white)]/75 block mb-3">
              <span className="inline-block w-1.5 h-1.5 bg-[var(--color-signal-orange)] mr-1.5" />
              OBJECTS
            </span>
            <a
              href={sitePath('/objects/object-001')}
              aria-label="OBJECT 001"
              onMouseEnter={() => isDesktop && playTick()}
              onClick={(e) => handleNavClick(e, '/objects/object-001')}
              className="type-mono text-[length:var(--text-nav)] text-[var(--color-warm-white)] hover:text-[var(--color-signal-orange)] no-underline block"
            >
              <ScrambleText text="OBJECT 001" triggerOnHover hoverOnly soundTicks={false} />
            </a>
          </div>

          <div className="lg:col-span-2">
            <span className="type-mono text-[10px] text-[var(--color-warm-white)]/75 block mb-3">
              <span className="inline-block w-1.5 h-1.5 bg-[var(--color-signal-orange)] mr-1.5" />
              SOUND LAB
            </span>
            <a
              href={sitePath('/sound-lab')}
              aria-label="TURN IT UP"
              onMouseEnter={() => isDesktop && playTick()}
              onClick={(e) => handleNavClick(e, '/sound-lab')}
              className="type-mono text-[length:var(--text-nav)] text-[var(--color-warm-white)] hover:text-[var(--color-signal-orange)] no-underline block"
            >
              <ScrambleText text="TURN IT UP" triggerOnHover hoverOnly soundTicks={false} />
            </a>
          </div>

          <div className="lg:col-span-3">
            <span className="type-mono text-[10px] text-[var(--color-warm-white)]/75 block mb-3">
              <span className="inline-block w-1.5 h-1.5 bg-[var(--color-signal-orange)] mr-1.5" />
              ABOUT
            </span>
            <a
              href={sitePath('/about')}
              aria-label="THE IDEA"
              onMouseEnter={() => isDesktop && playTick()}
              onClick={(e) => handleNavClick(e, '/about')}
              className="type-mono text-[length:var(--text-nav)] text-[var(--color-warm-white)] hover:text-[var(--color-signal-orange)] no-underline block mb-2"
            >
              <ScrambleText text="THE IDEA" triggerOnHover hoverOnly soundTicks={false} />
            </a>
            <a
              href={sitePath('/contact')}
              aria-label="CONTACT"
              onMouseEnter={() => isDesktop && playTick()}
              onClick={(e) => handleNavClick(e, '/contact')}
              className="type-mono text-[length:var(--text-nav)] text-[var(--color-warm-white)] hover:text-[var(--color-signal-orange)] no-underline block"
            >
              <ScrambleText text="CONTACT" triggerOnHover hoverOnly soundTicks={false} />
            </a>
          </div>

          <div className="lg:col-span-3 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="w-4 shrink-0 [&>svg]:w-full [&>svg]:h-auto [&>svg]:block"
              dangerouslySetInnerHTML={{ __html: crosshairRaw }}
            />
            <span className="type-mono text-[length:var(--text-micro)] text-[var(--color-warm-white)] leading-[1.6]">
              30.0444° N
              <br />
              31.2357° E
            </span>
          </div>

          <div className="lg:col-span-2 lg:text-right">
            <a
              href="#main-content"
              onMouseEnter={() => isDesktop && playTick()}
              onClick={(e) => handleNavClick(e, '#main-content')}
              className="type-mono text-[length:var(--text-nav)] text-[var(--color-warm-white)] hover:text-[var(--color-signal-orange)] no-underline inline-flex items-center gap-3 group"
            >
              <span>BACK TO TOP</span>
              <span
                aria-hidden="true"
                className="inline-block w-3 rotate-180 [&>svg]:w-full [&>svg]:h-auto [&>svg]:block transition-transform duration-300 ease-[var(--ease-out)] lg:group-hover:-translate-y-[8px]"
                dangerouslySetInnerHTML={{ __html: arrowDownRaw }}
              />
            </a>
          </div>
        </div>

        {/* Full-bleed 60s Marquee Ticker (pauses on hover & reduced/paused motion) */}
        <div
          className="w-full border-t-[1px] border-b-[1px] border-[var(--color-warm-white)]/65 py-3.5 overflow-hidden select-none"
          onMouseEnter={() => setMarqueeHovered(true)}
          onMouseLeave={() => setMarqueeHovered(false)}
        >
          <div
            className="oddly-marquee-track flex w-max"
            style={{
              animationPlayState:
                motionPaused || marqueeHovered ? 'paused' : 'running',
            }}
          >
            {[0, 1].map((dup) => (
              <p
                key={dup}
                aria-hidden={dup === 1}
                className="type-mono text-[length:var(--text-nav)] text-[var(--color-warm-white)] m-0 whitespace-nowrap pr-8 flex items-center"
              >
                <span>MAKE SOME NOISE</span>
                <span className="inline-block w-2 h-2 bg-[var(--color-signal-orange)] mx-6" />
                <span>BREAK THE SHAPE</span>
                <span className="inline-block w-2 h-2 bg-[var(--color-signal-orange)] mx-6" />
                <span>NOTHING NORMAL HERE</span>
                <span className="inline-block w-2 h-2 bg-[var(--color-signal-orange)] mx-6" />
                <span>TURN IT UP</span>
                <span className="inline-block w-2 h-2 bg-[var(--color-signal-orange)] mx-6" />
              </p>
            ))}
          </div>
        </div>

        {/* Copyright + PAUSE MOTION + SOUND OFF Control Bar */}
        <div className="px-[clamp(1.25rem,5.47vw,8.75rem)] py-6 flex flex-wrap items-center justify-between gap-4">
          <p className="type-mono text-[length:var(--text-micro)] text-[var(--color-warm-white)]/80 m-0">
            © 2026 ODDLY®
          </p>

          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onMouseEnter={() => isDesktop && playTick()}
              onClick={() => {
                playPress();
                toggleUserPause();
              }}
              aria-pressed={userPaused}
              className="type-mono text-[length:var(--text-micro)] text-[var(--color-warm-white)] hover:text-[var(--color-signal-orange)] bg-transparent border-0 p-1.5 inline-flex items-center gap-2.5 cursor-pointer transition-colors"
            >
              <span
                aria-hidden="true"
                className={`w-2.5 h-2.5 border border-[var(--color-warm-white)] ${
                  userPaused ? 'bg-[var(--color-signal-orange)] border-[var(--color-signal-orange)]' : ''
                }`}
              />
              <span>{userPaused ? 'RESUME MOTION' : 'PAUSE MOTION'}</span>
            </button>

            <button
              type="button"
              onMouseEnter={() => isDesktop && playTick()}
              onClick={() => toggleSound()}
              aria-pressed={soundOn}
              className="type-mono text-[length:var(--text-micro)] text-[var(--color-warm-white)] hover:text-[var(--color-signal-orange)] bg-transparent border-0 p-1.5 inline-flex items-center gap-2.5 cursor-pointer transition-colors"
            >
              <span
                aria-hidden="true"
                className={`w-2.5 h-2.5 border border-[var(--color-warm-white)] ${
                  soundOn ? 'bg-[var(--color-signal-orange)] border-[var(--color-signal-orange)]' : ''
                }`}
              />
              <span>{soundOn ? 'SOUND ON' : 'SOUND OFF'}</span>
            </button>
          </div>
        </div>

        {/* Giant Full-Width Wordmark: letters rise one by one (stagger 40ms) on enter */}
        <div ref={wordmarkRef} className="px-[clamp(1.25rem,5.47vw,8.75rem)] pt-4">
          <div className="w-full overflow-hidden">
            <svg
              role="img"
              aria-label="ODDLY"
              viewBox="100.5 -700.0 4141.1 712.0"
              className="w-full h-auto block overflow-hidden"
            >
              <title>ODDLY</title>
              {WORDMARK_LETTERS.map((letter, idx) => (
                <m.g
                  key={letter.id}
                  initial={motionPaused ? { opacity: 0 } : { y: 740 }}
                  animate={
                    motionPaused
                      ? { opacity: wordmarkInView ? 1 : 0 }
                      : { y: wordmarkInView ? 0 : 740 }
                  }
                  transition={{
                    duration: motionPaused ? 0.2 : 0.7,
                    delay: motionPaused ? 0 : idx * 0.04,
                    ease: EASE_OUT,
                  }}
                >
                  <path fill="#F5F0E6" d={letter.d} />
                </m.g>
              ))}
            </svg>
          </div>
        </div>
      </footer>}
    </>
  );
}
