import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Sun,
  Moon,
  Bell,
  PhoneCall,
  Shield,
  PenTool,
  ChevronRight,
  CheckCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const ROUTE_META = {
  '/': { group: 'Workspace', label: 'Home' },
  '/call-prep': { group: 'Workspace', label: 'Before Client Call' },
  '/projects': { group: 'Applications', label: 'Projects' },
  '/clients': { group: 'Applications', label: 'Clients' },
  '/finance': { group: 'Applications', label: 'Finance' },
  '/hiring': { group: 'Applications', label: 'Hiring' },
  '/sales': { group: 'Applications', label: 'Sales' },
  '/design-system': { group: 'System', label: 'Design System' },
};

export function Topbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const {
    theme,
    toggleTheme,
    role,
    setRole,
    setMobileMenuOpen,
    setSearchOpen,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    canAccess,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const meta = ROUTE_META[pathname] || { group: 'Workspace', label: 'Overview' };

  const visibleNotifs = notifications.filter((n) => {
    if (role === 'Admin') return true;
    return n.apps.some((app) => canAccess(app));
  });
  const unreadCount = visibleNotifs.filter((n) => n.unread).length;

  useEffect(() => {
    const onDocClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
        >
          <Menu size={17} />
        </button>

        <div className="topbar-breadcrumb">
          <span className="crumb-root">{meta.group}</span>
          <ChevronRight size={13} className="crumb-sep" aria-hidden="true" />
          <span className="current">{meta.label}</span>
        </div>

        <button
          type="button"
          className="topbar-search-trigger"
          onClick={() => setSearchOpen(true)}
          aria-label="Open global search"
        >
          <Search size={14} aria-hidden="true" />
          <span className="search-label">Search workspace...</span>
          <span className="kbd">Ctrl K</span>
        </button>
      </div>

      <div className="topbar-right">
        {pathname !== '/call-prep' ? (
          <button
            type="button"
            className="call-chip"
            onClick={() => navigate('/call-prep?client=cli-meridian')}
          >
            <span className="status-dot" />
            <PhoneCall size={13} strokeWidth={1.75} />
            <span className="call-chip-label">Call in 10m · Meridian</span>
          </button>
        ) : null}

        <div className="topbar-role-pill" role="group" aria-label="Quick role switch">
          <button
            type="button"
            className={role === 'Admin' ? 'active' : ''}
            onClick={() => setRole('Admin')}
            title="Admin: full access to all 5 apps"
          >
            <Shield size={12} /> Admin
          </button>
          <button
            type="button"
            className={role === 'Editor' ? 'active' : ''}
            onClick={() => setRole('Editor')}
            title="Editor: Projects & Clients only"
          >
            <PenTool size={12} /> Editor
          </button>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        <div className="notif-wrapper" ref={notifRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell size={16} />
            {unreadCount > 0 ? <span className="dot-badge" /> : null}
          </button>

          {notifOpen ? (
            <div className="notif-popover">
              <div className="notif-header">
                <span className="text-sm fw-semibold">
                  Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
                </span>
                {unreadCount > 0 ? (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={markAllNotificationsRead}
                    style={{ height: 24, padding: '0 6px' }}
                  >
                    <CheckCheck size={13} /> Mark read
                  </button>
                ) : null}
              </div>
              <div className="notif-list">
                {visibleNotifs.map((n) => (
                  <div
                    key={n.id}
                    className={`notif-item ${n.unread ? 'unread' : ''}`}
                    onClick={() => {
                      markNotificationRead(n.id);
                      setNotifOpen(false);
                      navigate(n.route);
                    }}
                  >
                    <div className="flex-1">
                      <div className="text-sm fw-semibold text-primary">{n.title}</div>
                      <div className="text-xs text-tertiary" style={{ marginTop: 2 }}>{n.desc}</div>
                      <div className="text-xs text-muted" style={{ marginTop: 4 }}>{n.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
