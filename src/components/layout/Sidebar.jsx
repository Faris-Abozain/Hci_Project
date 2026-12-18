import { Link, NavLink } from 'react-router-dom';
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  PanelLeftClose,
  PanelLeftOpen,
  UserRound,
  X,
} from 'lucide-react';
import Avatar from '../common/Avatar';
import IconButton from '../common/IconButton';
import ProgressBar from '../common/ProgressBar';
import { useAppData } from '../../hooks/useAppData';

function NavItem({ item, collapsed, onNavigate }) {
  const Icon = item.icon;
  return (
    <li>
      <NavLink
        to={item.to}
        end={item.end}
        onClick={onNavigate}
        title={collapsed ? item.label : undefined}
        className={({ isActive }) => `side-nav__link ${isActive ? 'is-active' : ''}`}
      >
        <Icon size={19} strokeWidth={2} aria-hidden="true" className="side-nav__icon" />
        <span className="side-nav__label">{item.label}</span>
        {item.badge > 0 && (
          <span className="side-nav__badge" aria-label={`${item.badge} pending`}>
            {item.badge}
          </span>
        )}
      </NavLink>
    </li>
  );
}

/**
 * Primary navigation. Collapsible on desktop (icon rail) and an off-canvas
 * drawer on tablets / phones.
 */
export default function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { profile, stats } = useAppData();

  const workspaceItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/courses', label: 'My Courses', icon: BookOpen },
    { to: '/tasks', label: 'My Tasks', icon: ListChecks, badge: stats.pending },
  ];
  const accountItems = [{ to: '/profile', label: 'Profile & Settings', icon: UserRound }];

  return (
    <aside
      className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-open' : ''}`.trim()}
      aria-label="Sidebar"
    >
      <div className="sidebar__brand">
        <Link to="/dashboard" className="brand" aria-label="Campus Flow — go to dashboard" onClick={onCloseMobile}>
          <span className="brand__mark" aria-hidden="true">
            <GraduationCap size={21} strokeWidth={2.2} />
          </span>
          <span className="brand__text">
            <span className="brand__name">Campus Flow</span>
            <span className="brand__tagline">Student workspace</span>
          </span>
        </Link>
        <IconButton icon={X} label="Close navigation" className="sidebar__close" onClick={onCloseMobile} />
      </div>

      <nav className="sidebar__nav" aria-label="Main navigation">
        <p className="sidebar__label">Workspace</p>
        <ul className="side-nav">
          {workspaceItems.map((item) => (
            <NavItem key={item.to} item={item} collapsed={collapsed} onNavigate={onCloseMobile} />
          ))}
        </ul>
        <p className="sidebar__label">Account</p>
        <ul className="side-nav">
          {accountItems.map((item) => (
            <NavItem key={item.to} item={item} collapsed={collapsed} onNavigate={onCloseMobile} />
          ))}
        </ul>
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__progress">
          <div className="sidebar__progress-head">
            <span>Semester progress</span>
            <strong>{stats.completionRate}%</strong>
          </div>
          <ProgressBar value={stats.completionRate} size="sm" label="Semester progress" />
          <p className="sidebar__progress-note">
            {stats.completed} of {stats.totalTasks} tasks completed
          </p>
        </div>

        <Link to="/profile" className="sidebar__user" onClick={onCloseMobile} title={collapsed ? profile?.name : undefined}>
          <Avatar name={profile?.name} color={profile?.avatarColor} size="sm" />
          <span className="sidebar__user-text">
            <span className="sidebar__user-name">{profile?.name ?? 'Student'}</span>
            <span className="sidebar__user-role">{profile?.major || 'Student'}</span>
          </span>
        </Link>

        <button
          type="button"
          className="sidebar__collapse"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-pressed={collapsed}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <PanelLeftOpen size={18} aria-hidden="true" />
          ) : (
            <PanelLeftClose size={18} aria-hidden="true" />
          )}
          <span className="sidebar__collapse-label">Collapse sidebar</span>
        </button>
      </div>
    </aside>
  );
}
