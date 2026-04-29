import { useEffect, useState } from 'react';

interface Props {
  open: boolean;
  defaultMessage: string;
  onClose: () => void;
  onSend: (message: string) => void;
}

export function WaveSheet({ open, defaultMessage, onClose, onSend }: Props) {
  const [message, setMessage] = useState(defaultMessage);

  useEffect(() => {
    if (open) setMessage(defaultMessage);
  }, [open, defaultMessage]);

  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const trimmed = message.trim();

  return (
    <>
      <div
        className="sheet-backdrop"
        data-open={open}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="sheet"
        data-open={open}
        role="dialog"
        aria-modal="true"
        aria-label="Wave at Ruby"
      >
        <div className="sheet__handle" aria-hidden="true" />
        <h2 className="sheet__title">Wave at Ruby</h2>
        <p className="sheet__subtitle">
          MARS will wave its arm and play your message.
        </p>
        <textarea
          className="sheet__textarea"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={240}
          aria-label="Message to play"
        />
        <div className="sheet__buttons">
          <button
            type="button"
            className="sheet__btn sheet__btn--ghost"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="sheet__btn sheet__btn--primary"
            disabled={!trimmed}
            onClick={() => onSend(trimmed)}
          >
            Send wave
          </button>
        </div>
      </div>
    </>
  );
}
