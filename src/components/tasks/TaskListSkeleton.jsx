import Skeleton from '../common/Skeleton';

/** Skeleton rows shown while tasks load. */
export default function TaskListSkeleton({ rows = 4 }) {
  return (
    <ul className="task-list__items" aria-hidden="true">
      {Array.from({ length: rows }).map((_, index) => (
        <li key={index} className="task-item task-item--skeleton">
          <span className="task-item__stripe task-item__stripe--skeleton" />
          <div className="task-item__main">
            <Skeleton width={`${55 + ((index * 13) % 30)}%`} height={18} />
            <Skeleton width="85%" height={12} />
            <div className="task-item__meta">
              <Skeleton width={64} height={22} radius={999} />
              <Skeleton width={92} height={14} />
            </div>
          </div>
          <div className="task-item__side">
            <Skeleton width={64} height={24} radius={999} />
            <Skeleton width={112} height={30} radius={999} />
            <Skeleton width={60} height={28} radius={8} />
          </div>
        </li>
      ))}
    </ul>
  );
}
