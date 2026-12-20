import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  FolderKanban,
  Building2,
  Receipt,
  Users,
  TrendingUp,
  PhoneCall,
  Home,
  Palette,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';

export function SearchModal() {
  const {
    searchOpen,
    setSearchOpen,
    canAccess,
    projects,
    clients,
    invoices,
    roles,
    deals,
  } = useApp();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [];

    const navPages = [
      { id: 'p-home', group: 'Pages', title: 'Home Dashboard', meta: 'Daily overview', route: '/', icon: Home, key: 'Home' },
      { id: 'p-call', group: 'Pages', title: 'Before Client Call', meta: 'Meridian Health · In 10m', route: '/call-prep?client=cli-meridian', icon: PhoneCall, key: 'CallPrep' },
      { id: 'p-proj', group: 'Pages', title: 'Projects', meta: 'Delivery tracking', route: '/projects', icon: FolderKanban, key: 'Projects' },
      { id: 'p-cli', group: 'Pages', title: 'Clients', meta: 'Accounts & health', route: '/clients', icon: Building2, key: 'Clients' },
      { id: 'p-fin', group: 'Pages', title: 'Finance', meta: 'Invoices & cashflow', route: '/finance', icon: Receipt, key: 'Finance' },
      { id: 'p-hir', group: 'Pages', title: 'Hiring', meta: 'Open roles & pipeline', route: '/hiring', icon: Users, key: 'Hiring' },
      { id: 'p-sal', group: 'Pages', title: 'Sales', meta: 'Deals & forecast', route: '/sales', icon: TrendingUp, key: 'Sales' },
      { id: 'p-ds', group: 'Pages', title: 'Design System', meta: 'Tokens & 8 components', route: '/design-system', icon: Palette, key: 'DesignSystem' },
    ];

    navPages.forEach((p) => {
      if (canAccess(p.key)) list.push(p);
    });

    projects.forEach((p) =>
      list.push({
        id: p.id,
        group: 'Projects',
        title: `${p.id} · ${p.name}`,
        meta: `${p.clientName} · ${p.status}`,
        route: `/projects?highlight=${p.id}`,
        icon: FolderKanban,
      })
    );

    clients.forEach((c) =>
      list.push({
        id: c.id,
        group: 'Clients',
        title: c.name,
        meta: `${c.primaryContact.name} · ${c.health}`,
        route: c.callInfo ? `/call-prep?client=${c.id}` : `/clients`,
        icon: Building2,
      })
    );

    if (canAccess('Finance')) {
      invoices.forEach((inv) =>
        list.push({
          id: inv.id,
          group: 'Finance',
          title: `${inv.id} · ${inv.clientName}`,
          meta: `${formatCurrency(inv.amount)} · ${inv.status}`,
          route: '/finance',
          icon: Receipt,
        })
      );
    }

    if (canAccess('Hiring')) {
      roles.forEach((r) =>
        list.push({
          id: r.id,
          group: 'Hiring',
          title: r.title,
          meta: `${r.department} · ${r.status}`,
          route: '/hiring',
          icon: Users,
        })
      );
    }

    if (canAccess('Sales')) {
      deals.forEach((d) =>
        list.push({
          id: d.id,
          group: 'Sales',
          title: d.title,
          meta: `${formatCurrency(d.value)} · ${d.stage}`,
          route: '/sales',
          icon: TrendingUp,
        })
      );
    }

    if (!q) return list.slice(0, 12);
    return list.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query, canAccess, projects, clients, invoices, roles, deals]);

  const grouped = useMemo(() => {
    const map = {};
    items.forEach((it) => {
      if (!map[it.group]) map[it.group] = [];
      map[it.group].push(it);
    });
    return Object.entries(map);
  }, [items]);

  if (!searchOpen) return null;

  return (
    <>
      <div className="overlay-backdrop" onClick={() => setSearchOpen(false)} />
      <div className="modal-wrap align-top" role="dialog" aria-modal="true" aria-label="Workspace search">
        <div className="modal-dialog lg" onClick={(e) => e.stopPropagation()}>
          <div className="cmd-input-row">
            <Search size={17} className="text-muted" />
            <input
              ref={inputRef}
              type="text"
              className="cmd-input"
              placeholder="Jump to pages, projects, clients, invoices..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              type="button"
              className="kbd"
              style={{ cursor: 'pointer' }}
              onClick={() => setSearchOpen(false)}
            >
              ESC
            </button>
          </div>
          <div className="cmd-results">
            {grouped.length === 0 ? (
              <div className="empty-state compact">
                <div className="empty-state-title">No matches for “{query}”</div>
                <div className="empty-state-desc">Try searching a client name, project ID, or page title.</div>
              </div>
            ) : (
              grouped.map(([group, groupItems]) => (
                <div key={group}>
                  <div className="cmd-group-label">{group}</div>
                  {groupItems.map((it) => {
                    const Icon = it.icon;
                    return (
                      <button
                        key={it.id}
                        type="button"
                        className="cmd-item"
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(it.route);
                        }}
                      >
                        <Icon size={15} className="text-tertiary shrink-0" />
                        <div className="flex-1" style={{ minWidth: 0 }}>
                          <div className="cmd-item-title truncate">{it.title}</div>
                          <div className="cmd-item-meta truncate">{it.meta}</div>
                        </div>
                        <ArrowRight size={13} className="text-muted shrink-0" />
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
