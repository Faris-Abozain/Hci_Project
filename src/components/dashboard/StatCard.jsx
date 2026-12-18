import Skeleton from '../common/Skeleton';

/** Dashboard KPI card. Renders its own skeleton while data is loading. */
export default function StatCard({ label, value, icon: Icon, tone = 'indigo', hint, loading = false }) {
  if (loading) {
    return (
      <article className="stat-card stat-card--skeleton" aria-hidden="true">
        <div className="stat-card__top">
          <Skeleton width={40} height={40} radius={12} />
          <Skeleton width="55%" height={12} />
        </div>
        <Skeleton width="35%" height={30} radius={10} />
        <Skeleton width="70%" height={12} />
      </article>
    );
  }

  return (
    <article className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__top">
        <span className="stat-card__icon" aria-hidden="true">
          <Icon size={20} strokeWidth={2} />
        </span>
        <span className="stat-card__label">{label}</span>
      </div>
      <p className="stat-card__value">{value}</p>
      {hint && <p className="stat-card__hint">{hint}</p>}
    </article>
  );
}
