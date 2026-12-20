import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  Clock,
  Receipt,
  Users,
  PhoneCall,
  Plus,
  Check,
  AlertTriangle,
  ArrowRight,
  Send,
  TrendingUp,
  Briefcase,
  Activity,
  Building2,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SALES_STAGES } from '../data/mockData';
import { formatCurrency, formatCurrentDate, getGreeting, getStatusVariant } from '../utils/formatters';
import {
  Button,
  Card,
  CardHeader,
  CardBody,
  KpiCard,
  StatusTag,
  Tabs,
  Modal,
  Input,
  Select,
  EmptyState,
} from '../components/ui';

export function HomePage() {
  const navigate = useNavigate();
  const {
    role,
    canAccess,
    projects,
    tasks,
    approvals,
    invoices,
    roles,
    candidates,
    deals,
    activity,
    clients,
    toggleTask,
    addTask,
    nudgeApproval,
    addToast,
  } = useApp();

  const [taskTab, setTaskTab] = useState('all');
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', app: 'Projects', priority: 'High' });

  const activeProjects = projects.filter((p) => p.status !== 'Completed');
  const overdueOrBlocked = projects.filter((p) => p.status === 'Blocked' || p.status === 'Overdue');
  const outstandingInvoices = invoices.filter((i) => i.status === 'Overdue' || i.status === 'Pending');
  const overdueInvoices = invoices.filter((i) => i.status === 'Overdue');
  const outstandingTotal = outstandingInvoices.reduce((s, i) => s + i.amount, 0);
  const openPositions = roles.reduce((s, r) => s + r.openings, 0);

  const permittedTasks = useMemo(
    () => tasks.filter((t) => role === 'Admin' || canAccess(t.app)),
    [tasks, role, canAccess]
  );

  const filteredTasks = useMemo(() => {
    if (taskTab === 'pending') return permittedTasks.filter((t) => !t.done);
    if (taskTab === 'done') return permittedTasks.filter((t) => t.done);
    return permittedTasks;
  }, [permittedTasks, taskTab]);

  const permittedActivity = useMemo(
    () => activity.filter((a) => role === 'Admin' || canAccess(a.app)).slice(0, 5),
    [activity, role, canAccess]
  );

  const pipelineByStage = useMemo(() => {
    return SALES_STAGES.map((stage) => {
      const stageDeals = deals.filter((d) => d.stage === stage);
      return {
        stage,
        count: stageDeals.length,
        value: stageDeals.reduce((sum, d) => sum + d.value, 0),
      };
    });
  }, [deals]);

  const totalPipeline = pipelineByStage
    .filter((s) => s.stage !== 'Closed Won')
    .reduce((sum, s) => sum + s.value, 0);

  const stageColors = {
    Discovery: 'var(--info)',
    Proposal: 'var(--accent-primary)',
    Negotiation: 'var(--warning)',
    'Closed Won': 'var(--success)',
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) {
      addToast('Please enter a task description', 'warning');
      return;
    }
    addTask(taskForm.title, taskForm.app, taskForm.priority);
    setTaskForm({ title: '', app: 'Projects', priority: 'High' });
    setNewTaskOpen(false);
  };

  const appIconMap = {
    Projects: FolderKanban,
    Clients: Building2,
    Finance: Receipt,
    Hiring: Users,
    Sales: TrendingUp,
  };

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">{getGreeting()}, Prakash</h1>
          <p className="page-subtitle">
            {formatCurrentDate()} · {overdueOrBlocked.length} projects need attention
            {canAccess('Finance') ? ` · ${overdueInvoices.length} overdue invoices` : ''}
            {role === 'Editor' ? ' · Editor view (Projects & Clients)' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="secondary" icon={Plus} onClick={() => setNewTaskOpen(true)}>
            Add Task
          </Button>
          <Button
            variant="primary"
            icon={PhoneCall}
            onClick={() => navigate('/call-prep?client=cli-meridian')}
          >
            Prep Call
          </Button>
        </div>
      </div>

      {/* Upcoming Call Strip — flat crisp CRM strip */}
      <div className="next-call-banner">
        <div className="flex items-center gap-3 min-w-0">
          <span className="next-call-icon" aria-hidden="true">
            <PhoneCall size={15} strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm fw-semibold text-primary">
                Meridian Health Systems — Call in 10 minutes
              </span>
              <span className="text-xs text-danger fw-medium">High priority</span>
            </div>
            <div className="text-xs text-secondary truncate" style={{ marginTop: 1 }}>
              Sarah Jenkins asked about HIPAA mobile-web logging and holding INV-2048 until Friday UAT.
            </div>
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          iconRight={ArrowRight}
          onClick={() => navigate('/call-prep?client=cli-meridian')}
        >
          Open brief
        </Button>
      </div>

      {/* Compact, monochrome KPI row */}
      <div className="kpi-grid">
        <KpiCard
          label="Active Projects"
          value={activeProjects.length}
          icon={FolderKanban}
          onClick={() => navigate('/projects')}
          meta={
            <>
              <span className="text-danger fw-medium">{overdueOrBlocked.length} need attention</span>
              <span className="list-row-sep">·</span>
              <span>{clients.length} accounts</span>
            </>
          }
        />
        <KpiCard
          label="Pending Approvals"
          value={approvals.length}
          icon={Clock}
          onClick={() => navigate('/clients')}
          meta={
            <>
              <span className="text-warning fw-medium">Oldest 7d</span>
              <span className="list-row-sep">·</span>
              <span>2 Meridian items</span>
            </>
          }
        />
        {canAccess('Finance') ? (
          <KpiCard
            label="Outstanding Invoices"
            value={formatCurrency(outstandingTotal, true)}
            icon={Receipt}
            onClick={() => navigate('/finance')}
            meta={
              <>
                <span className="text-danger fw-medium">{overdueInvoices.length} overdue</span>
                <span className="list-row-sep">·</span>
                <span>{outstandingInvoices.length} unpaid</span>
              </>
            }
          />
        ) : (
          <KpiCard
            label="Active Clients"
            value={clients.length}
            icon={Building2}
            onClick={() => navigate('/clients')}
            meta={<span>{clients.filter((c) => c.health !== 'Healthy').length} require follow-up</span>}
          />
        )}
        {canAccess('Hiring') ? (
          <KpiCard
            label="Open Positions"
            value={openPositions}
            icon={Users}
            onClick={() => navigate('/hiring')}
            meta={
              <>
                <span className="text-success fw-medium">1 offer pending</span>
                <span className="list-row-sep">·</span>
                <span>{candidates.length} finalists</span>
              </>
            }
          />
        ) : (
          <KpiCard
            label="Tasks Due Today"
            value={permittedTasks.filter((t) => !t.done).length}
            icon={CheckCircle2}
            meta={<span>{permittedTasks.filter((t) => t.done).length} completed today</span>}
          />
        )}
      </div>

      {/* Main Split: Priority Tasks + Overdue & Blocked Projects */}
      <div className="home-main-grid">
        <Card>
          <CardHeader
            title="Today’s Tasks"
            subtitle={`${permittedTasks.filter((t) => !t.done).length} open items across your workspace`}
            action={
              <Tabs
                variant="pill"
                active={taskTab}
                onChange={setTaskTab}
                items={[
                  { value: 'all', label: 'All', count: permittedTasks.length },
                  { value: 'pending', label: 'Open', count: permittedTasks.filter((t) => !t.done).length },
                  { value: 'done', label: 'Done', count: permittedTasks.filter((t) => t.done).length },
                ]}
              />
            }
          />
          <CardBody flush>
            {filteredTasks.length === 0 ? (
              <EmptyState
                compact
                icon={CheckCircle2}
                title="All caught up"
                description="No tasks match this filter right now."
              />
            ) : (
              filteredTasks.map((task) => (
                <div key={task.id} className={`list-row ${task.done ? 'done' : ''}`}>
                  <button
                    type="button"
                    className={`check-btn ${task.done ? 'checked' : ''}`}
                    style={{ marginTop: 2 }}
                    onClick={() => toggleTask(task.id)}
                    aria-label={task.done ? 'Mark task incomplete' : 'Mark task complete'}
                  >
                    {task.done ? <Check size={11} strokeWidth={2.75} /> : null}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="list-row-title">{task.title}</div>
                    <div className="list-row-meta">
                      <span className="priority-inline">
                        <span className={`priority-dot ${task.priority.toLowerCase()}`} />
                        {task.priority}
                      </span>
                      <span className="list-row-sep">·</span>
                      <span>{task.app}</span>
                      <span className="list-row-sep">·</span>
                      <span>{task.due}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Overdue & Blocked"
            subtitle="Delivery risks requiring follow-up"
            action={
              <Button variant="ghost" size="sm" iconRight={ArrowRight} onClick={() => navigate('/projects')}>
                Projects
              </Button>
            }
          />
          <CardBody flush>
            {overdueOrBlocked.length === 0 ? (
              <EmptyState
                compact
                icon={ShieldCheck}
                title="No blocked projects"
                description="Every active project is progressing on schedule."
              />
            ) : (
              overdueOrBlocked.map((proj) => (
                <div
                  key={proj.id}
                  className="list-row clickable"
                  onClick={() => navigate(`/projects?highlight=${proj.id}`)}
                >
                  <AlertTriangle
                    size={15}
                    className="text-danger shrink-0"
                    style={{ marginTop: 3 }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="list-row-title">{proj.name}</span>
                      <StatusTag variant={getStatusVariant(proj.status)} dot>
                        {proj.status}
                        {proj.daysOverdue > 0 ? ` · ${proj.daysOverdue}d` : ''}
                      </StatusTag>
                    </div>
                    <div className="text-xs text-tertiary" style={{ marginTop: 3, lineHeight: 1.45 }}>
                      {proj.blocker}
                    </div>
                    <div className="flex items-center justify-between gap-3" style={{ marginTop: 8 }}>
                      <div className="flex-1 progress-track">
                        <div className="progress-fill danger" style={{ width: `${proj.progress}%` }} />
                      </div>
                      <span className="text-xs mono text-secondary">{proj.progress}%</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      {/* Client Responses Pending + Finance Alerts (Admin) / Activity */}
      <div className="grid-2" style={{ marginBottom: 'var(--space-4)' }}>
        <Card>
          <CardHeader
            title="Client Responses Pending"
            subtitle="Open sign-offs waiting on stakeholders"
            action={
              <Button variant="ghost" size="sm" iconRight={ArrowRight} onClick={() => navigate('/clients')}>
                Clients
              </Button>
            }
          />
          <CardBody flush>
            {approvals.map((item) => (
              <div key={item.id} className="list-row centered">
                <div className="flex-1 min-w-0">
                  <div className="list-row-title truncate">{item.title}</div>
                  <div className="list-row-meta">
                    <span className="text-secondary">{item.clientName}</span>
                    <span className="list-row-sep">·</span>
                    <span>{item.owner}</span>
                    <span className="list-row-sep">·</span>
                    <span>{item.waitingSince}</span>
                  </div>
                </div>
                <Button
                  variant={item.reminded ? 'ghost' : 'secondary'}
                  size="sm"
                  icon={item.reminded ? Check : Send}
                  disabled={item.reminded}
                  onClick={() => nudgeApproval(item.id)}
                >
                  {item.reminded ? 'Sent' : 'Nudge'}
                </Button>
              </div>
            ))}
          </CardBody>
        </Card>

        {canAccess('Finance') ? (
          <Card>
            <CardHeader
              title="Finance Alerts"
              subtitle="Overdue receivables and drafts"
              action={
                <Button variant="ghost" size="sm" iconRight={ArrowRight} onClick={() => navigate('/finance')}>
                  Finance
                </Button>
              }
            />
            <CardBody flush>
              {overdueInvoices.map((inv) => (
                <div key={inv.id} className="finance-alert-row">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <span className="finance-alert-dot danger" aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="mono text-xs fw-medium text-primary">{inv.id}</span>
                        <span className="text-sm fw-medium text-primary">{inv.clientName}</span>
                        <span className="mono text-sm fw-semibold text-primary">
                          {formatCurrency(inv.amount)}
                        </span>
                      </div>
                      <div className="text-xs text-tertiary" style={{ marginTop: 2 }}>
                        {inv.daysOverdue}d overdue · {inv.note}
                      </div>
                    </div>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => navigate('/finance')}>
                    Review
                  </Button>
                </div>
              ))}
              <div className="finance-alert-row">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <span className="finance-alert-dot warning" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="mono text-xs fw-medium text-primary">INV-2059</span>
                      <span className="text-sm fw-medium text-primary">Meridian Health</span>
                      <span className="mono text-sm fw-semibold text-primary">$18,500</span>
                    </div>
                    <div className="text-xs text-tertiary" style={{ marginTop: 2 }}>
                      Draft ready to issue once procurement signs the SOW addendum.
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate('/finance')}>
                  Open
                </Button>
              </div>
            </CardBody>
          </Card>
        ) : (
          <Card>
            <CardHeader
              title="Recent Activity"
              subtitle="Filtered to your Editor permissions"
            />
            <CardBody flush>
              {permittedActivity.map((act) => {
                const Icon = appIconMap[act.app] || Activity;
                return (
                  <div key={act.id} className="activity-item">
                    <span className="activity-icon-wrap">
                      <Icon size={13} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-secondary" style={{ lineHeight: 1.45 }}>
                        <span className="text-primary fw-medium">{act.actor}</span> {act.action}
                      </div>
                      <div className="text-xs text-muted" style={{ marginTop: 2 }}>
                        {act.app} · {act.time}
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardBody>
          </Card>
        )}
      </div>

      {/* Bottom 3-Col (Admin): Hiring Updates, Sales Pipeline Summary, Recent Activity */}
      {canAccess('Hiring') && canAccess('Sales') ? (
        <div className="home-bottom-grid">
          <Card>
            <CardHeader
              title="Hiring Updates"
              subtitle={`${openPositions} open across ${roles.length} roles`}
              action={
                <Button variant="ghost" size="sm" iconRight={ArrowRight} onClick={() => navigate('/hiring')}>
                  View
                </Button>
              }
            />
            <CardBody flush>
              {candidates.slice(0, 4).map((c) => (
                <div key={c.id} className="list-row">
                  <Briefcase size={14} className="text-muted shrink-0" style={{ marginTop: 3 }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="list-row-title truncate">{c.name}</span>
                      <StatusTag variant={getStatusVariant(c.stage)}>{c.stage}</StatusTag>
                    </div>
                    <div className="text-xs text-tertiary truncate" style={{ marginTop: 2 }}>
                      {c.roleTitle} · {c.nextStep}
                    </div>
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Sales Pipeline"
              subtitle="Open Q4 / Q1 opportunities"
              action={
                <Button variant="ghost" size="sm" iconRight={ArrowRight} onClick={() => navigate('/sales')}>
                  Pipeline
                </Button>
              }
            />
            <CardBody>
              <div className="flex items-center justify-between">
                <div>
                  <div className="eyebrow">Active Pipeline</div>
                  <div className="kpi-value" style={{ marginTop: 2 }}>
                    {formatCurrency(totalPipeline, true)}
                  </div>
                </div>
                <span className="text-xs text-success fw-medium">
                  {deals.filter((d) => d.stage === 'Closed Won').length} closed won
                </span>
              </div>

              <div className="pipeline-bar">
                {pipelineByStage.map((s) => {
                  const totalAll = pipelineByStage.reduce((sum, x) => sum + x.value, 0) || 1;
                  return (
                    <div
                      key={s.stage}
                      className="pipeline-bar-seg"
                      style={{
                        width: `${(s.value / totalAll) * 100}%`,
                        background: stageColors[s.stage],
                      }}
                      title={`${s.stage}: ${formatCurrency(s.value)}`}
                    />
                  );
                })}
              </div>

              <div className="flex-col gap-2">
                {pipelineByStage.map((s) => (
                  <div key={s.stage} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-secondary">
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          background: stageColors[s.stage],
                        }}
                      />
                      {s.stage}
                      <span className="text-muted text-xs">{s.count}</span>
                    </span>
                    <span className="mono fw-medium text-primary">{formatCurrency(s.value, true)}</span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Recent Activity"
              subtitle="Cross-app timeline"
            />
            <CardBody flush>
              {permittedActivity.map((act) => {
                const Icon = appIconMap[act.app] || Activity;
                return (
                  <div key={act.id} className="activity-item">
                    <span className="activity-icon-wrap">
                      <Icon size={13} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-secondary" style={{ lineHeight: 1.45 }}>
                        <span className="text-primary fw-medium">{act.actor}</span> {act.action}
                      </div>
                      <div className="text-xs text-muted" style={{ marginTop: 2 }}>
                        {act.app} · {act.time}
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardBody>
          </Card>
        </div>
      ) : null}

      {/* Add Task Modal */}
      <Modal
        open={newTaskOpen}
        onClose={() => setNewTaskOpen(false)}
        title="Add Priority Task"
        footer={
          <>
            <Button variant="secondary" onClick={() => setNewTaskOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAddTask}>Create Task</Button>
          </>
        }
      >
        <form onSubmit={handleAddTask} className="flex-col gap-4">
          <Input
            label="Task Description"
            required
            placeholder="e.g., Confirm UAT rollback checklist with Daniel"
            value={taskForm.title}
            onChange={(e) => setTaskForm((f) => ({ ...f, title: e.target.value }))}
          />
          <div className="grid-2">
            <Select
              label="Application"
              value={taskForm.app}
              onChange={(e) => setTaskForm((f) => ({ ...f, app: e.target.value }))}
            >
              <option value="Projects">Projects</option>
              <option value="Clients">Clients</option>
              {canAccess('Finance') ? <option value="Finance">Finance</option> : null}
              {canAccess('Hiring') ? <option value="Hiring">Hiring</option> : null}
              {canAccess('Sales') ? <option value="Sales">Sales</option> : null}
            </Select>
            <Select
              label="Priority"
              value={taskForm.priority}
              onChange={(e) => setTaskForm((f) => ({ ...f, priority: e.target.value }))}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </Select>
          </div>
        </form>
      </Modal>
    </div>
  );
}
