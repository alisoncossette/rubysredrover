import { useMemo } from 'react';
import { colorForEmotion, isDistress } from '../lib/moodColors';

interface Props {
  emotion: string | null | undefined;
}

// Three concentric rings — 200/240/282 — breathing in sync at 4.2s
// for calm states. Drops to 1.6s when the active emotion is in_pain
// or frustrated so distress reads from across the room.
export function MoodRing({ emotion }: Props) {
  const { hex } = useMemo(() => colorForEmotion(emotion), [emotion]);
  const distress = isDistress(emotion);

  return (
    <div
      className="ring-stage"
      data-distress={distress ? 'true' : 'false'}
      style={{ ['--mood-color' as string]: hex }}
      aria-hidden="true"
    >
      <div className="ring ring--outer" />
      <div className="ring ring--mid" />
      <div className="ring ring--core" />
    </div>
  );
}
