/** Small pill label. tone: slate | blue | green | red | amber | sky | violet */
export default function Badge({ tone = 'slate', size = 'md', dot = false, icon: Icon = null, className = '', children }) {
  return (
    <span className={`badge badge--${tone} badge--${size} ${className}`.trim()}>
      {dot && <span className="badge__dot" aria-hidden="true" />}
      {Icon && <Icon size={11} strokeWidth={2.6} aria-hidden="true" />}
      {children}
    </span>
  );
}
