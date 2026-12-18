/** Shimmering placeholder block used for skeleton loading states. */
export default function Skeleton({ width = '100%', height = 16, radius = 8, className = '', style }) {
  return (
    <span
      className={`skeleton ${className}`.trim()}
      style={{ width, height, borderRadius: radius, ...style }}
      aria-hidden="true"
    />
  );
}
