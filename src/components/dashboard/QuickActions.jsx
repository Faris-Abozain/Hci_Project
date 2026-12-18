import { Link } from 'react-router-dom';
import { ArrowUpRight, BookPlus, ListChecks, ListPlus, Plus } from 'lucide-react';

/** One-click shortcuts shown on the dashboard. */
export default function QuickActions({ onAddCourse, onAddTask }) {
  return (
    <section className="card quick-card" aria-labelledby="quick-title">
      <header className="card__header">
        <div>
          <h2 className="card__title" id="quick-title">
            Quick actions
          </h2>
          <p className="card__subtitle">Jump straight into your next move</p>
        </div>
      </header>

      <div className="quick-grid">
        <button type="button" className="quick-action" onClick={onAddCourse}>
          <span className="quick-action__icon quick-action__icon--indigo" aria-hidden="true">
            <BookPlus size={19} />
          </span>
          <span className="quick-action__text">
            <strong>Add Course</strong>
            <small>Create a new course</small>
          </span>
          <Plus className="quick-action__trail" size={17} aria-hidden="true" />
        </button>

        <button type="button" className="quick-action" onClick={onAddTask}>
          <span className="quick-action__icon quick-action__icon--violet" aria-hidden="true">
            <ListPlus size={19} />
          </span>
          <span className="quick-action__text">
            <strong>Add Task</strong>
            <small>Capture a new deadline</small>
          </span>
          <Plus className="quick-action__trail" size={17} aria-hidden="true" />
        </button>

        <Link to="/tasks" className="quick-action">
          <span className="quick-action__icon quick-action__icon--emerald" aria-hidden="true">
            <ListChecks size={19} />
          </span>
          <span className="quick-action__text">
            <strong>View All Tasks</strong>
            <small>Browse, filter and sort</small>
          </span>
          <ArrowUpRight className="quick-action__trail" size={17} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
