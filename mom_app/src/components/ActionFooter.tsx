interface Props {
  hidden: boolean;
  beaconActive: boolean;
  onBeacon: () => void;
  onWave: () => void;
}

export function ActionFooter({ hidden, beaconActive, onBeacon, onWave }: Props) {
  return (
    <div
      className="action-footer"
      data-hidden={hidden}
      aria-hidden={hidden ? 'true' : 'false'}
    >
      <button
        type="button"
        className="action-button"
        data-active={beaconActive}
        onClick={onBeacon}
        disabled={hidden}
      >
        <span className="action-icon" aria-hidden="true">📍</span>
        <span>{beaconActive ? 'Beacon on' : 'Find Ruby'}</span>
      </button>
      <button
        type="button"
        className="action-button"
        onClick={onWave}
        disabled={hidden}
      >
        <span className="action-icon" aria-hidden="true">👋</span>
        <span>Wave hello</span>
      </button>
    </div>
  );
}
