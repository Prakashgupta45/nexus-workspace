import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  INITIAL_CLIENTS,
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_APPROVALS,
  INITIAL_INVOICES,
  INITIAL_ROLES,
  INITIAL_CANDIDATES,
  INITIAL_DEALS,
  INITIAL_ACTIVITY,
  INITIAL_NOTIFICATIONS,
} from '../data/mockData';

const AppContext = createContext(null);

// Central Role-Based Access Control Matrix
export const ROLE_PERMISSIONS = {
  Admin: ['Home', 'CallPrep', 'Projects', 'Clients', 'Finance', 'Hiring', 'Sales', 'DesignSystem'],
  Editor: ['Home', 'CallPrep', 'Projects', 'Clients', 'DesignSystem'],
};

export function AppProvider({ children }) {
  // Persisted theme (light default)
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('nexus-theme') || 'light';
    } catch {
      return 'light';
    }
  });

  // Persisted role (Admin default)
  const [role, setRoleState] = useState(() => {
    try {
      return localStorage.getItem('nexus-role') || 'Admin';
    } catch {
      return 'Admin';
    }
  });

  // Persisted sidebar collapse
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('nexus-sidebar-collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Domain state (interactive mutations across pages!)
  const [clients, setClients] = useState(INITIAL_CLIENTS);
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [approvals, setApprovals] = useState(INITIAL_APPROVALS);
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [roles, setRoles] = useState(INITIAL_ROLES);
  const [candidates, setCandidates] = useState(INITIAL_CANDIDATES);
  const [deals, setDeals] = useState(INITIAL_DEALS);
  const [activity, setActivity] = useState(INITIAL_ACTIVITY);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  // Toast stack
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('nexus-theme', theme);
    } catch {
      /* ignore storage errors */
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('nexus-sidebar-collapsed', String(sidebarCollapsed));
    } catch {
      /* ignore storage errors */
    }
  }, [sidebarCollapsed]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      addToast(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} theme`, 'info');
      return next;
    });
  }, [addToast]);

  const setRole = useCallback(
    (nextRole) => {
      if (nextRole === role) return;
      setRoleState(nextRole);
      try {
        localStorage.setItem('nexus-role', nextRole);
      } catch {
        /* ignore */
      }
      addToast(
        nextRole === 'Admin'
          ? 'Admin role active — all 5 applications unlocked'
          : 'Editor role active — Finance, Hiring & Sales hidden',
        nextRole === 'Admin' ? 'success' : 'warning'
      );
    },
    [role, addToast]
  );

  const canAccess = useCallback(
    (appKey) => ROLE_PERMISSIONS[role]?.includes(appKey) ?? false,
    [role]
  );

  // Global keyboard shortcut Cmd/Ctrl + K
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pushActivity = useCallback((app, actor, action, type = 'info') => {
    setActivity((prev) => [
      { id: `act-${Date.now()}`, app, actor, action, time: 'Just now', type },
      ...prev.slice(0, 14),
    ]);
  }, []);

  // --- Interactive Actions ---
  const toggleTask = useCallback(
    (taskId) => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== taskId) return t;
          const nextDone = !t.done;
          addToast(nextDone ? 'Task marked complete' : 'Task reopened', nextDone ? 'success' : 'info');
          return { ...t, done: nextDone };
        })
      );
    },
    [addToast]
  );

  const addTask = useCallback(
    (title, app = 'Projects', priority = 'Medium') => {
      const newTask = {
        id: `tsk-${Date.now()}`,
        title: title.trim(),
        app,
        priority,
        due: 'Today',
        done: false,
      };
      setTasks((prev) => [newTask, ...prev]);
      pushActivity(app, 'Prakash Gupta', `added priority task “${title.trim()}”`, 'primary');
      addToast('Priority task added', 'success');
    },
    [addToast, pushActivity]
  );

  const nudgeApproval = useCallback(
    (approvalId) => {
      setApprovals((prev) =>
        prev.map((a) => (a.id === approvalId ? { ...a, reminded: true } : a))
      );
      const found = approvals.find((a) => a.id === approvalId);
      if (found) {
        pushActivity('Clients', 'Prakash Gupta', `sent approval nudge to ${found.owner} (${found.clientName})`, 'info');
        addToast(`Reminder sent to ${found.owner}`, 'success');
      }
    },
    [approvals, addToast, pushActivity]
  );

  const toggleClientWaitingItem = useCallback(
    (clientId, side, itemId) => {
      setClients((prev) =>
        prev.map((c) => {
          if (c.id !== clientId) return c;
          const listKey = side === 'client' ? 'waitingOnClient' : 'waitingOnUs';
          return {
            ...c,
            [listKey]: c[listKey].map((item) =>
              item.id === itemId ? { ...item, resolved: !item.resolved } : item
            ),
          };
        })
      );
      addToast('Item status updated', 'success');
    },
    [addToast]
  );

  const toggleAgendaItem = useCallback((clientId, agendaId) => {
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        return {
          ...c,
          agenda: c.agenda.map((a) => (a.id === agendaId ? { ...a, checked: !a.checked } : a)),
        };
      })
    );
  }, []);

  const addAgendaItem = useCallback(
    (clientId, text, owner = 'Prakash Gupta', duration = '5 min') => {
      setClients((prev) =>
        prev.map((c) => {
          if (c.id !== clientId) return c;
          return {
            ...c,
            agenda: [
              ...c.agenda,
              { id: `ag-${Date.now()}`, text: text.trim(), owner, duration, checked: false },
            ],
          };
        })
      );
      addToast('Added to meeting agenda', 'success');
    },
    [addToast]
  );

  const addProject = useCallback(
    (projectData) => {
      const nextNum = 120 + projects.length;
      const client = clients.find((c) => c.id === projectData.clientId);
      const newProject = {
        id: `PRJ-${nextNum}`,
        name: projectData.name.trim(),
        clientId: projectData.clientId,
        clientName: client?.name || 'Internal',
        status: projectData.status || 'Active',
        health: projectData.status === 'Blocked' ? 'At Risk' : 'On Track',
        progress: Number(projectData.progress) || 10,
        dueDate: projectData.dueDate || 'Feb 15, 2027',
        owner: projectData.owner || 'Prakash Gupta',
        budget: Number(projectData.budget) || 60000,
        spent: 0,
        blocker: projectData.status === 'Blocked' ? 'Awaiting initial client sign-off.' : null,
        daysOverdue: 0,
        milestones: [
          { title: 'Kickoff & Technical Scoping', status: 'In Progress', date: 'Dec 22' },
          { title: 'Design & Architecture Review', status: 'Pending', date: 'Jan 12' },
          { title: 'Production Launch', status: 'Pending', date: projectData.dueDate || 'Feb 15' },
        ],
      };
      setProjects((prev) => [newProject, ...prev]);
      pushActivity('Projects', 'Prakash Gupta', `created project ${newProject.name} (${newProject.id})`, 'success');
      addToast(`Project ${newProject.id} created`, 'success');
    },
    [projects.length, clients, addToast, pushActivity]
  );

  const updateProjectStatus = useCallback(
    (projectId, nextStatus) => {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          return {
            ...p,
            status: nextStatus,
            health:
              nextStatus === 'Completed' || nextStatus === 'Active'
                ? 'On Track'
                : nextStatus === 'Blocked'
                ? 'At Risk'
                : p.health,
            progress: nextStatus === 'Completed' ? 100 : p.progress,
            blocker: nextStatus === 'Active' || nextStatus === 'Completed' ? null : p.blocker,
            daysOverdue: nextStatus === 'Active' || nextStatus === 'Completed' ? 0 : p.daysOverdue,
          };
        })
      );
      addToast(`Project moved to ${nextStatus}`, 'success');
    },
    [addToast]
  );

  const markInvoicePaid = useCallback(
    (invoiceId) => {
      setInvoices((prev) =>
        prev.map((inv) =>
          inv.id === invoiceId
            ? { ...inv, status: 'Paid', daysOverdue: 0, note: 'Marked paid today.' }
            : inv
        )
      );
      pushActivity('Finance', 'Prakash Gupta', `marked invoice ${invoiceId} as Paid`, 'success');
      addToast(`${invoiceId} marked as Paid`, 'success');
    },
    [addToast, pushActivity]
  );

  const addInvoice = useCallback(
    (data) => {
      const client = clients.find((c) => c.id === data.clientId);
      const nextNum = 2060 + invoices.length;
      const newInv = {
        id: `INV-${nextNum}`,
        clientId: data.clientId,
        clientName: client?.name || 'Client',
        project: data.project.trim(),
        amount: Number(data.amount) || 0,
        status: data.status || 'Pending',
        issuedDate: 'Dec 20, 2026',
        dueDate: data.dueDate || 'Jan 19, 2027',
        daysOverdue: 0,
        note: 'Created from NEXUS Finance.',
      };
      setInvoices((prev) => [newInv, ...prev]);
      pushActivity('Finance', 'Prakash Gupta', `issued ${newInv.id} for ${newInv.clientName}`, 'primary');
      addToast(`Invoice ${newInv.id} created`, 'success');
    },
    [clients, invoices.length, addToast, pushActivity]
  );

  const advanceCandidateStage = useCallback(
    (candId) => {
      const order = ['Screening', 'Interview', 'Final Round', 'Offer', 'Hired'];
      setCandidates((prev) =>
        prev.map((c) => {
          if (c.id !== candId) return c;
          const idx = order.indexOf(c.stage);
          const next = order[Math.min(idx + 1, order.length - 1)];
          if (next !== c.stage) {
            pushActivity('Hiring', 'Prakash Gupta', `moved ${c.name} to ${next}`, 'success');
            addToast(`${c.name} moved to ${next}`, 'success');
          }
          return { ...c, stage: next };
        })
      );
    },
    [addToast, pushActivity]
  );

  const updateDealStage = useCallback(
    (dealId, nextStage) => {
      const probMap = { Discovery: 30, Proposal: 60, Negotiation: 80, 'Closed Won': 100 };
      setDeals((prev) =>
        prev.map((d) =>
          d.id === dealId
            ? { ...d, stage: nextStage, probability: probMap[nextStage] ?? d.probability }
            : d
        )
      );
      pushActivity('Sales', 'Prakash Gupta', `updated deal ${dealId} stage to ${nextStage}`, 'info');
      addToast(`Deal moved to ${nextStage}`, 'success');
    },
    [addToast, pushActivity]
  );

  const addDeal = useCallback(
    (data) => {
      const nextNum = 320 + deals.length;
      const newDeal = {
        id: `DL-${nextNum}`,
        title: data.title.trim(),
        clientId: data.clientId || null,
        clientName: data.clientName.trim(),
        value: Number(data.value) || 0,
        probability: data.stage === 'Negotiation' ? 75 : data.stage === 'Proposal' ? 55 : 30,
        stage: data.stage || 'Discovery',
        owner: data.owner || 'Sofia Alvarez',
        closeDate: data.closeDate || 'Feb 28, 2027',
        nextAction: data.nextAction?.trim() || 'Schedule discovery call',
      };
      setDeals((prev) => [newDeal, ...prev]);
      pushActivity('Sales', 'Prakash Gupta', `added deal ${newDeal.title} ($${newDeal.value.toLocaleString()})`, 'success');
      addToast(`Deal ${newDeal.id} added to pipeline`, 'success');
    },
    [deals.length, addToast, pushActivity]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    addToast('All notifications marked read', 'info');
  }, [addToast]);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  }, []);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      role,
      setRole,
      canAccess,
      sidebarCollapsed,
      setSidebarCollapsed,
      mobileMenuOpen,
      setMobileMenuOpen,
      searchOpen,
      setSearchOpen,
      clients,
      projects,
      tasks,
      approvals,
      invoices,
      roles,
      setRoles,
      candidates,
      deals,
      activity,
      notifications,
      toasts,
      addToast,
      dismissToast,
      toggleTask,
      addTask,
      nudgeApproval,
      toggleClientWaitingItem,
      toggleAgendaItem,
      addAgendaItem,
      addProject,
      updateProjectStatus,
      markInvoicePaid,
      addInvoice,
      advanceCandidateStage,
      updateDealStage,
      addDeal,
      markAllNotificationsRead,
      markNotificationRead,
    }),
    [
      theme,
      toggleTheme,
      role,
      setRole,
      canAccess,
      sidebarCollapsed,
      mobileMenuOpen,
      searchOpen,
      clients,
      projects,
      tasks,
      approvals,
      invoices,
      roles,
      candidates,
      deals,
      activity,
      notifications,
      toasts,
      addToast,
      dismissToast,
      toggleTask,
      addTask,
      nudgeApproval,
      toggleClientWaitingItem,
      toggleAgendaItem,
      addAgendaItem,
      addProject,
      updateProjectStatus,
      markInvoicePaid,
      addInvoice,
      advanceCandidateStage,
      updateDealStage,
      addDeal,
      markAllNotificationsRead,
      markNotificationRead,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
