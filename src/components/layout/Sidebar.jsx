import { NavLink } from 'react-router-dom';
import {
  Home,
  PhoneCall,
  FolderKanban,
  Building2,
  Receipt,
  Users,
  TrendingUp,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Shield,
  PenTool,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CURRENT_USER } from '../../data/mockData';
import { Avatar } from '../ui';

const WORKSPACE_LINKS = [
  { to: '/', label: 'Home', icon: Home, key: 'Home', end: true },
  { to: '/call-prep', label: 'Before Client Call', icon: PhoneCall, key: 'CallPrep', urgentBadge: '10m' },
];

const APP_LINKS = [
  { to: '/projects', label: 'Projects', icon: FolderKanban, key: 'Projects' },
  { to: '/clients', label: 'Clients', icon: Building2, key: 'Clients' },
  { to: '/finance', label: 'Finance', icon: Receipt, key: 'Finance' },
  { to: '/hiring', label: 'Hiring', icon: Users, key: 'Hiring' },
  { to: '/sales', label: 'Sales', icon: TrendingUp, key: 'Sales' },
];

const SYSTEM_LINKS = [
  { to: '/design-system', label: 'Design System', icon: Palette, key: 'DesignSystem' },
];

export function Sidebar() {
  const {
    role,
    setRole,
    canAccess,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
    projects,
    invoices,
    roles,
    deals,
    clients,
  } = useApp();

  const closeMobile = () => setMobileMenuOpen(false);

  const badgeCounts = {
    Projects: projects.filter((p) => p.status === 'Blocked' || p.status === 'Overdue').length,
    Clients: clients.filter((c) => c.health !== 'Healthy').length,
    Finance: invoices.filter((i) => i.status === 'Overdue').length,
    Hiring: roles.reduce((sum, r) => sum + r.openings, 0),
    Sales: deals.filter((d) => d.stage !== 'Closed Won').length,
  };

  // Strictly hide inaccessible apps when Editor role is selected
  const visibleApps = APP_LINKS.filter((item) => canAccess(item.key));

  const renderLink = (item) => {
    const Icon = item.icon;
    const count = badgeCounts[item.key];
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        onClick={closeMobile}
        title={sidebarCollapsed ? item.label : undefined}
        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
      >
        <Icon size={16} strokeWidth={1.75} className="nav-item-icon" aria-hidden="true" />
        {!sidebarCollapsed || mobileMenuOpen ? (
          <>
            <span className="truncate">{item.label}</span>
            {item.urgentBadge ? (
              <span className="nav-item-badge urgent">
                <span className="status-dot" />
                {item.urgentBadge}
              </span>
            ) : count > 0 ? (
              <span className="nav-item-badge">{count}</span>
            ) : null}
          </>
        ) : null}
      </NavLink>
    );
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileMenuOpen ? 'mobile-open' : ''}`}
        onClick={closeMobile}
        aria-hidden="true"
      />
      <aside
        className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileMenuOpen ? 'mobile-open' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-header">
          <NavLink to="/" className="brand-mark" onClick={closeMobile}>
            <span className="brand-icon" aria-hidden="true">N</span>
            {!sidebarCollapsed || mobileMenuOpen ? (
              <span className="brand-text">
                <span className="brand-name">NEXUS</span>
                <span className="brand-sub">Workspace</span>
              </span>
            ) : null}
          </NavLink>

          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>

          <button
            type="button"
            className="sidebar-mobile-close"
            onClick={closeMobile}
            aria-label="Close navigation menu"
          >
            <X size={15} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-group">
            <div className="nav-group-label">{sidebarCollapsed && !mobileMenuOpen ? 'WS' : 'Workspace'}</div>
            {WORKSPACE_LINKS.map(renderLink)}
          </div>

          <div className="nav-group">
            <div className="nav-group-label">{sidebarCollapsed && !mobileMenuOpen ? 'Apps' : 'Applications'}</div>
            {visibleApps.map(renderLink)}
          </div>

          <div className="nav-group">
            <div className="nav-group-label">{sidebarCollapsed && !mobileMenuOpen ? 'Sys' : 'System'}</div>
            {SYSTEM_LINKS.map(renderLink)}
          </div>
        </nav>

        <div className="sidebar-footer">
          {!sidebarCollapsed || mobileMenuOpen ? (
            <div className="role-card">
              <div className="role-card-label">
                <span>Role</span>
                <span>{role === 'Admin' ? 'All 5 apps' : '2 of 5 apps'}</span>
              </div>
              <div className="role-segmented" role="group" aria-label="Switch user role">
                <button
                  type="button"
                  className={`role-seg-btn ${role === 'Admin' ? 'active' : ''}`}
                  onClick={() => setRole('Admin')}
                >
                  <Shield size={12} /> Admin
                </button>
                <button
                  type="button"
                  className={`role-seg-btn ${role === 'Editor' ? 'active' : ''}`}
                  onClick={() => setRole('Editor')}
                >
                  <PenTool size={12} /> Editor
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="icon-btn"
              style={{ width: '100%' }}
              onClick={() => setRole(role === 'Admin' ? 'Editor' : 'Admin')}
              title={`Current role: ${role}. Click to switch.`}
              aria-label={`Switch role (currently ${role})`}
            >
              {role === 'Admin' ? <Shield size={15} /> : <PenTool size={15} />}
            </button>
          )}

          <div className="sidebar-user">
            <Avatar initials={CURRENT_USER.initials} color={CURRENT_USER.avatarColor} size="md" title={CURRENT_USER.name} />
            {!sidebarCollapsed || mobileMenuOpen ? (
              <div className="sidebar-user-info">
                <span className="sidebar-user-name">{CURRENT_USER.name}</span>
                <span className="sidebar-user-role">
                  {role === 'Admin' ? 'Workspace Admin' : 'Project Editor'}
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </aside>
    </>
  );
}
