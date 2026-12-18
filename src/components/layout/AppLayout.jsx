import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { SIDEBAR_STORAGE_KEY } from '../../utils/constants';

function readCollapsed() {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

/**
 * Application shell shared by every route: sidebar + topbar + animated page
 * outlet. The outlet is keyed by pathname so each page re-mounts with a
 * smooth enter transition and fresh scroll position.
 */
export default function AppLayout() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Remember the desktop sidebar state.
  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      /* ignore write errors */
    }
  }, [collapsed]);

  // Close the mobile drawer and scroll to the top on every route change.
  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const openMobile = useCallback(() => setMobileOpen(true), []);
  const toggleCollapse = useCallback(() => setCollapsed((value) => !value), []);

  const handleSkip = (event) => {
    event.preventDefault();
    const main = document.getElementById('main-content');
    main?.focus();
    main?.scrollIntoView({ block: 'start' });
  };

  return (
    <div className={`app-shell ${collapsed ? 'is-collapsed' : ''}`.trim()}>
      <a className="skip-link" href="#main-content" onClick={handleSkip}>
        Skip to content
      </a>

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={closeMobile}
      />
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'is-visible' : ''}`.trim()}
        onClick={closeMobile}
        aria-hidden="true"
      />

      <div className="app-main">
        <Topbar onOpenSidebar={openMobile} />
        <main id="main-content" className="app-content" tabIndex={-1}>
          <div className="page" key={location.pathname}>
            <Outlet />
          </div>
        </main>
        <footer className="app-footer">
          <span>Campus Flow — Student Productivity Platform</span>
          <span>React · Vite · JSON Server</span>
        </footer>
      </div>
    </div>
  );
}
