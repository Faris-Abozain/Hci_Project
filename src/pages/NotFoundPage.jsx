import { Compass, LayoutDashboard, ListChecks } from 'lucide-react';
import Button from '../components/common/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');

  return (
    <div className="not-found">
      <p className="not-found__code" aria-hidden="true">
        404
      </p>
      <span className="not-found__icon" aria-hidden="true">
        <Compass size={26} strokeWidth={1.8} />
      </span>
      <h1 className="not-found__title">This page took a detour</h1>
      <p className="not-found__text">
        The page you’re looking for doesn’t exist, was moved, or the link is broken. Let’s get you
        back to your workspace.
      </p>
      <div className="not-found__actions">
        <Button leftIcon={LayoutDashboard} to="/dashboard">
          Back to dashboard
        </Button>
        <Button variant="secondary" leftIcon={ListChecks} to="/tasks">
          View my tasks
        </Button>
      </div>
    </div>
  );
}
