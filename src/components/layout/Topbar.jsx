import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronRight, Menu, Moon, Search, Sun, X } from 'lucide-react';
import Avatar from '../common/Avatar';
import NotificationMenu from './NotificationMenu';
import { useAppData } from '../../hooks/useAppData';
import { useTheme } from '../../hooks/useTheme';

function getPageTitle(pathname) {
  if (pathname === '/dashboard' || pathname === '/') return 'Dashboard';
  if (pathname === '/courses') return 'My Courses';
  if (pathname.startsWith('/courses/')) return 'Course Details';
  if (pathname === '/tasks') return 'My Tasks';
  if (pathname.startsWith('/tasks/')) return 'Task Details';
  if (pathname === '/profile') return 'Profile & Settings';
  return 'Page Not Found';
}

/**
 * Top navigation bar: page title, live task search (press "/" to focus),
 * theme toggle, notifications and the user chip.
 */
export default function Topbar({ onOpenSidebar }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { profile } = useAppData();
  const { theme, toggleTheme } = useTheme();

  const searchRef = useRef(null);
  const onTasksPage = location.pathname === '/tasks';
  const urlQuery = onTasksPage ? searchParams.get('q') ?? '' : '';
  const [query, setQuery] = useState(urlQuery);
  const pageTitle = getPageTitle(location.pathname);

  // Keep the input in sync with the URL (back button, "Clear filters", route changes).
  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  // Keyboard shortcut: "/" focuses the search box.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) return;
      event.preventDefault();
      searchRef.current?.focus();
      searchRef.current?.select();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const writeQueryToUrl = (value) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set('q', value);
        else next.delete('q');
        return next;
      },
      { replace: true },
    );
  };

  // On the Tasks page the topbar search filters live; elsewhere Enter navigates to /tasks?q=…
  const handleSearchChange = (event) => {
    const { value } = event.target;
    setQuery(value);
    if (onTasksPage) writeQueryToUrl(value);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (onTasksPage) {
      searchRef.current?.blur();
      return;
    }
    navigate(trimmed ? `/tasks?q=${encodeURIComponent(trimmed)}` : '/tasks');
    searchRef.current?.blur();
  };

  const handleClearSearch = () => {
    setQuery('');
    if (onTasksPage) writeQueryToUrl('');
    searchRef.current?.focus();
  };

  const themeLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="topbar__menu"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <div className="topbar__title">
          <span className="topbar__crumb">Workspace</span>
          <ChevronRight size={14} className="topbar__crumb-sep" aria-hidden="true" />
          <span className="topbar__page" aria-current="page">
            {pageTitle}
          </span>
        </div>
      </div>

      <form className="topbar__search" role="search" onSubmit={handleSearchSubmit}>
        <Search size={17} className="topbar__search-icon" aria-hidden="true" />
        <input
          ref={searchRef}
          type="search"
          className="topbar__search-input"
          value={query}
          onChange={handleSearchChange}
          placeholder="Search tasks by title…"
          aria-label="Search tasks by title"
          autoComplete="off"
        />
        {query ? (
          <button
            type="button"
            className="topbar__search-clear"
            onClick={handleClearSearch}
            aria-label="Clear search"
          >
            <X size={14} aria-hidden="true" />
          </button>
        ) : (
          <kbd className="topbar__kbd" aria-hidden="true">
            /
          </kbd>
        )}
      </form>

      <div className="topbar__right">
        <button
          type="button"
          className="topbar__icon-btn theme-toggle"
          onClick={toggleTheme}
          aria-label={themeLabel}
          title={themeLabel}
        >
          <span className="theme-toggle__icon" key={theme} aria-hidden="true">
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </span>
        </button>

        <NotificationMenu />

        <Link to="/profile" className="topbar__user" title="Open profile & settings">
          <Avatar name={profile?.name} color={profile?.avatarColor} size="sm" />
          <span className="topbar__user-text">
            <span className="topbar__user-name">{profile?.name ?? 'Student'}</span>
            <span className="topbar__user-role">{profile?.major || 'Student'}</span>
          </span>
        </Link>
      </div>
    </header>
  );
}
