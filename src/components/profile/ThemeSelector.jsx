import { Check, Moon, Sun } from 'lucide-react';

const OPTIONS = [
  { value: 'light', label: 'Light mode', description: 'Bright, clean and easy to read in daylight.', icon: Sun },
  { value: 'dark', label: 'Dark mode', description: 'Low-glare palette for late-night study sessions.', icon: Moon },
];

/** Theme cards (light / dark). The parent persists the selection. */
export default function ThemeSelector({ value, onChange, busy = false }) {
  return (
    <div className="theme-picker" role="radiogroup" aria-label="Theme">
      {OPTIONS.map((option) => {
        const active = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            className={`theme-option ${active ? 'is-active' : ''}`.trim()}
            onClick={() => onChange(option.value)}
            disabled={busy}
          >
            <span className={`theme-option__preview theme-option__preview--${option.value}`} aria-hidden="true">
              <span className="theme-option__preview-side" />
              <span className="theme-option__preview-body">
                <span className="theme-option__preview-line theme-option__preview-line--wide" />
                <span className="theme-option__preview-line" />
                <span className="theme-option__preview-line theme-option__preview-line--short" />
                <span className="theme-option__preview-pill" />
              </span>
            </span>
            <span className="theme-option__info">
              <span className="theme-option__label">
                <Icon size={16} aria-hidden="true" />
                {option.label}
              </span>
              <span className="theme-option__desc">{option.description}</span>
            </span>
            {active && (
              <span className="theme-option__check" aria-hidden="true">
                <Check size={13} strokeWidth={3} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
