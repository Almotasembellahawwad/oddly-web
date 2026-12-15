import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { soundEngine } from '../audio/soundEngine';

const STORAGE_KEY = 'oddly_sound_enabled';

interface SoundContextValue {
  soundOn: boolean;
  volume: number;
  reigniteKey: number;
  toggleSound: () => Promise<void>;
  turnSoundOff: () => void;
  setVolume: (v: number) => void;
  triggerTurnItUp: (playbackRate?: number) => Promise<number>;
  playTick: () => void;
  playPress: () => void;
  playSweep: (pan?: number) => void;
  playSectionTick: () => void;
  playScrambleTick: (step: number) => void;
  playScrambleLock: () => void;
}

const SoundContext = createContext<SoundContextValue>({
  soundOn: false,
  volume: 0.4,
  reigniteKey: 0,
  toggleSound: async () => {},
  turnSoundOff: () => {},
  setVolume: () => {},
  triggerTurnItUp: async () => 1220,
  playTick: () => {},
  playPress: () => {},
  playSweep: () => {},
  playSectionTick: () => {},
  playScrambleTick: () => {},
  playScrambleLock: () => {},
});

export function SoundProvider({ children }: { children: ReactNode }) {
  // Always OFF on initial page load (never autoplays); localStorage records user preference
  const [soundOn, setSoundOn] = useState(false);
  const [volume, setVolumeState] = useState(0.4);
  const [reigniteKey, setReigniteKey] = useState(0);

  useEffect(() => {
    try {
      // Ensure default key exists cleanly while never autoplaying
      if (!localStorage.getItem(STORAGE_KEY)) {
        localStorage.setItem(STORAGE_KEY, 'off');
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const toggleSound = useCallback(async () => {
    if (!soundOn) {
      setSoundOn(true);
      try {
        localStorage.setItem(STORAGE_KEY, 'on');
      } catch {
        // ignore
      }
      await soundEngine.playPowerOn();
      // Hero re-ignites: Scramble replays and 55Hz bass hit plays
      setReigniteKey((k) => k + 1);
      window.setTimeout(() => {
        soundEngine.playBassHit();
      }, 280);
    } else {
      setSoundOn(false);
      try {
        localStorage.setItem(STORAGE_KEY, 'off');
      } catch {
        // ignore
      }
      soundEngine.playPowerOff();
    }
  }, [soundOn]);

  const turnSoundOff = useCallback(() => {
    if (!soundOn) return;
    setSoundOn(false);
    try {
      localStorage.setItem(STORAGE_KEY, 'off');
    } catch {
      // ignore
    }
    soundEngine.playPowerOff();
  }, [soundOn]);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    setVolumeState(clamped);
    soundEngine.setVolume(clamped);
  }, []);

  const triggerTurnItUp = useCallback(async (playbackRate = 1) => {
    setSoundOn(true);
    try {
      localStorage.setItem(STORAGE_KEY, 'on');
    } catch {
      // ignore
    }
    return soundEngine.playTurnItUp(playbackRate);
  }, []);

  return (
    <SoundContext.Provider
      value={{
        soundOn,
        volume,
        reigniteKey,
        toggleSound,
        turnSoundOff,
        setVolume,
        triggerTurnItUp,
        playTick: () => soundEngine.playTick(),
        playPress: () => soundEngine.playPress(),
        playSweep: (pan = 0) => soundEngine.playSweep(pan),
        playSectionTick: () => soundEngine.playSectionTick(),
        playScrambleTick: (step: number) => soundEngine.playScrambleTick(step),
        playScrambleLock: () => soundEngine.playScrambleLock(),
      }}
    >
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  return useContext(SoundContext);
}
