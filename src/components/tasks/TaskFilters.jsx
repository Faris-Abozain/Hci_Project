import { RotateCcw, Search, X } from 'lucide-react';
import Button from '../common/Button';
import {
  PRIORITY_VALUES,
  SORT_OPTIONS,
  STATUS_VALUES,
  getPriorityMeta,
  getStatusMeta,
} from '../../utils/constants';
import { sortCoursesByName } from '../../utils/taskHelpers';

/**
 * Search + filter + sort toolbar for the Tasks page.
 * `filters` is controlled by the page (which keeps it in the URL query string).
 */
export default function TaskFilters({ filters, onChange, onClear, courses, resultCount, totalCount, activeCount, isDirty }) {
  const sortedCourses = sortCoursesByName(courses);

  return (
    <section className="filters card" aria-label="Search, filter and sort tasks">
      <div className="filters__search">
        <Search size={17} className="filters__search-icon" aria-hidden="true" />
        <input
          type="search"
          className="filters__search-input"
          placeholder="Search tasks by title…"
          aria-label="Search tasks by title"
          value={filters.q}
          onChange={(event) => onChange({ q: event.target.value })}
          autoComplete="off"
        />
        {filters.q && (
          <button
            type="button"
            className="filters__search-clear"
            onClick={() => onChange({ q: '' })}
            aria-label="Clear search"
          >
            <X size={14} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="filters__controls">
        <label className="filter">
          <span className="filter__label">Status</span>
          <select
            className="select select--sm"
            value={filters.status}
            onChange={(event) => onChange({ status: event.target.value })}
          >
            <option value="all">All statuses</option>
            {STATUS_VALUES.map((status) => (
              <option key={status} value={status}>
                {getStatusMeta(status).label}
              </option>
            ))}
          </select>
        </label>

        <label className="filter">
          <span className="filter__label">Priority</span>
          <select
            className="select select--sm"
            value={filters.priority}
            onChange={(event) => onChange({ priority: event.target.value })}
          >
            <option value="all">All priorities</option>
            {PRIORITY_VALUES.map((priority) => (
              <option key={priority} value={priority}>
                {getPriorityMeta(priority).label}
              </option>
            ))}
          </select>
        </label>

        <label className="filter">
          <span className="filter__label">Course</span>
          <select
            className="select select--sm"
            value={filters.courseId}
            onChange={(event) => onChange({ courseId: event.target.value })}
          >
            <option value="all">All courses</option>
            {sortedCourses.map((course) => (
              <option key={course.id} value={String(course.id)}>
                {course.code} · {course.name}
              </option>
            ))}
          </select>
        </label>

        <label className="filter">
          <span className="filter__label">Sort by</span>
          <select
            className="select select--sm"
            value={filters.sort}
            onChange={(event) => onChange({ sort: event.target.value })}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="filters__footer">
        <p className="filters__count" aria-live="polite">
          Showing <strong>{resultCount}</strong> of <strong>{totalCount}</strong>{' '}
          {totalCount === 1 ? 'task' : 'tasks'}
        </p>
        <Button
          variant="ghost"
          size="sm"
          leftIcon={RotateCcw}
          onClick={onClear}
          disabled={!isDirty}
        >
          {activeCount > 0 ? `Clear filters (${activeCount})` : 'Clear filters'}
        </Button>
      </div>
    </section>
  );
}
