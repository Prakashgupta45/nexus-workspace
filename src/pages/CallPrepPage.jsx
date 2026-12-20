import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Mail,
  Phone,
  Globe,
  UserCheck,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Copy,
  MessageSquareQuote,
  Check,
  Plus,
  Send,
  AlertCircle,
  ArrowRight,
  FolderKanban,
  Receipt,
  Users,
  TrendingUp,
  ListChecks,
  Lock,
  CornerDownRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatCountdown, getStatusVariant } from '../utils/formatters';
import {
  Avatar,
  Button,
  Card,
  CardHeader,
  CardBody,
  StatusTag,
  Tabs,
  DataTable,
  TableRow,
  Input,
  Alert,
} from '../components/ui';

export function CallPrepPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    canAccess,
    clients,
    projects,
    approvals,
    invoices,
    roles,
    deals,
    toggleClientWaitingItem,
    toggleAgendaItem,
    addAgendaItem,
    nudgeApproval,
    addToast,
  } = useApp();

  const callClients = useMemo(() => clients.filter((c) => Boolean(c.callInfo)), [clients]);
  const paramId = searchParams.get('client');
  const activeClient = useMemo(
    () => callClients.find((c) => c.id === paramId) || callClients[0],
    [callClients, paramId]
  );

  const [secondsLeft, setSecondsLeft] = useState(598);
  const [timerRunning, setTimerRunning] = useState(true);
  const [newAgenda, setNewAgenda] = useState('');

  useEffect(() => {
    setSecondsLeft(activeClient?.callInfo?.secondsUntilCall ?? 598);
    setTimerRunning(true);
  }, [activeClient?.id]);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, secondsLeft]);

  const clientProjects = useMemo(
    () => projects.filter((p) => p.clientId === activeClient.id),
    [projects, activeClient.id]
  );
  const clientApprovals = useMemo(
    () => approvals.filter((a) => a.clientId === activeClient.id),
    [approvals, activeClient.id]
  );
  const clientInvoices = useMemo(
    () => invoices.filter((i) => i.clientId === activeClient.id),
    [invoices, activeClient.id]
  );
  const clientRoles = useMemo(
    () => roles.filter((r) => r.clientId === activeClient.id),
    [roles, activeClient.id]
  );
  const clientDeals = useMemo(
    () => deals.filter((d) => d.clientId === activeClient.id),
    [deals, activeClient.id]
  );

  const openWaitingClient = activeClient.waitingOnClient.filter((i) => !i.resolved).length;
  const openWaitingUs = activeClient.waitingOnUs.filter((i) => !i.resolved).length;

  const paidTotal = clientInvoices
    .filter((i) => i.status === 'Paid')
    .reduce((sum, i) => sum + i.amount, 0);
  const outstandingTotal = clientInvoices
    .filter((i) => i.status === 'Overdue' || i.status === 'Pending')
    .reduce((sum, i) => sum + i.amount, 0);

  const lastMsg = activeClient.callInfo.lastClientMessage;

  const handleCopyDialIn = async () => {
    try {
      await navigator.clipboard.writeText(activeClient.callInfo.dialInUrl);
      addToast('Meeting link copied to clipboard', 'success');
    } catch {
      addToast(`Link ready: ${activeClient.callInfo.dialInUrl}`, 'info');
    }
  };

  const handleAddAgenda = (e) => {
    e.preventDefault();
    if (!newAgenda.trim()) return;
    addAgendaItem(activeClient.id, newAgenda);
    setNewAgenda('');
  };

  return (
    <div className="page-enter">
      {/* Slim Client Switcher Bar */}
      <div className="call-prep-topbar">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="eyebrow">Call Briefing</span>
          <Tabs
            variant="pill"
            active={activeClient.id}
            onChange={(id) => setSearchParams({ client: id })}
            items={callClients.map((c) => ({
              value: c.id,
              label: c.name.split(' ')[0],
            }))}
          />
        </div>
        <span className="text-xs text-tertiary">
          {activeClient.callInfo.scheduledLabel}
        </span>
      </div>

      {/* Compact Client Header + Live Countdown (ABOVE THE FOLD) */}
      <div className="call-prep-header">
        <div className="call-client-id">
          <Avatar
            initials={activeClient.primaryContact.initials}
            color={activeClient.primaryContact.color}
            size="lg"
            title={activeClient.primaryContact.name}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="call-client-name">{activeClient.primaryContact.name}</h1>
              <span className="text-sm text-secondary">
                {activeClient.primaryContact.title} · <span className="text-primary fw-medium">{activeClient.name}</span>
              </span>
              <StatusTag variant={getStatusVariant(activeClient.health)} dot>
                {activeClient.health}
              </StatusTag>
            </div>
            <div className="call-client-meta">
              <span><Mail size={12} /> {activeClient.primaryContact.email}</span>
              <span><Phone size={12} /> {activeClient.primaryContact.phone}</span>
              <span><Globe size={12} /> {activeClient.primaryContact.timezone}</span>
              <span><UserCheck size={12} /> Owner: {activeClient.accountOwner}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div
            className={`countdown-pill ${secondsLeft === 0 ? 'live' : !timerRunning ? 'paused' : ''}`}
            title="Live call countdown"
          >
            <Clock size={13} />
            <span>{secondsLeft === 0 ? 'Starting now' : `Call in ${formatCountdown(secondsLeft)}`}</span>
          </div>
          <button
            type="button"
            className="icon-btn sm"
            onClick={() => setTimerRunning((r) => !r)}
            aria-label={timerRunning ? 'Pause timer' : 'Resume timer'}
            title={timerRunning ? 'Pause timer' : 'Resume timer'}
          >
            {timerRunning ? <Pause size={13} /> : <Play size={13} />}
          </button>
          <button
            type="button"
            className="icon-btn sm"
            onClick={() => {
              setSecondsLeft(598);
              setTimerRunning(true);
            }}
            aria-label="Reset 10 minute countdown"
            title="Reset to 09:58"
          >
            <RotateCcw size={13} />
          </button>
          <Button variant="secondary" size="sm" icon={Copy} onClick={handleCopyDialIn}>
            Copy link
          </Button>
        </div>
      </div>

      {/* HERO — LAST CLIENT MESSAGE (Highest visual priority, cleanly above the fold) */}
      <section className="last-message-hero" aria-label="Last client message">
        <div className="last-message-label-row">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="last-message-eyebrow">
              <MessageSquareQuote size={13} />
              Last Client Message
            </span>
            <span className="list-row-sep">·</span>
            <span className="text-xs text-tertiary">
              {lastMsg.channel}, {lastMsg.timestamp}
            </span>
            <span className="list-row-sep">·</span>
            <StatusTag variant={getStatusVariant(lastMsg.urgency)} dot>
              {lastMsg.urgency}
            </StatusTag>
          </div>
          <span className="text-xs text-tertiary">
            Sentiment: <span className="text-secondary fw-medium">{lastMsg.sentiment}</span>
          </span>
        </div>

        <p className="last-message-quote">{lastMsg.text}</p>

        <div className="last-message-asks">
          <span className="eyebrow" style={{ fontSize: 10.5 }}>Key asks</span>
          {lastMsg.keyAsks.map((ask, idx) => (
            <span key={idx} className="last-message-ask-item">
              <span className="last-message-ask-num">{idx + 1}.</span>
              <span>{ask}</span>
            </span>
          ))}
        </div>

        <div className="last-message-cue">
          <CornerDownRight size={13} className="text-muted shrink-0" style={{ marginTop: 2 }} />
          <span>
            <span className="text-primary fw-medium">Suggested opener:</span> {lastMsg.responseCue}
          </span>
        </div>
      </section>

      {/* EXPLICIT SPLIT: WAITING ON CLIENT vs WAITING ON US (Above the Fold) */}
      <div className="waiting-split-grid">
        <Card>
          <div className="waiting-card-header client">
            <span className="waiting-card-title">
              <Clock size={13} className="text-accent" />
              Waiting on Client
            </span>
            <span className="waiting-count">{openWaitingClient} open</span>
          </div>
          <div>
            {activeClient.waitingOnClient.map((item) => (
              <div key={item.id} className={`waiting-item ${item.resolved ? 'resolved' : ''}`}>
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <button
                    type="button"
                    className={`check-btn success ${item.resolved ? 'checked' : ''}`}
                    style={{ marginTop: 2 }}
                    onClick={() => toggleClientWaitingItem(activeClient.id, 'client', item.id)}
                    aria-label={item.resolved ? 'Reopen client item' : 'Mark received from client'}
                  >
                    {item.resolved ? <Check size={11} strokeWidth={2.75} /> : null}
                  </button>
                  <div className="min-w-0">
                    <div className="waiting-item-title">{item.title}</div>
                    <div className="text-xs text-tertiary" style={{ marginTop: 2 }}>
                      {item.owner} · Waiting {item.waitingDays}d
                    </div>
                  </div>
                </div>
                <span className="waiting-cat">{item.category}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="waiting-card-header us">
            <span className="waiting-card-title">
              <AlertCircle size={13} className="text-warning" />
              Waiting on Us
            </span>
            <span className="waiting-count">{openWaitingUs} open</span>
          </div>
          <div>
            {activeClient.waitingOnUs.map((item) => (
              <div key={item.id} className={`waiting-item ${item.resolved ? 'resolved' : ''}`}>
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <button
                    type="button"
                    className={`check-btn success ${item.resolved ? 'checked' : ''}`}
                    style={{ marginTop: 2 }}
                    onClick={() => toggleClientWaitingItem(activeClient.id, 'us', item.id)}
                    aria-label={item.resolved ? 'Reopen our item' : 'Mark ready'}
                  >
                    {item.resolved ? <Check size={11} strokeWidth={2.75} /> : null}
                  </button>
                  <div className="min-w-0">
                    <div className="waiting-item-title">{item.title}</div>
                    <div className="text-xs text-tertiary" style={{ marginTop: 2 }}>
                      {item.owner} · Due <span className="text-secondary fw-medium">{item.due}</span>
                    </div>
                  </div>
                </div>
                <span className="waiting-cat">{item.category}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* BELOW THE FOLD: Recent Conversation History + Meeting Agenda */}
      <div className="call-brief-grid">
        <Card>
          <CardHeader
            title="Recent Conversation"
            subtitle="Email, Slack Connect, and call summaries"
          />
          <CardBody flush>
            {activeClient.conversationHistory.map((m) => (
              <div key={m.id} className={`message-thread-item ${m.from === 'client' ? 'is-client' : ''}`}>
                <Avatar
                  initials={m.author.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  color={m.from === 'client' ? activeClient.primaryContact.color : '#475569'}
                  size="md"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm fw-medium text-primary">{m.author}</span>
                      <span className="text-xs text-tertiary">
                        {m.from === 'client' ? 'Client' : 'Internal'} · {m.channel}
                      </span>
                    </div>
                    <span className="text-xs text-muted">{m.time}</span>
                  </div>
                  <p className="message-body">{m.body}</p>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title={
              <>
                <ListChecks size={15} className="text-tertiary" /> Meeting Agenda
              </>
            }
            subtitle={`${activeClient.agenda.filter((a) => a.checked).length} of ${activeClient.agenda.length} covered`}
          />
          <CardBody flush>
            {activeClient.agenda.map((item) => (
              <div key={item.id} className={`list-row ${item.checked ? 'done' : ''}`}>
                <button
                  type="button"
                  className={`check-btn ${item.checked ? 'checked' : ''}`}
                  style={{ marginTop: 2 }}
                  onClick={() => toggleAgendaItem(activeClient.id, item.id)}
                  aria-label="Toggle agenda item"
                >
                  {item.checked ? <Check size={11} strokeWidth={2.75} /> : null}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="list-row-title">{item.text}</div>
                  <div className="list-row-meta">
                    <span>{item.owner}</span>
                    <span className="list-row-sep">·</span>
                    <span className="mono">{item.duration}</span>
                  </div>
                </div>
              </div>
            ))}
            <form onSubmit={handleAddAgenda} className="agenda-form">
              <div className="flex-1">
                <Input
                  placeholder="Add agenda item or follow-up..."
                  value={newAgenda}
                  onChange={(e) => setNewAgenda(e.target.value)}
                />
              </div>
              <Button type="submit" variant="primary" size="md" icon={Plus}>
                Add
              </Button>
            </form>
          </CardBody>
        </Card>
      </div>

      {/* Active Projects + Pending Approvals */}
      <div className="grid-2" style={{ marginBottom: 'var(--space-4)' }}>
        <Card>
          <CardHeader
            title={
              <>
                <FolderKanban size={15} className="text-tertiary" /> Active Projects
              </>
            }
            action={
              <Button variant="ghost" size="sm" iconRight={ArrowRight} onClick={() => navigate('/projects')}>
                Projects
              </Button>
            }
          />
          <CardBody flush>
            {clientProjects.map((p) => (
              <div key={p.id} className="list-row flex-col" style={{ gap: 6 }}>
                <div className="flex items-center justify-between gap-2" style={{ width: '100%' }}>
                  <div className="min-w-0">
                    <span className="text-xs mono text-muted" style={{ marginRight: 6 }}>{p.id}</span>
                    <span className="text-sm fw-medium text-primary">{p.name}</span>
                  </div>
                  <StatusTag variant={getStatusVariant(p.status)} dot>{p.status}</StatusTag>
                </div>
                {p.blocker ? (
                  <div className="text-xs text-tertiary">{p.blocker}</div>
                ) : null}
                <div className="flex items-center gap-3" style={{ width: '100%' }}>
                  <div className="flex-1 progress-track">
                    <div
                      className={`progress-fill ${p.status === 'Blocked' || p.status === 'Overdue' ? 'danger' : 'success'}`}
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                  <span className="text-xs mono text-secondary">{p.progress}%</span>
                  <span className="text-xs text-tertiary">Due {p.dueDate}</span>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Pending Client Approvals"
            subtitle="Sign-offs awaiting stakeholder response"
          />
          <CardBody flush>
            {clientApprovals.length === 0 ? (
              <div className="empty-state compact">
                <div className="empty-state-title">No pending approvals</div>
                <div className="empty-state-desc">This account has zero stalled sign-offs.</div>
              </div>
            ) : (
              clientApprovals.map((a) => (
                <div key={a.id} className="list-row centered">
                  <div className="flex-1 min-w-0">
                    <div className="list-row-title">{a.title}</div>
                    <div className="list-row-meta">
                      <span>{a.type}</span>
                      <span className="list-row-sep">·</span>
                      <span>{a.owner}</span>
                      <span className="list-row-sep">·</span>
                      <span>{a.waitingSince}</span>
                    </div>
                  </div>
                  <Button
                    variant={a.reminded ? 'ghost' : 'secondary'}
                    size="sm"
                    icon={a.reminded ? Check : Send}
                    disabled={a.reminded}
                    onClick={() => nudgeApproval(a.id)}
                  >
                    {a.reminded ? 'Sent' : 'Remind'}
                  </Button>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      {/* Invoices / Hiring / Sales Section (RBAC-aware) */}
      {canAccess('Finance') ? (
        <div className="flex-col gap-4">
          <Card>
            <CardHeader
              title={
                <>
                  <Receipt size={15} className="text-tertiary" /> Invoices &amp; Balance
                </>
              }
              subtitle="Account billing snapshot"
              action={
                <div className="flex items-center gap-4 text-xs flex-wrap">
                  <span className="text-secondary">
                    Outstanding <strong className="mono text-danger fw-semibold">{formatCurrency(outstandingTotal)}</strong>
                  </span>
                  <span className="text-secondary">
                    Paid <strong className="mono text-success fw-semibold">{formatCurrency(paidTotal)}</strong>
                  </span>
                </div>
              }
            />
            <CardBody flush>
              <DataTable
                columns={[
                  { label: 'Invoice' },
                  { label: 'Description' },
                  { label: 'Due Date' },
                  { label: 'Status' },
                  { label: 'Amount', align: 'right' },
                ]}
              >
                {clientInvoices.map((inv) => (
                  <TableRow key={inv.id} compact>
                    <td className="mono primary-cell">{inv.id}</td>
                    <td>
                      <div className="text-primary fw-medium">{inv.project}</div>
                      {inv.note ? <div className="text-xs text-tertiary">{inv.note}</div> : null}
                    </td>
                    <td className="tabular">{inv.dueDate}</td>
                    <td>
                      <StatusTag variant={getStatusVariant(inv.status)} dot>
                        {inv.status}
                        {inv.daysOverdue > 0 ? ` (${inv.daysOverdue}d)` : ''}
                      </StatusTag>
                    </td>
                    <td className="align-right mono fw-medium text-primary">
                      {formatCurrency(inv.amount)}
                    </td>
                  </TableRow>
                ))}
              </DataTable>
            </CardBody>
          </Card>

          <div className="grid-2">
            <Card>
              <CardHeader
                title={
                  <>
                    <Users size={15} className="text-tertiary" /> Hiring Requirements
                  </>
                }
                action={
                  <Button variant="ghost" size="sm" iconRight={ArrowRight} onClick={() => navigate('/hiring')}>
                    Hiring
                  </Button>
                }
              />
              <CardBody flush>
                {clientRoles.length === 0 ? (
                  <div className="empty-state compact">
                    <div className="empty-state-title">Fully staffed</div>
                    <div className="empty-state-desc">No open requisitions tied to this account.</div>
                  </div>
                ) : (
                  clientRoles.map((r) => (
                    <div key={r.id} className="list-row centered">
                      <div className="flex-1 min-w-0">
                        <div className="list-row-title">{r.title}</div>
                        <div className="list-row-meta">
                          <span>{r.openings} opening{r.openings > 1 ? 's' : ''}</span>
                          <span className="list-row-sep">·</span>
                          <span>{r.candidatesCount} candidates</span>
                          <span className="list-row-sep">·</span>
                          <span>HM: {r.hiringManager}</span>
                        </div>
                      </div>
                      <StatusTag variant={getStatusVariant(r.status)} dot>{r.status}</StatusTag>
                    </div>
                  ))
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title={
                  <>
                    <TrendingUp size={15} className="text-tertiary" /> Sales Opportunities
                  </>
                }
                action={
                  <Button variant="ghost" size="sm" iconRight={ArrowRight} onClick={() => navigate('/sales')}>
                    Sales
                  </Button>
                }
              />
              <CardBody flush>
                {clientDeals.length === 0 ? (
                  <div className="empty-state compact">
                    <div className="empty-state-title">No active deals</div>
                    <div className="empty-state-desc">No expansion opportunities currently logged.</div>
                  </div>
                ) : (
                  clientDeals.map((d) => (
                    <div key={d.id} className="list-row centered">
                      <div className="flex-1 min-w-0">
                        <div className="list-row-title truncate">{d.title}</div>
                        <div className="list-row-meta">
                          <span className="tabular">{d.probability}% prob</span>
                          <span className="list-row-sep">·</span>
                          <span>Close {d.closeDate}</span>
                        </div>
                      </div>
                      <div className="flex-col items-end gap-1 shrink-0">
                        <span className="mono fw-medium text-primary text-sm">{formatCurrency(d.value, true)}</span>
                        <StatusTag variant={getStatusVariant(d.stage)}>{d.stage}</StatusTag>
                      </div>
                    </div>
                  ))
                )}
              </CardBody>
            </Card>
          </div>
        </div>
      ) : (
        <Alert variant="info" title="Billing, Hiring & Pipeline sections are hidden in Editor mode">
          <span className="flex items-center gap-2">
            <Lock size={13} /> Switch to the Admin role in the sidebar or topbar to inspect invoices, staffing requisitions, and expansion deals.
          </span>
        </Alert>
      )}
    </div>
  );
}
