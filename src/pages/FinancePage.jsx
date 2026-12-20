import { useState, useMemo } from 'react';
import {
  Receipt,
  AlertCircle,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Send,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CASHFLOW_DATA } from '../data/mockData';
import { formatCurrency, getStatusVariant } from '../utils/formatters';
import {
  Button,
  Card,
  CardHeader,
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
  Alert,
} from '../components/ui';

export function FinancePage() {
  const { invoices, clients, markInvoicePaid, addInvoice, addToast } = useApp();
  const [tab, setTab] = useState('All');
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    clientId: 'cli-meridian',
    project: '',
    amount: '15000',
    status: 'Pending',
    dueDate: 'Jan 19, 2027',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices.filter((inv) => {
      const matchTab = tab === 'All' || inv.status === tab;
      const matchQuery =
        !q ||
        inv.id.toLowerCase().includes(q) ||
        inv.clientName.toLowerCase().includes(q) ||
        inv.project.toLowerCase().includes(q);
      return matchTab && matchQuery;
    });
  }, [invoices, tab, query]);

  const paidTotal = invoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + i.amount, 0);
  const overdueList = invoices.filter((i) => i.status === 'Overdue');
  const overdueTotal = overdueList.reduce((s, i) => s + i.amount, 0);
  const pendingTotal = invoices.filter((i) => i.status === 'Pending').reduce((s, i) => s + i.amount, 0);
  const draftTotal = invoices.filter((i) => i.status === 'Draft').reduce((s, i) => s + i.amount, 0);

  const maxBar = Math.max(...CASHFLOW_DATA.map((d) => d.inflow + d.pending), 1);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.project.trim()) {
      addToast('Please enter an invoice line item or milestone', 'warning');
      return;
    }
    addInvoice(form);
    setForm({ clientId: 'cli-meridian', project: '', amount: '15000', status: 'Pending', dueDate: 'Jan 19, 2027' });
    setCreateOpen(false);
  };

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1 className="page-title">Finance</h1>
          <p className="page-subtitle">Monitor invoices, overdue collections, retainers, and 6-month cashflow.</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setCreateOpen(true)}>
          New Invoice
        </Button>
      </div>

      <div className="kpi-grid">
        <KpiCard label="Collected (Recent)" value={formatCurrency(paidTotal, true)} icon={CheckCircle2} meta="Settled via ACH & Wire" />
        <KpiCard label="Overdue Balance" value={formatCurrency(overdueTotal, true)} icon={AlertCircle} meta={<span className={overdueList.length > 0 ? 'text-danger fw-medium' : ''}>{overdueList.length} invoices past due</span>} />
        <KpiCard label="Pending Receivables" value={formatCurrency(pendingTotal, true)} icon={Clock} meta="Net 20 / Net 30 terms" />
        <KpiCard label="Draft Pipeline" value={formatCurrency(draftTotal, true)} icon={Receipt} meta="Awaiting SOW signature" />
      </div>

      {overdueList.length > 0 ? (
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <Alert
            variant="danger"
            title={`${overdueList.length} overdue invoices totaling ${formatCurrency(overdueTotal)}`}
            action={
              <Button
                variant="secondary"
                size="sm"
                icon={Send}
                onClick={() => addToast('Payment reminders sent for overdue invoices', 'success')}
              >
                Remind All
              </Button>
            }
          >
            Prioritize INV-2048 (Meridian Health) and INV-2051 (Brightpath FinTech) during today’s client calls.
          </Alert>
        </div>
      ) : null}

      <Card style={{ marginBottom: 'var(--space-4)' }}>
        <CardHeader
          title="Monthly Cashflow Overview"
          subtitle="Collected revenue vs pending receivables (USD thousands)"
          action={
            <div className="flex items-center gap-3 text-xs text-secondary">
              <span className="flex items-center gap-1">
                <span className="legend-swatch inflow" /> Collected
              </span>
              <span className="flex items-center gap-1">
                <span className="legend-swatch pending" /> Pending
              </span>
            </div>
          }
        />
        <CardBody>
          <div className="cashflow-chart">
            {CASHFLOW_DATA.map((d) => (
              <div key={d.month} className="cashflow-col">
                <div className="cashflow-bars">
                  <div
                    className="cashflow-bar inflow"
                    style={{ height: `${Math.max(10, (d.inflow / maxBar) * 115)}px` }}
                    title={`${d.month} Collected: $${d.inflow}K`}
                  />
                  <div
                    className="cashflow-bar pending"
                    style={{ height: `${Math.max(6, (d.pending / maxBar) * 115)}px` }}
                    title={`${d.month} Pending: $${d.pending}K`}
                  />
                </div>
                <span className="text-xs fw-medium text-tertiary">{d.month}</span>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      <div className="toolbar">
        <div className="toolbar-left">
          <Tabs
            variant="pill"
            active={tab}
            onChange={setTab}
            items={[
              { value: 'All', label: 'All', count: invoices.length },
              { value: 'Overdue', label: 'Overdue', count: invoices.filter((i) => i.status === 'Overdue').length },
              { value: 'Pending', label: 'Pending', count: invoices.filter((i) => i.status === 'Pending').length },
              { value: 'Paid', label: 'Paid', count: invoices.filter((i) => i.status === 'Paid').length },
              { value: 'Draft', label: 'Draft', count: invoices.filter((i) => i.status === 'Draft').length },
            ]}
          />
          <div className="toolbar-search">
            <Input icon={Search} placeholder="Search invoices..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>
      </div>

      <Card>
        <CardBody flush>
          {filtered.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No invoices found"
              description="No invoices match your active filter."
              actionLabel="Clear Filters"
              onAction={() => { setTab('All'); setQuery(''); }}
            />
          ) : (
            <DataTable
              columns={[
                { label: 'Invoice' },
                { label: 'Client & Description' },
                { label: 'Issued' },
                { label: 'Due Date' },
                { label: 'Status' },
                { label: 'Amount', align: 'right' },
                { label: 'Actions', align: 'right' },
              ]}
            >
              {filtered.map((inv) => (
                <TableRow key={inv.id}>
                  <td className="mono fw-semibold primary-cell">{inv.id}</td>
                  <td>
                    <div className="fw-semibold text-primary">{inv.clientName}</div>
                    <div className="text-xs text-tertiary">{inv.project}</div>
                  </td>
                  <td>{inv.issuedDate}</td>
                  <td>{inv.dueDate}</td>
                  <td>
                    <StatusTag variant={getStatusVariant(inv.status)} dot>
                      {inv.status}
                      {inv.daysOverdue > 0 ? ` · ${inv.daysOverdue}d` : ''}
                    </StatusTag>
                  </td>
                  <td className="align-right mono fw-semibold text-primary">{formatCurrency(inv.amount)}</td>
                  <td className="align-right">
                    {inv.status !== 'Paid' && inv.status !== 'Draft' ? (
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Send}
                          onClick={() => addToast(`Reminder sent to ${inv.clientName} for ${inv.id}`, 'info')}
                        >
                          Remind
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={Check}
                          onClick={() => markInvoicePaid(inv.id)}
                        >
                          Mark Paid
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted">{inv.status === 'Paid' ? 'Settled' : 'Draft'}</span>
                    )}
                  </td>
                </TableRow>
              ))}
            </DataTable>
          )}
        </CardBody>
      </Card>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Invoice"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleCreate}>Issue Invoice</Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="flex-col gap-4">
          <Select
            label="Client"
            value={form.clientId}
            onChange={(e) => setForm((f) => ({ ...f, clientId: e.target.value }))}
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
          <Input
            label="Line Item / Milestone"
            required
            placeholder="e.g., Phase 2 Deployment Milestone"
            value={form.project}
            onChange={(e) => setForm((f) => ({ ...f, project: e.target.value }))}
          />
          <div className="grid-3">
            <Input
              label="Amount (USD)"
              type="number"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            >
              <option value="Pending">Pending</option>
              <option value="Draft">Draft</option>
            </Select>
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
