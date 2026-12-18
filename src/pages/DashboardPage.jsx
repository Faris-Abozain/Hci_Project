import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  BookPlus,
  CalendarDays,
  CheckCircle2,
  Clock,
  ListChecks,
  Plus,
} from 'lucide-react';
import Button from '../components/common/Button';
import ErrorState from '../components/common/ErrorState';
import Skeleton from '../components/common/Skeleton';
import CourseFormModal from '../components/courses/CourseFormModal';
import QuickActions from '../components/dashboard/QuickActions';
import RecentTasks from '../components/dashboard/RecentTasks';
import StatCard from '../components/dashboard/StatCard';
import StatusChart from '../components/dashboard/StatusChart';
import UpcomingDeadlines from '../components/dashboard/UpcomingDeadlines';
import TaskFormModal from '../components/tasks/TaskFormModal';
import { useAppData } from '../hooks/useAppData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getTodayLabel } from '../utils/dateHelpers';
import { pluralize } from '../utils/format';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function buildSummary(stats) {
  if (stats.totalTasks === 0) {
    return 'Your workspace is empty. Add your first course and task to get started.';
  }
  if (stats.pending === 0) {
    return 'Every task is completed — great work! Enjoy the rest of your day.';
  }
  const parts = [pluralize(stats.pending, 'pending task')];
  if (stats.overdue > 0) parts.push(`${stats.overdue} overdue`);
  parts.push(`${stats.dueThisWeek} due within 7 days`);
  return `You have ${parts.join(' · ')}.`;
}

function CompletionRing({ value }) {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <svg viewBox="0 0 120 120" className="ring" role="img" aria-label={`${clamped}% of tasks completed`}>
      <circle cx="60" cy="60" r={radius} className="ring__track" />
      <circle
        cx="60"
        cy="60"
        r={radius}
        className="ring__value"
        strokeDasharray={circumference}
        strokeDashoffset={circumference - (clamped / 100) * circumference}
        strokeLinecap="round"
        transform="rotate(-90 60 60)"
      />
    </svg>
  );
}

function DashboardSkeleton() {
  return (
    <div className="dashboard" aria-busy="true" aria-label="Loading dashboard">
      <div className="hero hero--skeleton" aria-hidden="true">
        <div className="hero__content">
          <Skeleton width={210} height={14} />
          <Skeleton width={330} height={34} radius={10} />
          <Skeleton width={270} height={14} />
          <div className="hero__actions">
            <Skeleton width={120} height={40} radius={12} />
            <Skeleton width={120} height={40} radius={12} />
          </div>
        </div>
        <Skeleton width={168} height={168} radius={999} />
      </div>

      <div className="stats-grid">
        {[0, 1, 2, 3].map((index) => (
          <StatCard key={index} loading />
        ))}
      </div>

      <div className="dash-grid">
        <div className="card card--skeleton" aria-hidden="true">
          <Skeleton width="45%" height={18} />
          <Skeleton width="60%" height={12} />
          <div className="card--skeleton__center">
            <Skeleton width={180} height={180} radius={999} />
          </div>
          <Skeleton width="100%" height={14} />
          <Skeleton width="100%" height={14} />
        </div>
        <div className="card card--skeleton" aria-hidden="true">
          <Skeleton width="45%" height={18} />
          <Skeleton width="60%" height={12} />
          {[0, 1, 2, 3, 4].map((index) => (
            <Skeleton key={index} width="100%" height={52} radius={12} />
          ))}
        </div>
        <div className="card card--skeleton" aria-hidden="true">
          <Skeleton width="45%" height={18} />
          <Skeleton width="60%" height={12} />
          {[0, 1, 2, 3, 4].map((index) => (
            <Skeleton key={index} width="100%" height={48} radius={12} />
          ))}
        </div>
        <div className="card card--skeleton" aria-hidden="true">
          <Skeleton width="45%" height={18} />
          <Skeleton width="60%" height={12} />
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} width="100%" height={54} radius={12} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  useDocumentTitle('Dashboard');
  const { courses, tasks, profile, loading, error, stats, refresh } = useAppData();

  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  const courseById = useMemo(
    () => new Map(courses.map((course) => [String(course.id), course])),
    [courses],
  );

  if (loading) return <DashboardSkeleton />;

  if (error) {
    return (
      <div className="dashboard">
        <ErrorState
          title="We couldn’t load your dashboard"
          message={error}
          onRetry={refresh}
        />
      </div>
    );
  }

  const firstName = (profile?.name ?? 'there').trim().split(/\s+/)[0];

  return (
    <div className="dashboard">
      <section className="hero" aria-labelledby="dashboard-greeting">
        <div className="hero__content">
          <p className="hero__eyebrow">
            <CalendarDays size={14} aria-hidden="true" />
            {getTodayLabel()}
          </p>
          <h1 className="hero__title" id="dashboard-greeting">
            {getGreeting()}, {firstName}
          </h1>
          <p className="hero__text">{buildSummary(stats)}</p>
          <div className="hero__actions">
            <Button variant="white" leftIcon={Plus} onClick={() => setTaskModalOpen(true)}>
              Add task
            </Button>
            <Button variant="glass" leftIcon={BookPlus} onClick={() => setCourseModalOpen(true)}>
              Add course
            </Button>
            <Button variant="glass" rightIcon={ArrowRight} to="/tasks">
              View all tasks
            </Button>
          </div>
        </div>

        <div className="hero__panel">
          <CompletionRing value={stats.completionRate} />
          <div className="hero__panel-text">
            <span className="hero__panel-label">Semester progress</span>
            <strong className="hero__panel-value">
              {stats.completed} of {stats.totalTasks} tasks done
            </strong>
            <span className="hero__panel-note">{stats.completionRate}% completed</span>
          </div>
        </div>
      </section>

      <section className="stats-grid" aria-label="Overview statistics">
        <StatCard
          label="Total courses"
          value={stats.totalCourses}
          icon={BookOpen}
          tone="indigo"
          hint={stats.totalCourses ? 'Active this semester' : 'Add your first course'}
        />
        <StatCard
          label="Total tasks"
          value={stats.totalTasks}
          icon={ListChecks}
          tone="violet"
          hint={`${stats.dueThisWeek} due within 7 days`}
        />
        <StatCard
          label="Completed"
          value={stats.completed}
          icon={CheckCircle2}
          tone="green"
          hint={`${stats.completionRate}% completion rate`}
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          icon={Clock}
          tone="amber"
          hint={`${stats.inProgress} in progress · ${stats.todo} to do`}
        />
      </section>

      <div className="dash-grid">
        <section className="card status-card" aria-labelledby="status-title">
          <header className="card__header">
            <div>
              <h2 className="card__title" id="status-title">
                Task overview
              </h2>
              <p className="card__subtitle">Tasks by current status</p>
            </div>
          </header>
          <StatusChart stats={stats} />
        </section>

        <UpcomingDeadlines
          tasks={tasks}
          courseById={courseById}
          onAddTask={() => setTaskModalOpen(true)}
        />

        <RecentTasks tasks={tasks} courseById={courseById} />

        <QuickActions
          onAddCourse={() => setCourseModalOpen(true)}
          onAddTask={() => setTaskModalOpen(true)}
        />
      </div>

      <CourseFormModal open={courseModalOpen} onClose={() => setCourseModalOpen(false)} />
      <TaskFormModal open={taskModalOpen} onClose={() => setTaskModalOpen(false)} />
    </div>
  );
}
