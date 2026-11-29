import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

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

type Settings = {
  visionMode: VisionMode;
  setVisionMode: (mode: VisionMode) => void;
  /** Keeps the odd tile easier to spot at high levels. */
  assist: boolean;
  setAssist: (on: boolean) => void;
};

const SettingsContext = createContext<Settings | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [visionMode, setVisionMode] = useState<VisionMode>('standard');
  const [assist, setAssist] = useState(false);

  const value = useMemo(
    () => ({ visionMode, setVisionMode, assist, setAssist }),
    [visionMode, assist],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>');
  return ctx;
}
