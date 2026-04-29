import { useEffect, useMemo, useRef, useState } from 'react';
import { AvatarSwitcher, type Role } from './components/AvatarSwitcher';
import { MoodRing } from './components/MoodRing';
import { Timeline } from './components/Timeline';
import { ActionFooter } from './components/ActionFooter';
import { WaveSheet } from './components/WaveSheet';
import { BeaconToast } from './components/BeaconToast';
import { freshnessLabel, sendBeacon, sendWave, usePoll } from './lib/bolo';
import { colorForEmotion } from './lib/moodColors';

const ROLE_KEY = 'mom_app.role';

function loadRole(): Role {
  if (typeof window === 'undefined') return 'mom';
  const v = window.localStorage.getItem(ROLE_KEY);
  return v === 'jane' ? 'jane' : 'mom';
}

interface ToastState {
  show: boolean;
  title: string;
  subtitle: string;
}

function useToast() {
  const [toast, setToast] = useState<ToastState>({
    show: false,
    title: '',
    subtitle: '',
  });
  const timer = useRef<number | null>(null);

  function flash(title: string, subtitle: string, ms = 3500) {
    if (timer.current) window.clearTimeout(timer.current);
    setToast({ show: true, title, subtitle });
    timer.current = window.setTimeout(() => {
      setToast((t) => ({ ...t, show: false }));
    }, ms);
  }

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  return { toast, flash };
}

function todayLabel(): string {
  const d = new Date();
  return d
    .toLocaleDateString([], { month: 'short', day: 'numeric' })
    .toUpperCase();
}

export default function App() {
  const [role, setRole] = useState<Role>(loadRole);
  const [waveOpen, setWaveOpen] = useState(false);
  const [beaconActive, setBeaconActive] = useState(false);
  const beaconTimer = useRef<number | null>(null);
  const { toast, flash } = useToast();
  const state = usePoll(5000);

  useEffect(() => {
    window.localStorage.setItem(ROLE_KEY, role);
  }, [role]);

  useEffect(() => {
    return () => {
      if (beaconTimer.current) window.clearTimeout(beaconTimer.current);
    };
  }, []);

  const isJane = role === 'jane';
  const moodColor = useMemo(
    () => colorForEmotion(state.mood?.emotion),
    [state.mood?.emotion],
  );
  const senderName = role === 'mom' ? 'Mom' : 'Jane';

  function handleBeacon() {
    setBeaconActive(true);
    sendBeacon(15);
    flash('Beacon on for 15s', 'MARS lights flashing · gentle chime');
    if (beaconTimer.current) window.clearTimeout(beaconTimer.current);
    beaconTimer.current = window.setTimeout(() => setBeaconActive(false), 3500);
  }

  async function handleWaveSend(message: string) {
    setWaveOpen(false);
    await sendWave(senderName, message);
    flash('Wave sent ✓', `MARS will say: "${message}"`, 2400);
  }

  return (
    <div className="app" style={{ ['--mood-color' as string]: moodColor.hex }}>
      <header className="header">
        <div className="header__brand">
          <span className="header__logo">Ruby</span>
          <span className="header__sub">Red Rover</span>
        </div>
        <AvatarSwitcher role={role} onChange={setRole} />
      </header>

      <section className="hero" aria-label="Current mood">
        <MoodRing emotion={state.mood?.emotion} />
        <div className="hero__label">
          <div className="hero__emotion">
            {state.mood?.emotion?.replace('_', ' ') ?? 'connecting…'}
          </div>
          <div className="hero__color">{moodColor.label}</div>
          <div className="hero__freshness" data-source={state.source}>
            <span className="freshness-dot" aria-hidden="true" />
            <span>{freshnessLabel(state)}</span>
          </div>
        </div>
        {state.mood?.context ? (
          <p className="hero__context">{state.mood.context}</p>
        ) : null}
      </section>

      <section aria-label="Today's mood timeline">
        <div className="section-label">
          <span>TODAY · {todayLabel()}</span>
          <span className="section-label__count">
            {state.timeline.length}{' '}
            {state.timeline.length === 1 ? 'reading' : 'readings'}
          </span>
        </div>
        <Timeline readings={state.timeline} />
        {state.summary ? (
          <div className="day-summary">
            Ruby was{' '}
            <strong>mostly {state.summary.dominant.replace('_', ' ')} today</strong>{' '}
            ({state.summary.percent}% of readings).{' '}
            {state.summary.reading_count} mood{' '}
            {state.summary.reading_count === 1 ? 'reading' : 'readings'} so far.
          </div>
        ) : null}
      </section>

      <div className="readonly-banner" data-show={isJane} role="status">
        <span className="readonly-icon" aria-hidden="true">i</span>
        <span>
          Viewing as Jane (PCA). Read-only access — scope
          <span className="scope-tag">mood:read</span>
        </span>
      </div>

      <ActionFooter
        hidden={isJane}
        beaconActive={beaconActive}
        onBeacon={handleBeacon}
        onWave={() => setWaveOpen(true)}
      />

      <BeaconToast
        show={toast.show}
        title={toast.title}
        subtitle={toast.subtitle}
      />

      <WaveSheet
        open={waveOpen}
        defaultMessage={`Ruby, ${senderName} says hi! I'll be home soon.`}
        onClose={() => setWaveOpen(false)}
        onSend={handleWaveSend}
      />
    </div>
  );
}
