import Skeleton from '../common/Skeleton';

/** Placeholder card shown while courses are loading. */
export default function CourseCardSkeleton() {
  return (
    <div className="course-card course-card--skeleton" aria-hidden="true">
      <div className="course-card__top">
        <Skeleton width={44} height={44} radius={12} />
        <Skeleton width={64} height={22} radius={999} />
      </div>
      <Skeleton width="80%" height={20} />
      <Skeleton width="55%" height={14} />
      <Skeleton width="100%" height={12} />
      <Skeleton width="92%" height={12} />
      <Skeleton width="100%" height={8} radius={999} style={{ marginTop: 8 }} />
      <div className="course-card__footer">
        <Skeleton width={80} height={12} />
        <Skeleton width={90} height={12} />
      </div>
    </div>
  );
}
