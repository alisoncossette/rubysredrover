// Mirror of MOOD_COLORS from monitoring/emotion_tracker/mood_ring.py.
// Keep in sync manually for v1.

export type Emotion =
  | 'happy'
  | 'excited'
  | 'content'
  | 'relaxed'
  | 'neutral'
  | 'sad'
  | 'tired'
  | 'confused'
  | 'stressed'
  | 'frustrated'
  | 'angry'
  | 'fearful'
  | 'in_pain'
  | 'uncomfortable'
  | 'unknown';

export const MOOD_COLORS: Record<Emotion, [number, number, number]> = {
  happy: [255, 223, 0],
  excited: [255, 140, 0],
  content: [100, 220, 100],
  relaxed: [100, 180, 255],
  neutral: [180, 180, 255],
  sad: [70, 70, 200],
  tired: [120, 80, 180],
  confused: [200, 200, 100],
  stressed: [255, 100, 50],
  frustrated: [255, 60, 30],
  angry: [255, 0, 0],
  fearful: [180, 0, 255],
  in_pain: [255, 0, 60],
  uncomfortable: [255, 80, 80],
  unknown: [100, 100, 100],
};

export const MOOD_LABELS: Record<Emotion, string> = {
  happy: 'warm yellow',
  excited: 'orange',
  content: 'soft green',
  relaxed: 'sky blue',
  neutral: 'pale blue',
  sad: 'deep blue',
  tired: 'lavender',
  confused: 'pale gold',
  stressed: 'red-orange',
  frustrated: 'red-orange',
  angry: 'red',
  fearful: 'violet',
  in_pain: 'red pulsing',
  uncomfortable: 'pink',
  unknown: 'grey',
};

// Distress states mirror the BLINK_EMOTIONS / Gemini distress labels.
// The breathing ring accelerates when these are active.
export const DISTRESS_EMOTIONS = new Set<Emotion>(['in_pain', 'frustrated']);

export function rgbToHex([r, g, b]: [number, number, number]): string {
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function colorForEmotion(emotion: string | null | undefined): {
  rgb: [number, number, number];
  hex: string;
  label: string;
} {
  const key = (emotion ?? 'unknown') as Emotion;
  const rgb = MOOD_COLORS[key] ?? MOOD_COLORS.unknown;
  return {
    rgb,
    hex: rgbToHex(rgb),
    label: MOOD_LABELS[key] ?? MOOD_LABELS.unknown,
  };
}

export function isDistress(emotion: string | null | undefined): boolean {
  if (!emotion) return false;
  return DISTRESS_EMOTIONS.has(emotion as Emotion);
}
