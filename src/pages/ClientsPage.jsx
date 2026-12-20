import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  HeartPulse,
  PhoneCall,
  Search,
  Mail,
  DollarSign,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, getStatusVariant } from '../utils/formatters';
import {
  Button,
  Card,
  CardBody,
  KpiCard,
  StatusTag,
  Tabs,
  Input,
  Avatar,
  EmptyState,
  Drawer,
} from '../components/ui';

export function ClientsPage() {
  const navigate = useNavigate();
  const { clients, projects, approvals, canAccess } = useApp();
  const [healthTab, setHealthTab] = useState('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return clients.filter((c) => {
      const matchTab = healthTab === 'All' || c.health === healthTab;
      const matchQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.primaryContact.name.toLowerCase().includes(q);
      return matchTab && matchQuery;
    });
  }, [clients, healthTab, query]);

  const totalMrr = clients.reduce((s, c) => s + c.mrr, 0);
  const atRiskCount = clients.filter((c) => c.health === 'At Risk' || c.health === 'Needs Attention').length;

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1 className="page-title">Clients</h1>
          <p className="page-subtitle">Manage account health, stakeholder contacts, approvals, and upcoming calls.</p>
        </div>
        <Button variant="primary" icon={PhoneCall} onClick={() => navigate('/call-prep?client=cli-meridian')}>
          Open Call Prep
        </Button>
      </div>

      <div className="kpi-grid">
        <KpiCard label="Active Accounts" value={clients.length} icon={Building2} meta="Enterprise & Growth tiers" />
        <KpiCard label="Need Attention" value={atRiskCount} icon={AlertTriangle} meta={<span className={atRiskCount > 0 ? 'text-warning fw-medium' : ''}>Follow-up recommended</span>} />
        <KpiCard label="Pending Approvals" value={approvals.length} icon={HeartPulse} meta="Across active accounts" />
        {canAccess('Finance') ? (
          <KpiCard label="Monthly Retainer (MRR)" value={formatCurrency(totalMrr, true)} icon={DollarSign} meta="Recurring client revenue" />
        ) : (
          <KpiCard label="Upcoming Calls" value={clients.filter((c) => c.callInfo).length} icon={PhoneCall} meta="Next call in 10 minutes" />
        )}
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <Tabs
            variant="pill"
            active={healthTab}
            onChange={setHealthTab}
            items={[
              { value: 'All', label: 'All', count: clients.length },
              { value: 'Healthy', label: 'Healthy', count: clients.filter((c) => c.health === 'Healthy').length },
              { value: 'Needs Attention', label: 'Needs Attention', count: clients.filter((c) => c.health === 'Needs Attention').length },
              { value: 'At Risk', label: 'At Risk', count: clients.filter((c) => c.health === 'At Risk').length },
            ]}
          />
          <div className="toolbar-search">
            <Input icon={Search} placeholder="Search clients or contacts..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={Building2}
            title="No clients match"
            description="Adjust your health filter or search query."
            actionLabel="Reset"
            onAction={() => { setHealthTab('All'); setQuery(''); }}
          />
        </Card>
      ) : (
        <div className="entity-grid">
          {filtered.map((c) => {
            const cProjects = projects.filter((p) => p.clientId === c.id && p.status !== 'Completed');
            const cApprovals = approvals.filter((a) => a.clientId === c.id);
            return (
              <Card key={c.id} clickable onClick={() => setSelected(c)}>
                <div className="project-card-body">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3" style={{ minWidth: 0 }}>
                      <Avatar initials={c.primaryContact.initials} color={c.primaryContact.color} size="lg" />
                      <div style={{ minWidth: 0 }}>
                        <h3 className="text-md fw-semibold text-primary truncate">{c.name}</h3>
                        <p className="text-xs text-tertiary truncate">{c.industry} · {c.tier}</p>
                      </div>
                    </div>
                    <StatusTag variant={getStatusVariant(c.health)} dot>{c.health}</StatusTag>
                  </div>

                  <div className="detail-kv-grid" style={{ padding: '10px 12px' }}>
                    <div>
                      <div className="detail-kv-label">Contact</div>
                      <div className="text-xs fw-semibold text-primary truncate" style={{ marginTop: 2 }}>{c.primaryContact.name}</div>
                    </div>
                    <div>
                      <div className="detail-kv-label">Next Call</div>
                      <div className="text-xs fw-semibold text-primary truncate" style={{ marginTop: 2 }}>{c.nextCall}</div>
                    </div>
                    <div>
                      <div className="detail-kv-label">Active Projects</div>
                      <div className="text-xs fw-semibold text-primary" style={{ marginTop: 2 }}>{cProjects.length} active · {cApprovals.length} approvals</div>
                    </div>
                    {canAccess('Finance') ? (
                      <div>
                        <div className="detail-kv-label">MRR</div>
                        <div className="text-xs fw-semibold mono text-primary" style={{ marginTop: 2 }}>{formatCurrency(c.mrr)}</div>
                      </div>
                    ) : (
                      <div>
                        <div className="detail-kv-label">Owner</div>
                        <div className="text-xs fw-semibold text-primary truncate" style={{ marginTop: 2 }}>{c.accountOwner}</div>
                      </div>
                    )}
                  </div>

                  <div className="card-divider-footer">
                    <span className="text-xs text-tertiary">Last touch: {c.lastContact}</span>
                    {c.callInfo ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        iconRight={ArrowRight}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/call-prep?client=${c.id}`);
                        }}
                      >
                        Call brief
                      </Button>
                    ) : (
                      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setSelected(c); }}>
                        Details
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Client Drawer */}
      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name}
        subtitle={selected ? `${selected.industry} · ${selected.tier} Tier` : ''}
        footer={
          selected ? (
            <>
              {selected.callInfo ? (
                <Button
                  variant="primary"
                  icon={PhoneCall}
                  onClick={() => {
                    const id = selected.id;
                    setSelected(null);
                    navigate(`/call-prep?client=${id}`);
                  }}
                >
                  Open Call Prep
                </Button>
              ) : null}
              <Button variant="secondary" onClick={() => setSelected(null)}>Close</Button>
            </>
          ) : null
        }
      >
        {selected ? (
          <div className="flex-col gap-5">
            <div className="flex items-center gap-3">
              <Avatar initials={selected.primaryContact.initials} color={selected.primaryContact.color} size="lg" />
              <div>
                <div className="text-md fw-semibold text-primary">{selected.primaryContact.name}</div>
                <div className="text-xs text-tertiary">{selected.primaryContact.title}</div>
                <div className="flex items-center gap-2 text-xs text-secondary" style={{ marginTop: 4 }}>
                  <Mail size={12} /> {selected.primaryContact.email}
                </div>
              </div>
            </div>

            <div className="detail-kv-grid">
              <div>
                <div className="detail-kv-label">Account Health</div>
                <div style={{ marginTop: 4 }}><StatusTag variant={getStatusVariant(selected.health)} dot>{selected.health}</StatusTag></div>
              </div>
              <div>
                <div className="detail-kv-label">Account Owner</div>
                <div className="detail-kv-value">{selected.accountOwner}</div>
              </div>
              <div>
                <div className="detail-kv-label">Next Call</div>
                <div className="detail-kv-value">{selected.nextCall}</div>
              </div>
              <div>
                <div className="detail-kv-label">Timezone</div>
                <div className="detail-kv-value">{selected.primaryContact.timezone}</div>
              </div>
              {canAccess('Finance') ? (
                <>
                  <div>
                    <div className="detail-kv-label">Monthly Retainer</div>
                    <div className="detail-kv-value mono">{formatCurrency(selected.mrr)}</div>
                  </div>
                  <div>
                    <div className="detail-kv-label">Outstanding Balance</div>
                    <div className="detail-kv-value mono">{formatCurrency(selected.outstandingBalance)}</div>
                  </div>
                </>
              ) : null}
            </div>

            <div>
              <div className="text-xs fw-semibold text-secondary" style={{ marginBottom: 8, letterSpacing: '0.04em' }}>
                LINKED PROJECTS
              </div>
              <Card>
                <CardBody flush>
                  {projects
                    .filter((p) => p.clientId === selected.id)
                    .map((p) => (
                      <div key={p.id} className="list-row" style={{ alignItems: 'center' }}>
                        <div className="flex-1">
                          <div className="list-row-title">{p.name}</div>
                          <div className="text-xs text-tertiary">{p.id} · Due {p.dueDate}</div>
                        </div>
                        <StatusTag variant={getStatusVariant(p.status)} dot>{p.status}</StatusTag>
                      </div>
                    ))}
                </CardBody>
              </Card>
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
