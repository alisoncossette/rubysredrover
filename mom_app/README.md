# mom_app — Red Rover companion

Phone-first dashboard that lets Mom (or a permitted caregiver) check on Ruby's
emotional state, see today's mood timeline, find Ruby in the house, and wave
hello through MARS.

V1 is a **demo build, not production**: no auth, single primary user with a
Mom/Jane role-switch affordance to show off the permission story. Reads from
Bolo widget events that `monitoring/emotion_tracker/cloud_sync.py` already
pushes every ~10s.

## Stack

- Vite + React 19 + TypeScript
- Single static artifact (Cloud Run static, Vercel, Netlify, …)
- Direct browser → Bolo, with bundled fixture fallback when no events have
  arrived in the last 60s (or no key is configured)

## Run locally

```bash
npm install
npm run dev   # http://localhost:5173
```

Without `VITE_BOLO_READ_KEY` set, the app still renders — fixture fallback
handles unconfigured environments.

## Configure live data

Copy `.env.example` to `.env.local` and fill in:

```
VITE_BOLO_URL=https://api.bolospot.com
VITE_BOLO_READ_KEY=...
VITE_BOLO_WIDGET_SLUG=mars
```

Reload and confirm timeline shows real entries from MARS within ~10s.

## Build & deploy

```bash
npm run build   # outputs to dist/
```

One artifact, no backend.

## What this consumes

- `monitoring/emotion_tracker/cloud_sync.py` — pushes `score` / `mood` /
  `activity` events to Bolo. mom_app reads the same widget slug.
- `monitoring/emotion_tracker/mood_ring.py` — `MOOD_COLORS` is the source of
  truth for emotion → RGB. `src/lib/moodColors.ts` mirrors these.
- `monitoring/emotion_tracker/api.py` — defines beacon/wave handlers that the
  Bolo relay forwards POSTs to.

## Out of scope for v1

- Bolo OAuth and real grant-scoped tokens
- Multi-caregiver beyond the Mom/Jane demo toggle
- Ruby Score dial, alert banner, day-summary natural-language card
- Bolo grants management UI
- Push notifications when Ruby's score crosses an alert threshold
