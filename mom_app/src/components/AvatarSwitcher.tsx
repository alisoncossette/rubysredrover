import { useEffect, useRef, useState } from 'react';

export type Role = 'mom' | 'jane';

interface RoleOption {
  id: Role;
  name: string;
  role: string;
}

const ROLES: RoleOption[] = [
  { id: 'mom', name: 'Mom', role: 'Primary caregiver · all access' },
  { id: 'jane', name: 'Jane', role: 'PCA · mood:read' },
];

interface Props {
  role: Role;
  onChange: (role: Role) => void;
}

export function AvatarSwitcher({ role, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const initial = role === 'mom' ? 'M' : 'J';

  return (
    <div className="avatar-switcher" ref={rootRef}>
      <button
        type="button"
        className="avatar-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Viewing as ${role}. Switch user.`}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={`avatar avatar--${role}`}>{initial}</span>
        <span className="chevron" aria-hidden="true">▾</span>
      </button>
      <div className="switcher-popover" data-open={open} role="menu">
        {ROLES.map((opt) => (
          <button
            key={opt.id}
            type="button"
            role="menuitemradio"
            aria-checked={opt.id === role}
            className={`switcher-row${opt.id === role ? ' active' : ''}`}
            onClick={() => {
              onChange(opt.id);
              setOpen(false);
            }}
          >
            <span className={`avatar avatar--${opt.id}`}>
              {opt.id === 'mom' ? 'M' : 'J'}
            </span>
            <span>
              <div className="switcher-row__name">{opt.name}</div>
              <div className="switcher-row__role">{opt.role}</div>
            </span>
          </button>
        ))}
        <div className="switcher-divider" />
        <div className="switcher-footer">
          {/* TODO: replace with bolo grant scope check */}
          Permissions managed via Bolo grants. Demo only — production flow uses
          scoped tokens.
        </div>
      </div>
    </div>
  );
}
