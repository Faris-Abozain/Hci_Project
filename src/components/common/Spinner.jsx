/** CSS border spinner (used inside buttons and loading cards). */
export default function Spinner({ size = 18, className = '', label = 'Loading' }) {
  return (
    <span
      className={`spinner ${className}`.trim()}
      style={{ width: size, height: size }}
      role="status"
      aria-label={label}
    />
  );
}
