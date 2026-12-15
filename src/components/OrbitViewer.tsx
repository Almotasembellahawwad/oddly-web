import { sitePath } from '../sitePath';
import { useEffect, useRef, useState } from 'react';
import { useMotionControl } from '../context/MotionControlContext';

const frameCount = 72;
const frameUrl = (index: number) => sitePath('/images/object-001/orbit/frame-') + String(index % frameCount).padStart(3, '0') + '.webp';

export function OrbitViewer() {
  const track = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [position, setPosition] = useState(0);
  const [shown, setShown] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);
  const pending = useRef(new Map<number, Promise<boolean>>());
  const manualAt = useRef<number | null>(null);
  const { motionPaused } = useMotionControl();

  useEffect(() => {
    if (!track.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: '280px 0px' });
    observer.observe(track.current);
    return () => observer.disconnect();
  }, []);

  function loadFrame(index: number): Promise<boolean> {
    const existing = pending.current.get(index);
    if (existing) return existing;
    const image = new Image();
    image.src = frameUrl(index);
    const ready = image.decode().then(() => true, () => {
      pending.current.delete(index);
      return false;
    });
    pending.current.set(index, ready);
    return ready;
  }

  useEffect(() => {
    const index = position % frameCount;
    if (index === 0) {
      setShown(0);
      setLoadFailed(false);
      return;
    }
    let current = true;
    void loadFrame(index).then((loaded) => {
      if (!current) return;
      if (loaded) setShown(index);
      setLoadFailed(!loaded);
    });
    return () => { current = false; };
  }, [position]);

  useEffect(() => {
    if (!near || motionPaused) return;
    let active = true;
    const preload = async (first: number) => {
      for (let index = first; active && index < frameCount; index += 3) await loadFrame(index);
    };
    for (const first of [1, 2, 3]) void preload(first);
    return () => { active = false; };
  }, [near, motionPaused]);

  useEffect(() => {
    if (!near || motionPaused) return;
    let animation = 0;
    const update = () => {
      animation = 0;
      if (!track.current || !panel.current) return;
      if (manualAt.current !== null && Math.abs(window.scrollY - manualAt.current) < 2) return;
      manualAt.current = null;
      const bounds = track.current.getBoundingClientRect();
      const stickyTop = parseFloat(getComputedStyle(panel.current).top) || 0;
      const distance = Math.max(1, bounds.height - panel.current.offsetHeight);
      const progress = Math.min(1, Math.max(0, (stickyTop - bounds.top) / distance));
      setPosition(Math.round(progress * frameCount));
    };
    const schedule = () => { if (!animation) animation = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(animation);
    };
  }, [near, motionPaused]);

  return (
    <section className="orbit-track" data-motion-paused={motionPaused} ref={track} id="rotation" aria-labelledby="rotation-title">
      <div className="orbit-panel" ref={panel}>
        <div className="orbit-heading">
          <h2 id="rotation-title">All angles.</h2>
          <p>{motionPaused ? 'Use the slider to rotate Object 001.' : 'Scroll to rotate, or use the angle slider.'}</p>
        </div>
        <div className="orbit-product">
          <img src={frameUrl(shown)} width={800} height={525} alt="Object 001 portable speaker, rotating view" loading="lazy" />
        </div>
        <div className="orbit-controls">
          <label htmlFor="object-angle">Rotation angle</label>
          <input id="object-angle" type="range" min={0} max={frameCount} value={position}
            aria-valuetext={position * 5 + ' degrees'}
            onChange={(event) => {
              manualAt.current = window.scrollY;
              setPosition(event.currentTarget.valueAsNumber);
            }} />
          <output htmlFor="object-angle" aria-hidden="true">{position * 5}°</output>
        </div>
        {loadFailed && <p role="status" className="orbit-error">This angle could not be loaded. Try another angle.</p>}
      </div>
    </section>
  );
}
