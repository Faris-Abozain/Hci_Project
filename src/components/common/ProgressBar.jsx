/** Thin accessible progress bar. tone: primary | green | amber | danger */
export default function ProgressBar({ value = 0, tone = 'primary', size = 'md', label = 'Progress' }) {
  const percent = Math.min(100, Math.max(0, Math.round(Number(value) || 0)));
  return (
    <div
      className={`progress progress--${size} progress--${tone}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <span className="progress__bar" style={{ width: `${percent}%` }} />
    </div>
  );
}
