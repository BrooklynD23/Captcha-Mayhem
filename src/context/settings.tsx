/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — src/context/settings.tsx
 *
 * Global settings store. Holds the vision mode, Assist Mode, and the timer
 * switch, and saves them to device storage (AsyncStorage) so they survive a
 * restart. Any component can read or change them through useSettings().
 */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * How the game should pick colors.
 * - standard:   any hue; the odd tile may differ in hue and lightness
 * - redGreen:   protanopia / deuteranopia; blues and yellows, lightness only
 * - blueYellow: tritanopia; reds and cyans only, lightness-only difference
 * - monochrome: achromatopsia / grayscale; no color, lightness only
 */
export type VisionMode = 'standard' | 'redGreen' | 'blueYellow' | 'monochrome';

// Options shown on the Settings screen, in display order.
// `value` is what gets saved; `label` and `description` are shown to the player.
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

/** The settings that are written to storage. */
type SavedSettings = {
  /** Which color-vision mode the game uses. */
  visionMode: VisionMode;
  /** Keeps the odd tile easier to spot at high levels. */
  assist: boolean;
  /** Play against the clock. */
  timed: boolean;
};

// Used before anything is loaded from storage, and for any missing field.
const DEFAULTS: SavedSettings = {
    visionMode: 'standard',
    assist: false,
    timed: true
};
// AsyncStorage key the settings JSON is saved under.
const STORAGE_KEY = 'color-clash/settings';

/** What components receive from useSettings(): the values plus setters. */
type Settings = SavedSettings & {
    /** False until saved settings have been read from storage. */
    loaded: boolean;
    /** Switches the color-vision mode and saves it. */
    setVisionMode: (mode: VisionMode) => void;
    /** Turns Assist Mode on or off and saves it. */
    setAssist: (on: boolean) => void;
    /** Turns the timer on or off and saves it. */
    setTimed: (on: boolean) => void;
};

// Holds the current settings value. Null means no provider wraps the component.
const SettingsContext = createContext<Settings | null>(null);

/**
 * Turns the raw JSON text from storage into settings values.
 * Keeps only values we recognize, so old or corrupted saves cannot break the app.
 *
 * @param raw - The stored JSON string, or null if nothing has been saved yet.
 * @returns Only the valid fields found in `raw`; an empty object on any problem.
 */
function parseSaved(raw: string | null): Partial<SavedSettings> {
    if (!raw) {
        return {};
    }

    try {
        const data = JSON.parse(raw);
        const result: Partial<SavedSettings> = {};

        // Accept the mode only if it matches one of the known options.
        if (VisionModeOptions.some((o) => o.value === data.visionMode)) {
            result.visionMode = data.visionMode;
        }

        // Accept booleans only; anything else falls back to the default.
        if (typeof data.assist === 'boolean') {
            result.assist = data.assist;
        }

        if (typeof data.timed === 'boolean') {
            result.timed = data.timed;
        }

        return result;
    } catch {
        // Not valid JSON: ignore the saved data and use the defaults.
        return {}
    }
}

/**
 * Wraps the app and provides the settings to every child component. Loads
 * saved settings once on startup and saves every change after that.
 *
 * @param props.children - The app content that needs access to the settings.
 * @returns The context provider wrapping `children`.
 */
export function SettingsProvider({ children }: { children: ReactNode }) {
  // The saved values (no `loaded` flag here; it is added in the memo below).
  const [settings, setSettings] = useState<SavedSettings>(DEFAULTS);
  // Becomes true after the storage read finishes, whether or not it succeeded.
  const [loaded, setLoaded] = useState(false);

  // Load saved settings once when the app starts.
  useEffect(() => {
    // Set when the component unmounts, so a late read cannot update state.
    let cancelled = false;

    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!cancelled) {
            // Saved values win over defaults; missing ones keep defaults.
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

  // Builds the context value. Re-runs only when the settings or `loaded` change.
  const value = useMemo(() => {
    // Save on every change the player makes.
    function update(changes: Partial<SavedSettings>) {
        setSettings((current) => {
            const next = {
                ...current,
                ...changes
            };
            // Writes are best-effort; a failed save should not break the game.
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

/**
 * Reads the settings from the nearest SettingsProvider. Must be called inside
 * a provider; throws otherwise, so a missing provider fails loudly.
 *
 * @returns The current settings values and their setter functions.
 */
export function useSettings() {
  const ctx = useContext(SettingsContext);

  if (!ctx) {
    throw new Error('useSettings must be used inside <SettingsProvider>');
  }

  return ctx;
}
