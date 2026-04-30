// Bolo widget-events client + fixture-fallback polling hook.
// Reads events that monitoring/emotion_tracker/cloud_sync.py pushes
// every 10s, and posts beacon/wave commands back through Bolo.

import { useEffect, useRef, useState } from 'react';

const BOLO_URL = (import.meta.env.VITE_BOLO_URL ?? 'https://api.bolospot.com').replace(/\/$/, '');
const BOLO_KEY = import.meta.env.VITE_BOLO_READ_KEY ?? '';
const WIDGET_SLUG = import.meta.env.VITE_BOLO_WIDGET_SLUG ?? 'mars';

const STALE_MS = 60_000;

export type DataSource = 'bolo' | 'fixture';

export interface MoodReading {
  emotion: string;
  context?: string;
  confidence?: string;
  timestamp: string;
}

export interface MoodSnapshot {
  emotion: string;
  context: string;
  timestamp: string;
}

export interface DaySummary {
  dominant: string;
  percent: number;
  reading_count: number;
  text: string;
}

export interface BoloState {
  source: DataSource;
  mood: MoodSnapshot | null;
  timeline: MoodReading[];
  summary: DaySummary | null;
  lastUpdated: string | null;
  error: string | null;
}

interface BoloEvent {
  eventType?: string;
  data?: Record<string, unknown>;
  timestamp?: string;
  createdAt?: string;
}

interface FixturePayload {
  mood: MoodSnapshot;
  timeline: MoodReading[];
  summary: DaySummary;
}

async function fetchFixture(): Promise<FixturePayload> {
  const [timelineRes, moodRes] = await Promise.all([
    fetch('/fixtures/timeline.json'),
    fetch('/fixtures/mood.json'),
  ]);
  const timelineJson = await timelineRes.json();
  const moodJson = await moodRes.json();
  return {
    mood: moodJson.mood,
    timeline: timelineJson.timeline,
    summary: timelineJson.summary,
  };
}

async function fetchBoloEvents(sinceIso: string | null): Promise<BoloEvent[]> {
  if (!BOLO_KEY) throw new Error('no-key');
  const since = sinceIso ? `?since=${encodeURIComponent(sinceIso)}` : '';
  const url = `${BOLO_URL}/api/widget-events/${WIDGET_SLUG}/events${since}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${BOLO_KEY}` },
  });
  if (!res.ok) throw new Error(`http-${res.status}`);
  const json = await res.json();
  // Bolo returns either { events: [...] } or a bare array.
  if (Array.isArray(json)) return json;
  if (Array.isArray(json?.events)) return json.events;
  return [];
}

function eventTimestamp(e: BoloEvent): string {
  const data = e.data ?? {};
  return (
    (data.timestamp as string | undefined) ??
    e.timestamp ??
    e.createdAt ??
    new Date().toISOString()
  );
}

function isFresh(events: BoloEvent[]): boolean {
  if (events.length === 0) return false;
  const latest = events
    .map((e) => Date.parse(eventTimestamp(e)))
    .filter((t) => !Number.isNaN(t))
    .sort((a, b) => b - a)[0];
  if (!latest) return false;
  return Date.now() - latest < STALE_MS;
}

function projectFromEvents(events: BoloEvent[]): {
  mood: MoodSnapshot | null;
  timeline: MoodReading[];
} {
  const moods = events
    .filter((e) => e.eventType === 'mood' || e.data?.type === 'mood')
    .map((e) => {
      const d = e.data ?? {};
      return {
        emotion: (d.emotion as string) ?? 'unknown',
        context: (d.context as string) ?? '',
        confidence: (d.confidence as string) ?? '',
        timestamp: eventTimestamp(e),
      } satisfies MoodReading;
    })
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));

  const latest = moods[0];
  return {
    mood: latest
      ? { emotion: latest.emotion, context: latest.context ?? '', timestamp: latest.timestamp }
      : null,
    timeline: moods.slice(0, 50),
  };
}

function summarize(timeline: MoodReading[]): DaySummary | null {
  if (timeline.length === 0) return null;
  const counts = new Map<string, number>();
  for (const r of timeline) {
    counts.set(r.emotion, (counts.get(r.emotion) ?? 0) + 1);
  }
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const [dominant, count] = sorted[0];
  const percent = Math.round((count / timeline.length) * 100);
  return {
    dominant,
    percent,
    reading_count: timeline.length,
    text: `Ruby was mostly ${dominant.replace('_', ' ')} today (${percent}% of readings).`,
  };
}

export function usePoll(intervalMs = 5000): BoloState {
  const [state, setState] = useState<BoloState>({
    source: 'fixture',
    mood: null,
    timeline: [],
    summary: null,
    lastUpdated: null,
    error: null,
  });
  const lastSinceRef = useRef<string | null>(null);
  const cancelledRef = useRef(false);

  useEffect(() => {
    cancelledRef.current = false;

    async function loadFallback(error: string | null) {
      try {
        const fx = await fetchFixture();
        if (cancelledRef.current) return;
        setState({
          source: 'fixture',
          mood: fx.mood,
          timeline: fx.timeline,
          summary: fx.summary,
          lastUpdated: new Date().toISOString(),
          error,
        });
      } catch (err) {
        if (cancelledRef.current) return;
        setState((prev) => ({ ...prev, error: error ?? String(err) }));
      }
    }

    async function tick() {
      try {
        const events = await fetchBoloEvents(lastSinceRef.current);
        if (cancelledRef.current) return;
        if (!isFresh(events)) {
          await loadFallback(null);
          return;
        }
        const projected = projectFromEvents(events);
        if (!projected.mood) {
          await loadFallback(null);
          return;
        }
        lastSinceRef.current = projected.timeline[0]?.timestamp ?? null;
        setState({
          source: 'bolo',
          mood: projected.mood,
          timeline: projected.timeline,
          summary: summarize(projected.timeline),
          lastUpdated: new Date().toISOString(),
          error: null,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        await loadFallback(msg === 'no-key' ? null : msg);
      }
    }

    tick();
    const id = window.setInterval(tick, intervalMs);
    return () => {
      cancelledRef.current = true;
      window.clearInterval(id);
    };
  }, [intervalMs]);

  return state;
}

async function postCommand(eventType: string, data: Record<string, unknown>): Promise<boolean> {
  if (!BOLO_KEY) {
    console.info('[mom_app] No VITE_BOLO_READ_KEY — command not sent (demo mode).', {
      eventType,
      data,
    });
    return false;
  }
  const url = `${BOLO_URL}/api/widget-events/${WIDGET_SLUG}/events/key`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${BOLO_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ events: [{ eventType, data }] }),
    });
    return res.ok;
  } catch (err) {
    console.warn('[mom_app] command failed', err);
    return false;
  }
}

export function sendBeacon(durationSec = 15): Promise<boolean> {
  return postCommand('command', { command: 'beacon', duration: durationSec });
}

export function sendWave(senderName: string, message: string): Promise<boolean> {
  return postCommand('command', {
    command: 'wave',
    sender_name: senderName,
    message,
  });
}

export function freshnessLabel(state: BoloState): string {
  if (!state.lastUpdated) return 'Connecting…';
  const seconds = Math.max(0, Math.round((Date.now() - Date.parse(state.lastUpdated)) / 1000));
  const ago = seconds < 60 ? `${seconds}s ago` : `${Math.round(seconds / 60)}m ago`;
  return state.source === 'bolo' ? `Bolo · updated ${ago}` : `Demo · sample data`;
}
