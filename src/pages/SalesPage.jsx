import { useState, useMemo } from 'react';
import {
  TrendingUp,
  Target,
  Award,
  DollarSign,
  Plus,
  Search,
  LayoutGrid,
  List,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SALES_STAGES, TEAM_MEMBERS } from '../data/mockData';
import { formatCurrency, getStatusVariant } from '../utils/formatters';
import {
  Button,
  Card,
  CardBody,
  KpiCard,
  StatusTag,
  Input,
  Select,
  DataTable,
  TableRow,
  Modal,
  Drawer,
  EmptyState,
} from '../components/ui';

export function SalesPage() {
  const { deals, addDeal, updateDealStage, addToast } = useApp();
  const [viewMode, setViewMode] = useState('board');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    clientName: '',
    value: '65000',
    stage: 'Discovery',
    owner: 'Sofia Alvarez',
    closeDate: 'Feb 28, 2027',
    nextAction: '',
  });

  const activeDeal = useMemo(
    () => (selected ? deals.find((d) => d.id === selected.id) || selected : null),
    [selected, deals]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deals.filter(
      (d) =>
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.clientName.toLowerCase().includes(q) ||
        d.owner.toLowerCase().includes(q)
    );
  }, [deals, query]);

  const openDeals = deals.filter((d) => d.stage !== 'Closed Won');
  const totalPipeline = openDeals.reduce((s, d) => s + d.value, 0);
  const weightedForecast = openDeals.reduce((s, d) => s + d.value * (d.probability / 100), 0);
  const wonTotal = deals.filter((d) => d.stage === 'Closed Won').reduce((s, d) => s + d.value, 0);
  const avgDeal = deals.length ? Math.round(deals.reduce((s, d) => s + d.value, 0) / deals.length) : 0;

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.clientName.trim()) {
      addToast('Please enter both opportunity title and account name', 'warning');
      return;
    }
    addDeal(form);
    setForm({ title: '', clientName: '', value: '65000', stage: 'Discovery', owner: 'Sofia Alvarez', closeDate: 'Feb 28, 2027', nextAction: '' });
    setCreateOpen(false);
  };

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales</h1>
          <p className="page-subtitle">Expansion deals, new logos, weighted forecast, and closing stage velocity.</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setCreateOpen(true)}>
          New Deal
        </Button>
      </div>

      <div className="kpi-grid">
        <KpiCard label="Open Pipeline" value={formatCurrency(totalPipeline, true)} icon={TrendingUp} meta={`${openDeals.length} active opportunities`} />
        <KpiCard label="Weighted Forecast" value={formatCurrency(weightedForecast, true)} icon={Target} meta="Probability-adjusted value" />
        <KpiCard label="Closed Won (Q4)" value={formatCurrency(wonTotal, true)} icon={Award} meta="Converted to delivery" />
        <KpiCard label="Avg. Deal Size" value={formatCurrency(avgDeal, true)} icon={DollarSign} meta="Expansion & new logo" />
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="toolbar-search">
            <Input icon={Search} placeholder="Search deals or accounts..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>
        <div className="toolbar-right">
          <div className="view-toggle">
            <button type="button" className={viewMode === 'board' ? 'active' : ''} onClick={() => setViewMode('board')} aria-label="Board view">
              <LayoutGrid size={14} /> Board
            </button>
            <button type="button" className={viewMode === 'table' ? 'active' : ''} onClick={() => setViewMode('table')} aria-label="Table view">
              <List size={14} /> List
            </button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState icon={TrendingUp} title="No deals found" description="Clear your search to view the full pipeline." actionLabel="Reset" onAction={() => setQuery('')} />
        </Card>
      ) : viewMode === 'board' ? (
        <div className="kanban-board">
          {SALES_STAGES.map((stage) => {
            const stageDeals = filtered.filter((d) => d.stage === stage);
            const stageVal = stageDeals.reduce((s, d) => s + d.value, 0);
            return (
              <div key={stage} className="kanban-col">
                <div className="kanban-col-header">
                  <div className="flex items-center gap-2">
                    <StatusTag variant={getStatusVariant(stage)} dot>{stage}</StatusTag>
                    <span className="text-xs text-muted fw-semibold">{stageDeals.length}</span>
                  </div>
                  <span className="mono text-xs fw-semibold text-primary">{formatCurrency(stageVal, true)}</span>
                </div>
                <div className="kanban-col-body">
                  {stageDeals.map((deal) => (
                    <div key={deal.id} className="kanban-card" onClick={() => setSelected(deal)}>
                      <div className="flex items-center justify-between">
                        <span className="mono text-xs text-muted">{deal.id}</span>
                        <span className="text-xs text-tertiary">{deal.probability}% prob</span>
                      </div>
                      <div className="text-sm fw-semibold text-primary" style={{ lineHeight: 1.35 }}>
                        {deal.title}
                      </div>
                      <div className="text-xs text-secondary">{deal.clientName}</div>
                      <div className="flex items-center justify-between" style={{ paddingTop: 6, borderTop: '1px solid var(--border-subtle)' }}>
                        <span className="mono text-sm fw-semibold text-primary">{formatCurrency(deal.value, true)}</span>
                        <span className="text-xs text-tertiary">{deal.closeDate.split(',')[0]}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardBody flush>
            <DataTable
              columns={[
                { label: 'ID' },
                { label: 'Opportunity' },
                { label: 'Owner' },
                { label: 'Stage' },
                { label: 'Prob', align: 'center' },
                { label: 'Close Date' },
                { label: 'Value', align: 'right' },
              ]}
            >
              {filtered.map((d) => (
                <TableRow key={d.id} clickable onClick={() => setSelected(d)}>
                  <td className="mono fw-semibold primary-cell">{d.id}</td>
                  <td>
                    <div className="fw-semibold text-primary">{d.title}</div>
                    <div className="text-xs text-tertiary">{d.clientName}</div>
                  </td>
                  <td>{d.owner}</td>
                  <td><StatusTag variant={getStatusVariant(d.stage)} dot>{d.stage}</StatusTag></td>
                  <td className="align-center mono text-secondary">{d.probability}%</td>
                  <td>{d.closeDate}</td>
                  <td className="align-right mono fw-semibold text-primary">{formatCurrency(d.value)}</td>
                </TableRow>
              ))}
            </DataTable>
          </CardBody>
        </Card>
      )}

      {/* Deal Detail Drawer */}
      <Drawer
        open={Boolean(activeDeal)}
        onClose={() => setSelected(null)}
        title={activeDeal?.title}
        subtitle={activeDeal ? `${activeDeal.id} · ${activeDeal.clientName}` : ''}
        footer={
          activeDeal ? (
            <>
              {activeDeal.stage !== 'Closed Won' ? (
                <Button
                  variant="primary"
                  iconRight={ArrowRight}
                  onClick={() => {
                    const idx = SALES_STAGES.indexOf(activeDeal.stage);
                    updateDealStage(activeDeal.id, SALES_STAGES[idx + 1]);
                  }}
                >
                  Advance Stage
                </Button>
              ) : null}
              <Button variant="secondary" onClick={() => setSelected(null)}>Close</Button>
            </>
          ) : null
        }
      >
        {activeDeal ? (
          <div className="flex-col gap-5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <StatusTag variant={getStatusVariant(activeDeal.stage)} size="md" dot>
                {activeDeal.stage}
              </StatusTag>
              <Select
                aria-label="Update deal stage"
                className="select-compact"
                value={activeDeal.stage}
                onChange={(e) => updateDealStage(activeDeal.id, e.target.value)}
              >
                {SALES_STAGES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </div>

            <div className="detail-kv-grid">
              <div>
                <div className="detail-kv-label">Deal Value</div>
                <div className="detail-kv-value mono">{formatCurrency(activeDeal.value)}</div>
              </div>
              <div>
                <div className="detail-kv-label">Win Probability</div>
                <div className="detail-kv-value mono">{activeDeal.probability}%</div>
              </div>
              <div>
                <div className="detail-kv-label">Deal Owner</div>
                <div className="detail-kv-value">{activeDeal.owner}</div>
              </div>
              <div>
                <div className="detail-kv-label">Target Close</div>
                <div className="detail-kv-value">{activeDeal.closeDate}</div>
              </div>
            </div>

            <Card>
              <CardBody compact>
                <div className="detail-kv-label" style={{ marginBottom: 4 }}>Next Action</div>
                <div className="text-sm text-primary">{activeDeal.nextAction}</div>
              </CardBody>
            </Card>
          </div>
        ) : null}
      </Drawer>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add Pipeline Opportunity"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleCreate}>Add Deal</Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="flex-col gap-4">
          <Input
            label="Opportunity Title"
            required
            placeholder="e.g., Meridian Analytics Tier 2 Expansion"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
          <Input
            label="Company / Account"
            required
            placeholder="e.g., Meridian Health Systems"
            value={form.clientName}
            onChange={(e) => setForm((f) => ({ ...f, clientName: e.target.value }))}
          />
          <div className="grid-3">
            <Input label="Value (USD)" type="number" value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))} />
            <Select label="Stage" value={form.stage} onChange={(e) => setForm((f) => ({ ...f, stage: e.target.value }))}>
              {SALES_STAGES.slice(0, 3).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
            <Select label="Owner" value={form.owner} onChange={(e) => setForm((f) => ({ ...f, owner: e.target.value }))}>
              {TEAM_MEMBERS.map((m) => (
                <option key={m.name} value={m.name}>{m.name}</option>
              ))}
            </Select>
          </div>
          <Input
            label="Next Action"
            placeholder="e.g., Share technical architecture brief"
            value={form.nextAction}
            onChange={(e) => setForm((f) => ({ ...f, nextAction: e.target.value }))}
          />
        </form>
      </Modal>
    </div>
  );
}
