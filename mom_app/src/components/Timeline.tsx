import type { MoodReading } from '../lib/bolo';
import { rgbToHex, MOOD_COLORS, type Emotion } from '../lib/moodColors';

interface Props {
  readings: MoodReading[];
}

function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '—';
  }
}

export function Timeline({ readings }: Props) {
  if (readings.length === 0) {
    return (
      <div className="timeline-empty">
        No readings yet today. Once Ruby is in frame, mood updates appear here.
      </div>
    );
  }

  return (
    <div className="timeline" role="list">
      {readings.map((r, idx) => {
        const dotColor = rgbToHex(MOOD_COLORS[(r.emotion as Emotion)] ?? MOOD_COLORS.unknown);
        return (
          <div
            className="timeline-item"
            role="listitem"
            key={`${r.timestamp}-${idx}`}
          >
            <div className="timeline-time">{formatTime(r.timestamp)}</div>
            <div
              className="timeline-dot"
              style={{ ['--dot-color' as string]: dotColor }}
            />
            <div className="timeline-body">
              <div className="timeline-emotion">{r.emotion.replace('_', ' ')}</div>
              {r.context ? (
                <div className="timeline-context">{r.context}</div>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
