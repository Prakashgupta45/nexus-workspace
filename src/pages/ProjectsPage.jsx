import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  LayoutGrid,
  List,
  PhoneCall,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TEAM_MEMBERS } from '../data/mockData';
import { formatCurrency, getStatusVariant } from '../utils/formatters';
import {
  Button,
  Card,
  CardBody,
  KpiCard,
  StatusTag,
  Tabs,
  Input,
  Select,
  DataTable,
  TableRow,
  EmptyState,
  Modal,
  Drawer,
  Avatar,
  Alert,
} from '../components/ui';

export function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { projects, clients, addProject, updateProjectStatus, addToast } = useApp();

  const [tab, setTab] = useState('All');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState('table');
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    name: '',
    clientId: 'cli-meridian',
    owner: 'Prakash Gupta',
    status: 'Active',
    budget: '75000',
    dueDate: 'Feb 18, 2027',
  });

  // Open detail drawer when coming from ?highlight=PRJ-XXX
  useEffect(() => {
    const hl = searchParams.get('highlight');
    if (hl) {
      const found = projects.find((p) => p.id === hl);
      if (found) setSelected(found);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, projects, setSearchParams]);

  // Keep drawer synced with latest state
  const activeSelected = useMemo(
    () => (selected ? projects.find((p) => p.id === selected.id) || selected : null),
    [selected, projects]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const matchTab =
        tab === 'All' ||
        (tab === 'Attention'
          ? p.status === 'Blocked' || p.status === 'Overdue' || p.status === 'At Risk'
          : p.status === tab);
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        p.owner.toLowerCase().includes(q);
      return matchTab && matchQuery;
    });
  }, [projects, tab, query]);

  const counts = {
    All: projects.length,
    Active: projects.filter((p) => p.status === 'Active').length,
    Attention: projects.filter((p) => ['Blocked', 'Overdue', 'At Risk'].includes(p.status)).length,
    Completed: projects.filter((p) => p.status === 'Completed').length,
  };

  const totalBudget = projects.reduce((s, p) => s + p.budget, 0);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      addToast('Please enter a project name', 'warning');
      return;
    }
    addProject(form);
    setForm({ name: '', clientId: 'cli-meridian', owner: 'Prakash Gupta', status: 'Active', budget: '75000', dueDate: 'Feb 18, 2027' });
    setCreateOpen(false);
  };

  const getMember = (name) =>
    TEAM_MEMBERS.find((m) => m.name === name) || { initials: name.slice(0, 2).toUpperCase(), color: '#4F46E5' };

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">Track active client deliveries, milestones, blockers, and budget utilization.</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setCreateOpen(true)}>
          New Project
        </Button>
      </div>

      <div className="kpi-grid">
        <KpiCard label="Total Projects" value={projects.length} icon={FolderKanban} meta={`${counts.Active} actively delivering`} />
        <KpiCard label="Need Attention" value={counts.Attention} icon={AlertTriangle} meta={<span className={counts.Attention > 0 ? 'text-danger fw-medium' : ''}>Blocked, overdue or at risk</span>} />
        <KpiCard label="Completed" value={counts.Completed} icon={CheckCircle2} meta="Delivered on scope" />
        <KpiCard label="Portfolio Budget" value={formatCurrency(totalBudget, true)} icon={Clock} meta="Across active engagements" />
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <Tabs
            variant="pill"
            active={tab}
            onChange={setTab}
            items={[
              { value: 'All', label: 'All', count: counts.All },
              { value: 'Active', label: 'Active', count: counts.Active },
              { value: 'Attention', label: 'Blocked / Risk', count: counts.Attention },
              { value: 'Completed', label: 'Completed', count: counts.Completed },
            ]}
          />
          <div className="toolbar-search">
            <Input icon={Search} placeholder="Search projects..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>
        <div className="toolbar-right">
          <div className="view-toggle">
            <button type="button" className={viewMode === 'table' ? 'active' : ''} onClick={() => setViewMode('table')} aria-label="Table view">
              <List size={14} />
            </button>
            <button type="button" className={viewMode === 'grid' ? 'active' : ''} onClick={() => setViewMode('grid')} aria-label="Grid view">
              <LayoutGrid size={14} />
            </button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={FolderKanban}
            title="No projects found"
            description="No projects match your search or status filter."
            actionLabel="Clear Filters"
            onAction={() => { setTab('All'); setQuery(''); }}
          />
        </Card>
      ) : viewMode === 'table' ? (
        <Card>
          <CardBody flush>
            <DataTable
              columns={[
                { label: 'ID' },
                { label: 'Project & Client' },
                { label: 'Owner' },
                { label: 'Progress', width: 170 },
                { label: 'Status' },
                { label: 'Due Date' },
                { label: 'Budget', align: 'right' },
              ]}
            >
              {filtered.map((p) => {
                const m = getMember(p.owner);
                return (
                  <TableRow key={p.id} clickable onClick={() => setSelected(p)}>
                    <td className="mono fw-semibold primary-cell">{p.id}</td>
                    <td>
                      <div className="fw-semibold text-primary">{p.name}</div>
                      <div className="text-xs text-tertiary">{p.clientName}</div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Avatar initials={m.initials} color={m.color} size="sm" />
                        <span>{p.owner}</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 progress-track">
                          <div
                            className={`progress-fill ${p.status === 'Blocked' || p.status === 'Overdue' ? 'danger' : p.status === 'Completed' ? 'success' : ''}`}
                            style={{ width: `${p.progress}%` }}
                          />
                        </div>
                        <span className="mono text-xs text-secondary" style={{ width: 32 }}>{p.progress}%</span>
                      </div>
                    </td>
                    <td>
                      <StatusTag variant={getStatusVariant(p.status)} dot>{p.status}</StatusTag>
                    </td>
                    <td>{p.dueDate}</td>
                    <td className="align-right mono fw-semibold text-primary">{formatCurrency(p.budget)}</td>
                  </TableRow>
                );
              })}
            </DataTable>
          </CardBody>
        </Card>
      ) : (
        <div className="entity-grid">
          {filtered.map((p) => {
            const m = getMember(p.owner);
            return (
              <Card key={p.id} clickable onClick={() => setSelected(p)}>
                <div className="project-card-body">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="mono text-xs text-muted">{p.id}</span>
                      <h3 className="text-md fw-semibold text-primary" style={{ marginTop: 2 }}>{p.name}</h3>
                      <p className="text-xs text-tertiary">{p.clientName}</p>
                    </div>
                    <StatusTag variant={getStatusVariant(p.status)} dot>{p.status}</StatusTag>
                  </div>
                  {p.blocker ? (
                    <div className="text-xs text-danger" style={{ lineHeight: 1.45 }}>{p.blocker}</div>
                  ) : null}
                  <div>
                    <div className="flex items-center justify-between text-xs text-tertiary" style={{ marginBottom: 6 }}>
                      <span>Completion</span>
                      <span className="mono fw-semibold text-primary">{p.progress}%</span>
                    </div>
                    <div className="progress-track">
                      <div
                        className={`progress-fill ${p.status === 'Blocked' || p.status === 'Overdue' ? 'danger' : p.status === 'Completed' ? 'success' : ''}`}
                        style={{ width: `${p.progress}%` }}
                      />
                    </div>
                  </div>
                  <div className="card-divider-footer">
                    <div className="flex items-center gap-2">
                      <Avatar initials={m.initials} color={m.color} size="sm" />
                      <span className="text-xs text-secondary">{p.owner}</span>
                    </div>
                    <span className="text-xs text-tertiary">Due {p.dueDate}</span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Project Detail Drawer */}
      <Drawer
        open={Boolean(activeSelected)}
        onClose={() => setSelected(null)}
        title={activeSelected?.name}
        subtitle={activeSelected ? `${activeSelected.id} · ${activeSelected.clientName}` : ''}
        footer={
          activeSelected ? (
            <>
              <Button
                variant="secondary"
                icon={PhoneCall}
                onClick={() => {
                  const cid = activeSelected.clientId;
                  setSelected(null);
                  navigate(clients.find((c) => c.id === cid)?.callInfo ? `/call-prep?client=${cid}` : '/clients');
                }}
              >
                Client Call Prep
              </Button>
              <Button variant="primary" onClick={() => setSelected(null)}>Done</Button>
            </>
          ) : null
        }
      >
        {activeSelected ? (
          <div className="flex-col gap-5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <StatusTag variant={getStatusVariant(activeSelected.status)} size="md" dot>
                {activeSelected.status}
              </StatusTag>
              <Select
                aria-label="Update project status"
                className="select-compact"
                value={activeSelected.status}
                onChange={(e) => updateProjectStatus(activeSelected.id, e.target.value)}
              >
                <option value="Active">Active</option>
                <option value="At Risk">At Risk</option>
                <option value="Blocked">Blocked</option>
                <option value="Overdue">Overdue</option>
                <option value="Completed">Completed</option>
              </Select>
            </div>

            {activeSelected.blocker ? (
              <Alert variant="danger" title="Active Blocker">{activeSelected.blocker}</Alert>
            ) : null}

            <div className="detail-kv-grid">
              <div>
                <div className="detail-kv-label">Owner</div>
                <div className="detail-kv-value">{activeSelected.owner}</div>
              </div>
              <div>
                <div className="detail-kv-label">Due Date</div>
                <div className="detail-kv-value">{activeSelected.dueDate}</div>
              </div>
              <div>
                <div className="detail-kv-label">Budget</div>
                <div className="detail-kv-value mono">{formatCurrency(activeSelected.budget)}</div>
              </div>
              <div>
                <div className="detail-kv-label">Spent</div>
                <div className="detail-kv-value mono">{formatCurrency(activeSelected.spent)}</div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs fw-semibold text-secondary" style={{ marginBottom: 8 }}>
                <span>OVERALL PROGRESS</span>
                <span className="mono">{activeSelected.progress}%</span>
              </div>
              <div className="progress-track lg">
                <div
                  className={`progress-fill ${activeSelected.status === 'Blocked' || activeSelected.status === 'Overdue' ? 'danger' : 'success'}`}
                  style={{ width: `${activeSelected.progress}%` }}
                />
              </div>
            </div>

            <div>
              <div className="text-xs fw-semibold text-secondary" style={{ marginBottom: 10, letterSpacing: '0.04em' }}>
                MILESTONES
              </div>
              <Card>
                <CardBody flush>
                  {activeSelected.milestones.map((ms, idx) => (
                    <div key={idx} className="list-row" style={{ alignItems: 'center' }}>
                      <div className="flex-1">
                        <div className="list-row-title">{ms.title}</div>
                        <div className="text-xs text-tertiary">Target: {ms.date}</div>
                      </div>
                      <StatusTag variant={getStatusVariant(ms.status)} dot>{ms.status}</StatusTag>
                    </div>
                  ))}
                </CardBody>
              </Card>
            </div>
          </div>
        ) : null}
      </Drawer>

      {/* New Project Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Project"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleCreate}>Create Project</Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="flex-col gap-4">
          <Input
            label="Project Name"
            required
            placeholder="e.g., Patient Mobile App v3"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <div className="grid-2">
            <Select
              label="Client Account"
              value={form.clientId}
              onChange={(e) => setForm((f) => ({ ...f, clientId: e.target.value }))}
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
            <Select
              label="Project Owner"
              value={form.owner}
              onChange={(e) => setForm((f) => ({ ...f, owner: e.target.value }))}
            >
              {TEAM_MEMBERS.map((m) => (
                <option key={m.name} value={m.name}>{m.name}</option>
              ))}
            </Select>
          </div>
          <div className="grid-3">
            <Select
              label="Initial Status"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            >
              <option value="Active">Active</option>
              <option value="At Risk">At Risk</option>
              <option value="Blocked">Blocked</option>
            </Select>
            <Input
              label="Budget (USD)"
              type="number"
              value={form.budget}
              onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
            />
            <Input
              label="Due Date"
              value={form.dueDate}
              onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
