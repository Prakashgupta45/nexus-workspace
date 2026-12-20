import { useState } from 'react';
import {
  Plus,
  Search,
  Mail,
  ArrowRight,
  Copy,
  Check,
  Inbox,
  Sparkles,
  Sun,
  Moon,
  RotateCcw,
  Trash2,
  Download,
  FolderKanban,
  Clock,
  Receipt,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  Button,
  Input,
  Select,
  Textarea,
  DataTable,
  TableRow,
  StatusTag,
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  KpiCard,
  Tabs,
  EmptyState,
  SkeletonRows,
  Alert,
  Avatar,
} from '../components/ui';

const BRAND_SWATCHES = [
  { name: 'Brand 50', token: '--brand-50', value: '#F3F4FF' },
  { name: 'Brand 100', token: '--brand-100', value: '#E7E9FF' },
  { name: 'Brand 200', token: '--brand-200', value: '#CFD4FF' },
  { name: 'Brand 500', token: '--brand-500', value: '#6366F1' },
  { name: 'Brand 600', token: '--brand-600', value: '#4F46E5' },
  { name: 'Brand 700', token: '--brand-700', value: '#4338CA' },
  { name: 'Brand 800', token: '--brand-800', value: '#3730A3' },
];

const SEMANTIC_SWATCHES = [
  { name: 'Success', token: '--success', value: '#15803D' },
  { name: 'Success Soft', token: '--success-soft', value: 'var(--success-soft)' },
  { name: 'Warning', token: '--warning', value: '#B45309' },
  { name: 'Warning Soft', token: '--warning-soft', value: 'var(--warning-soft)' },
  { name: 'Danger', token: '--danger', value: '#B91C1C' },
  { name: 'Danger Soft', token: '--danger-soft', value: 'var(--danger-soft)' },
  { name: 'Info', token: '--info', value: '#0369A1' },
  { name: 'Purple', token: '--purple', value: '#5B46D9' },
];

const NEUTRAL_SWATCHES = [
  { name: 'Canvas', token: '--bg-canvas', value: 'var(--bg-canvas)' },
  { name: 'Surface', token: '--bg-surface', value: 'var(--bg-surface)' },
  { name: 'Subtle', token: '--bg-subtle', value: 'var(--bg-subtle)' },
  { name: 'Border', token: '--border-default', value: 'var(--border-default)' },
  { name: 'Border Strong', token: '--border-strong', value: 'var(--border-strong)' },
  { name: 'Text Muted', token: '--text-muted', value: 'var(--text-muted)' },
  { name: 'Text Secondary', token: '--text-secondary', value: 'var(--text-secondary)' },
  { name: 'Text Primary', token: '--text-primary', value: 'var(--text-primary)' },
];

const TYPE_SCALE = [
  { label: 'Display / 3XL', spec: '28px · 600 · -0.025em', style: { fontSize: 'var(--text-3xl)', fontWeight: 600, letterSpacing: '-0.025em', lineHeight: 1.15 }, sample: 'NEXUS Operations Command' },
  { label: 'Heading 1 / 2XL', spec: '22px · 600 · -0.02em', style: { fontSize: 'var(--text-2xl)', fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.25 }, sample: 'Client Preparation Brief' },
  { label: 'Heading 2 / XL', spec: '19px · 600 · -0.015em', style: { fontSize: 'var(--text-xl)', fontWeight: 600, letterSpacing: '-0.015em', lineHeight: 1.3 }, sample: 'Q4 Delivery & Pipeline Health' },
  { label: 'Heading 3 / LG', spec: '17px · 600 · -0.015em', style: { fontSize: 'var(--text-lg)', fontWeight: 600, letterSpacing: '-0.015em' }, sample: 'Pending Client Approvals' },
  { label: 'Body Base', spec: '14px · 400 · 1.5', style: { fontSize: 'var(--text-base)', fontWeight: 400 }, sample: 'Clear, scannable operational copy optimized for dense SaaS interfaces.' },
  { label: 'Body Small', spec: '13px · 500 · 1.45', style: { fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-secondary)' }, sample: 'Secondary labels, table values, and navigation links.' },
  { label: 'Caption / XS', spec: '12px · 500 · 1.4', style: { fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--text-tertiary)' }, sample: 'Updated 18 minutes ago · PST (UTC−8)' },
  { label: 'Mono / Tabular', spec: '13px · JetBrains Mono', style: { fontSize: 'var(--text-sm)', fontFamily: 'var(--font-mono)', fontWeight: 500 }, sample: 'INV-2048 · $28,500.00 · 09:58' },
];

const SPACING_TOKENS = [
  { name: '--space-1', px: 4 },
  { name: '--space-2', px: 8 },
  { name: '--space-3', px: 12 },
  { name: '--space-4', px: 16 },
  { name: '--space-5', px: 20 },
  { name: '--space-6', px: 24 },
  { name: '--space-8', px: 32 },
  { name: '--space-10', px: 40 },
  { name: '--space-12', px: 48 },
];

export function DesignSystemPage() {
  const { theme, toggleTheme, addToast } = useApp();
  const [sectionTab, setSectionTab] = useState('all');
  const [copiedToken, setCopiedToken] = useState(null);
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoTabA, setDemoTabA] = useState('overview');
  const [demoTabB, setDemoTabB] = useState('active');
  const [emptyView, setEmptyView] = useState('empty');
  const [selectedRow, setSelectedRow] = useState('r-1');
  const [alerts, setAlerts] = useState({ info: true, success: true, warning: true, danger: true });

  const copyToken = async (token) => {
    try {
      await navigator.clipboard.writeText(`var(${token})`);
    } catch {
      /* ignore */
    }
    setCopiedToken(token);
    addToast(`Copied var(${token})`, 'success');
    window.setTimeout(() => setCopiedToken(null), 1400);
  };

  const triggerLoading = () => {
    setDemoLoading(true);
    window.setTimeout(() => {
      setDemoLoading(false);
      addToast('Action completed', 'success');
    }, 1200);
  };

  const showFoundations = sectionTab === 'all' || sectionTab === 'foundations';
  const showComponents = sectionTab === 'all' || sectionTab === 'components';

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1 className="page-title">Design System</h1>
          <p className="page-subtitle">
            Single source of truth for colors, typography, spacing, elevation, and the 8 reusable components powering NEXUS Workspace.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Tabs
            variant="pill"
            active={sectionTab}
            onChange={setSectionTab}
            items={[
              { value: 'all', label: 'All' },
              { value: 'foundations', label: 'Foundations' },
              { value: 'components', label: '8 Components' },
            ]}
          />
          <Button variant="secondary" icon={theme === 'light' ? Moon : Sun} onClick={toggleTheme}>
            Preview {theme === 'light' ? 'Dark' : 'Light'}
          </Button>
        </div>
      </div>

      {showFoundations ? (
        <>
          {/* Color Tokens */}
          <section className="ds-section">
            <div className="ds-section-header">
              <h2 className="ds-section-title">Color Palette</h2>
              <span className="text-xs text-tertiary">Click any swatch to copy its CSS variable</span>
            </div>

            <div className="flex-col gap-5">
              <div>
                <div className="text-xs fw-semibold text-secondary" style={{ marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Brand Colors (Indigo)
                </div>
                <div className="ds-swatch-grid">
                  {BRAND_SWATCHES.map((s) => (
                    <button key={s.token} type="button" className="ds-swatch" onClick={() => copyToken(s.token)}>
                      <div className="ds-swatch-color" style={{ background: `var(${s.token})` }} />
                      <div className="ds-swatch-info">
                        <div className="flex items-center justify-between">
                          <span className="ds-swatch-name">{s.name}</span>
                          {copiedToken === s.token ? <Check size={12} className="text-success" /> : <Copy size={11} className="text-muted" />}
                        </div>
                        <div className="ds-swatch-hex">{s.value}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs fw-semibold text-secondary" style={{ marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Semantic Colors
                </div>
                <div className="ds-swatch-grid">
                  {SEMANTIC_SWATCHES.map((s) => (
                    <button key={s.token} type="button" className="ds-swatch" onClick={() => copyToken(s.token)}>
                      <div className="ds-swatch-color" style={{ background: `var(${s.token})` }} />
                      <div className="ds-swatch-info">
                        <div className="flex items-center justify-between">
                          <span className="ds-swatch-name">{s.name}</span>
                          {copiedToken === s.token ? <Check size={12} className="text-success" /> : <Copy size={11} className="text-muted" />}
                        </div>
                        <div className="ds-swatch-hex">{s.token}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs fw-semibold text-secondary" style={{ marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Neutral Palette ({theme === 'dark' ? 'Dark Mode' : 'Light Mode'})
                </div>
                <div className="ds-swatch-grid">
                  {NEUTRAL_SWATCHES.map((s) => (
                    <button key={s.token} type="button" className="ds-swatch" onClick={() => copyToken(s.token)}>
                      <div className="ds-swatch-color" style={{ background: `var(${s.token})` }} />
                      <div className="ds-swatch-info">
                        <div className="flex items-center justify-between">
                          <span className="ds-swatch-name">{s.name}</span>
                          {copiedToken === s.token ? <Check size={12} className="text-success" /> : <Copy size={11} className="text-muted" />}
                        </div>
                        <div className="ds-swatch-hex">{s.token}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Typography Scale */}
          <section className="ds-section">
            <div className="ds-section-header">
              <h2 className="ds-section-title">Typography Scale</h2>
              <span className="text-xs text-tertiary">Inter (UI) + JetBrains Mono (IDs, currency &amp; timers)</span>
            </div>
            <Card>
              <CardBody flush>
                {TYPE_SCALE.map((t) => (
                  <div key={t.label} className="ds-type-row">
                    <span className="text-xs fw-semibold text-tertiary">{t.label}</span>
                    <span style={t.style}>{t.sample}</span>
                    <span className="text-xs mono text-muted">{t.spec}</span>
                  </div>
                ))}
              </CardBody>
            </Card>
          </section>

          {/* Spacing, Radius & Shadows */}
          <section className="ds-section">
            <div className="ds-section-header">
              <h2 className="ds-section-title">Spacing Scale, Border Radius &amp; Shadows</h2>
              <span className="text-xs text-tertiary">4px base rhythm across every screen</span>
            </div>
            <div className="grid-2">
              <Card>
                <CardHeader title="Spacing Scale" subtitle="Tokens --space-1 through --space-12" />
                <CardBody>
                  {SPACING_TOKENS.map((s) => (
                    <div key={s.name} className="ds-spacing-row">
                      <span className="mono text-xs text-secondary" style={{ width: 92 }}>{s.name}</span>
                      <div className="ds-spacing-bar" style={{ width: s.px * 3.5 }} />
                      <span className="mono text-xs text-muted">{s.px}px</span>
                    </div>
                  ))}
                </CardBody>
              </Card>

              <Card>
                <CardHeader title="Border Radius & Elevation" subtitle="Crisp hairlines with subtle layered depth" />
                <CardBody className="flex-col gap-5">
                  <div className="flex items-center gap-3 flex-wrap">
                    {[
                      { label: 'sm · 6px', r: 'var(--radius-sm)' },
                      { label: 'md · 8px', r: 'var(--radius-md)' },
                      { label: 'lg · 12px', r: 'var(--radius-lg)' },
                      { label: 'xl · 16px', r: 'var(--radius-xl)' },
                      { label: 'full', r: 'var(--radius-full)' },
                    ].map((it) => (
                      <div key={it.label} className="flex-col items-center gap-1">
                        <div
                          style={{
                            width: 62,
                            height: 44,
                            background: 'var(--accent-soft)',
                            border: '1.5px solid var(--accent-border)',
                            borderRadius: it.r,
                          }}
                        />
                        <span className="mono text-xs text-tertiary">{it.label}</span>
                      </div>
                    ))}
                  </div>

                  <div className="ds-shadow-grid">
                    {['xs', 'sm', 'md', 'lg'].map((sz) => (
                      <div
                        key={sz}
                        className="ds-shadow-box"
                        style={{ boxShadow: `var(--shadow-${sz})` }}
                      >
                        <span className="text-sm fw-medium text-primary">Shadow {sz.toUpperCase()}</span>
                        <span className="mono text-xs text-tertiary">--shadow-{sz}</span>
                      </div>
                    ))}
                  </div>
                </CardBody>
              </Card>
            </div>
          </section>
        </>
      ) : null}

      {showComponents ? (
        <section className="ds-section">
          <div className="ds-section-header">
            <h2 className="ds-section-title">8 Reusable UI Components</h2>
            <span className="text-xs text-tertiary">Live interactive instances from src/components/ui/</span>
          </div>

          <div className="flex-col gap-5">
            {/* 1. Button */}
            <Card>
              <CardHeader title="01 · Button" subtitle="Variants, sizes, icons, loading & disabled states" />
              <CardBody className="flex-col gap-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <Button variant="primary" icon={Plus}>Primary</Button>
                  <Button variant="secondary" icon={Download}>Secondary</Button>
                  <Button variant="outline" iconRight={ArrowRight}>Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="danger" icon={Trash2}>Danger</Button>
                  <Button variant="danger-soft">Danger Soft</Button>
                  <Button variant="primary" loading={demoLoading} onClick={triggerLoading}>
                    {demoLoading ? 'Saving...' : 'Click to Test Loading'}
                  </Button>
                  <Button variant="secondary" disabled>Disabled</Button>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Button variant="primary" size="sm">Small (30px)</Button>
                  <Button variant="primary" size="md">Medium (34px)</Button>
                  <Button variant="primary" size="lg">Large (40px)</Button>
                </div>
              </CardBody>
            </Card>

            {/* 2. Input */}
            <Card>
              <CardHeader title="02 · Input" subtitle="Text, search icon, error validation, disabled, select & textarea" />
              <CardBody>
                <div className="grid-3">
                  <Input
                    label="Client Name"
                    required
                    placeholder="e.g., Meridian Health Systems"
                    hint="Displayed across projects and invoices."
                  />
                  <Input
                    label="Workspace Search"
                    icon={Search}
                    placeholder="Search projects or clients..."
                  />
                  <Input
                    label="Billing Email"
                    icon={Mail}
                    defaultValue="invalid-email"
                    error="Enter a valid corporate email address."
                  />
                  <Select label="Role Permission" defaultValue="Admin">
                    <option value="Admin">Admin (5 / 5 apps)</option>
                    <option value="Editor">Editor (Projects & Clients)</option>
                  </Select>
                  <Input
                    label="Account ID"
                    defaultValue="NXS-MER-0042"
                    disabled
                    hint="Read-only system identifier."
                  />
                  <Textarea
                    label="Call Summary Note"
                    placeholder="Capture key commitments from the call..."
                    style={{ minHeight: 36 }}
                  />
                </div>
              </CardBody>
            </Card>

            {/* 3. Table Row */}
            <Card>
              <CardHeader
                title="03 · Table Row"
                subtitle="Interactive rows with selection state, avatars, status tags, and tabular currency"
              />
              <CardBody flush>
                <DataTable
                  columns={[
                    { label: 'ID' },
                    { label: 'Project' },
                    { label: 'Owner' },
                    { label: 'Status' },
                    { label: 'Budget', align: 'right' },
                  ]}
                >
                  {[
                    { id: 'r-1', code: 'PRJ-104', name: 'Patient Portal Phase 2', owner: 'Prakash Gupta', initials: 'PG', color: '#4F46E5', status: 'Blocked', variant: 'danger', budget: '$145,000' },
                    { id: 'r-2', code: 'PRJ-112', name: 'Fleet Control Tower Rollout', owner: 'Daniel Cho', initials: 'DC', color: '#0284C7', status: 'Active', variant: 'primary', budget: '$168,000' },
                    { id: 'r-3', code: 'PRJ-097', name: 'Provider Onboarding Revamp', owner: 'Marcus Reed', initials: 'MR', color: '#059669', status: 'Completed', variant: 'success', budget: '$54,000' },
                  ].map((row) => (
                    <TableRow
                      key={row.id}
                      clickable
                      selected={selectedRow === row.id}
                      onClick={() => setSelectedRow(row.id)}
                    >
                      <td className="mono fw-semibold primary-cell">{row.code}</td>
                      <td className="primary-cell">{row.name}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <Avatar initials={row.initials} color={row.color} size="sm" />
                          <span>{row.owner}</span>
                        </div>
                      </td>
                      <td><StatusTag variant={row.variant} dot>{row.status}</StatusTag></td>
                      <td className="align-right mono fw-semibold text-primary">{row.budget}</td>
                    </TableRow>
                  ))}
                </DataTable>
              </CardBody>
            </Card>

            {/* 4. Status Tag */}
            <Card>
              <CardHeader title="04 · Status Tag" subtitle="Soft & solid semantic badges with optional dot or icon" />
              <CardBody className="flex-col gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <StatusTag variant="neutral" dot>Draft</StatusTag>
                  <StatusTag variant="primary" dot>Active</StatusTag>
                  <StatusTag variant="success" dot>Completed</StatusTag>
                  <StatusTag variant="warning" dot>Needs Attention</StatusTag>
                  <StatusTag variant="danger" dot>Blocked</StatusTag>
                  <StatusTag variant="info" dot>Interviewing</StatusTag>
                  <StatusTag variant="purple" dot>Waiting on Client</StatusTag>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <StatusTag variant="primary" solid icon={Sparkles}>Last Message</StatusTag>
                  <StatusTag variant="success" solid>Closed Won</StatusTag>
                  <StatusTag variant="warning" solid>3 Open</StatusTag>
                  <StatusTag variant="danger" solid>Urgent</StatusTag>
                  <StatusTag variant="purple" solid>Client Action</StatusTag>
                </div>
              </CardBody>
            </Card>

            {/* 5. Card */}
            <Card>
              <CardHeader title="05 · Card" subtitle="Standard, accent-highlighted, KPI metric, and header/footer containers" />
              <CardBody>
                <div className="grid-3">
                  <KpiCard
                    label="Active Projects"
                    value="5"
                    icon={FolderKanban}
                    meta={<span className="text-success fw-medium">3 on track</span>}
                  />
                  <Card variant="accent" hoverable>
                    <CardHeader title="Highlighted Card" subtitle="Used for priority focus blocks" />
                    <CardBody compact>
                      <p className="text-sm text-secondary">
                        Draws immediate visual attention for call cues or executive summaries without shouting.
                      </p>
                    </CardBody>
                  </Card>
                  <Card hoverable>
                    <CardBody compact className="flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm fw-semibold text-primary">Invoice INV-2054</span>
                        <Receipt size={15} className="text-tertiary" />
                      </div>
                      <span className="text-xs text-tertiary">Meridian Health · Net 20</span>
                    </CardBody>
                    <CardFooter>
                      <span className="mono text-sm fw-semibold text-primary">$14,000</span>
                      <StatusTag variant="warning" dot>Pending</StatusTag>
                    </CardFooter>
                  </Card>
                </div>
              </CardBody>
            </Card>

            {/* 6. Tabs */}
            <Card>
              <CardHeader title="06 · Tabs" subtitle="Underline navigation tabs and compact pill/segmented tabs" />
              <CardBody className="flex-col gap-5">
                <div>
                  <Tabs
                    variant="underline"
                    active={demoTabA}
                    onChange={setDemoTabA}
                    items={[
                      { value: 'overview', label: 'Overview', icon: FolderKanban },
                      { value: 'approvals', label: 'Approvals', count: 4, icon: Clock },
                      { value: 'billing', label: 'Billing', count: 2, icon: Receipt },
                    ]}
                  />
                  <p className="text-sm text-secondary" style={{ marginTop: 12 }}>
                    Active underline tab: <strong className="text-primary">{demoTabA}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <Tabs
                    variant="pill"
                    active={demoTabB}
                    onChange={setDemoTabB}
                    items={[
                      { value: 'all', label: 'All', count: 12 },
                      { value: 'active', label: 'Active', count: 7 },
                      { value: 'archived', label: 'Archived', count: 5 },
                    ]}
                  />
                  <span className="text-xs text-tertiary">Selected pill filter: {demoTabB}</span>
                </div>
              </CardBody>
            </Card>

            {/* 7. Empty State (+ Loading Skeleton) */}
            <Card>
              <CardHeader
                title="07 · Empty State & Loading"
                subtitle="Toggle between graceful zero-data guidance and loading skeletons"
                action={
                  <Tabs
                    variant="pill"
                    active={emptyView}
                    onChange={setEmptyView}
                    items={[
                      { value: 'empty', label: 'Empty' },
                      { value: 'loading', label: 'Loading' },
                    ]}
                  />
                }
              />
              <CardBody flush>
                {emptyView === 'loading' ? (
                  <SkeletonRows count={3} />
                ) : (
                  <EmptyState
                    icon={Inbox}
                    title="No matching invoices"
                    description="No invoices match your current status filter. Try clearing filters or create a new invoice."
                    actionLabel="Create Invoice"
                    onAction={() => addToast('Demo CTA clicked — Create Invoice', 'info')}
                    secondaryActionLabel="Clear Filters"
                    onSecondaryAction={() => addToast('Filters cleared', 'success')}
                  />
                )}
              </CardBody>
            </Card>

            {/* 8. Alert */}
            <Card>
              <CardHeader
                title="08 · Alert"
                subtitle="Dismissible contextual banners for info, success, warning, and danger states"
                action={
                  !Object.values(alerts).every(Boolean) ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={RotateCcw}
                      onClick={() => setAlerts({ info: true, success: true, warning: true, danger: true })}
                    >
                      Restore alerts
                    </Button>
                  ) : null
                }
              />
              <CardBody className="flex-col gap-3">
                {alerts.info ? (
                  <Alert
                    variant="info"
                    title="Staging environment updated"
                    dismissible
                    onDismiss={() => setAlerts((a) => ({ ...a, info: false }))}
                  >
                    HIPAA mobile-web audit logging is active on staging and ready for Meridian compliance verification.
                  </Alert>
                ) : null}
                {alerts.success ? (
                  <Alert
                    variant="success"
                    title="Payment cleared"
                    dismissible
                    onDismiss={() => setAlerts((a) => ({ ...a, success: false }))}
                  >
                    Wire transfer for INV-2042 ($19,500) from Vanguard Retail Group settled ahead of due date.
                  </Alert>
                ) : null}
                {alerts.warning ? (
                  <Alert
                    variant="warning"
                    title="Approval waiting 7 days"
                    dismissible
                    onDismiss={() => setAlerts((a) => ({ ...a, warning: false }))}
                  >
                    Meridian procurement has not yet returned the signed Mobile Web Analytics SOW addendum.
                  </Alert>
                ) : null}
                {alerts.danger ? (
                  <Alert
                    variant="danger"
                    title="ACH payment retry failed"
                    dismissible
                    onDismiss={() => setAlerts((a) => ({ ...a, danger: false }))}
                    action={<Button variant="secondary" size="sm" onClick={() => addToast('Retry link queued', 'info')}>Notify client</Button>}
                  >
                    Brightpath FinTech INV-2051 ($22,000) failed auto-debit. Raise during escalation call today.
                  </Alert>
                ) : null}
              </CardBody>
            </Card>
          </div>
        </section>
      ) : null}
    </div>
  );
}
