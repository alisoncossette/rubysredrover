interface Props {
  show: boolean;
  title: string;
  subtitle: string;
}

export function BeaconToast({ show, title, subtitle }: Props) {
  return (
    <div className="toast" data-show={show} role="status" aria-live="polite">
      <div className="toast__icon" aria-hidden="true">✓</div>
      <div className="toast__copy">
        <div className="toast__title">{title}</div>
        <div className="toast__sub">{subtitle}</div>
      </div>
    </div>
  );
}
