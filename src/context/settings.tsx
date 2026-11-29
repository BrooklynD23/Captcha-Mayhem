import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * How the game should pick colors.
 * - standard:   any hue; the odd tile may differ in hue and lightness
 * - redGreen:   protanopia / deuteranopia; blues and yellows only, lightness-only difference
 * - blueYellow: tritanopia; reds and cyans only, lightness-only difference
 * - monochrome: achromatopsia / grayscale; no color at all, lightness-only difference
 */
export type VisionMode = 'standard' | 'redGreen' | 'blueYellow' | 'monochrome';

export const VisionModeOptions: { value: VisionMode; label: string; description: string }[] = [
  { value: 'standard', label: 'Standard', description: 'Full color range' },
  {
    value: 'redGreen',
    label: 'Red–green',
    description: 'Protanopia or deuteranopia (most common)',
  },
  { value: 'blueYellow', label: 'Blue–yellow', description: 'Tritanopia' },
  { value: 'monochrome', label: 'Grayscale', description: 'No color, brightness only' },
];

type SavedSettings = {
  visionMode: VisionMode;
  /** Keeps the odd tile easier to spot at high levels. */
  assist: boolean;
  /** Play against the clock. */
  timed: boolean;
};

const DEFAULTS: SavedSettings = {
    visionMode: 'standard',
    assist: false,
    timed: true
};
const STORAGE_KEY = 'color-clash/settings';

type Settings = SavedSettings & {
    /** False until saved settings have been read from storage. */
    loaded: boolean;
    setVisionMode: (mode: VisionMode) => void;
    setAssist: (on: boolean) => void;
    setTimed: (on: boolean) => void;
};

const SettingsContext = createContext<Settings | null>(null);

/** Keep only values we recognize, so old or corrupted saves cannot break the app. */
function parseSaved(raw: string | null): Partial<SavedSettings> {
    if (!raw) {
        return {};
    }

    try {
        const data = JSON.parse(raw);
        const result: Partial<SavedSettings> = {};

        if (VisionModeOptions.some((o) => o.value === data.visionMode)) {
            result.visionMode = data.visionMode;
        }

        if (typeof data.assist === 'boolean') {
            result.assist = data.assist;
        }

        if (typeof data.timed === 'boolean') {
            result.timed = data.timed;
        }

        return result;
    } catch {
        return {}
    }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SavedSettings>(DEFAULTS);
  const [loaded, setLoaded] = useState(false);

  // Load saved settings once when the app starts.
  useEffect(() => {
    let cancelled = false;

    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!cancelled) {
            setSettings((current) => ({
                ...current, 
                ...parseSaved(raw)
            }));
        }
      })
        .catch(() => {
            // Storage unavailable: keep the defaults.
      })
      .finally(() => {
        if (!cancelled) {
            setLoaded(true);
        }
      });
    return () => {
        cancelled = true;
    };
  }, []);

  const value = useMemo(() => {
    // Save on every change the player makes.
    function update(changes: Partial<SavedSettings>) {
        setSettings((current) => {
            const next = {
                ...current,
                ...changes
            };
            AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
            
            return next;
        });
    }

    return {
        ...settings,
        loaded,
        setVisionMode: (visionMode: VisionMode) => update({ visionMode }),
        setAssist: (assist: boolean) => update({ assist }),
        setTimed: (timed: boolean) => update({ timed }),
    };
  }, [settings, loaded]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);

  if (!ctx) {
    throw new Error('useSettings must be used inside <SettingsProvider>');
  }

  return ctx;
}
