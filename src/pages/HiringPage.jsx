import { useState, useMemo } from 'react';
import {
  Users,
  Briefcase,
  CalendarClock,
  Award,
  Search,
  ArrowRight,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getStatusVariant } from '../utils/formatters';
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
  Avatar,
  EmptyState,
  Modal,
} from '../components/ui';

export function HiringPage() {
  const { roles, setRoles, candidates, advanceCandidateStage, addToast } = useApp();
  const [tab, setTab] = useState('roles');
  const [dept, setDept] = useState('All');
  const [query, setQuery] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    department: 'Engineering',
    clientTag: 'Internal Growth',
    location: 'Remote',
    openings: '1',
    priority: 'High',
  });

  const openPositions = roles.reduce((s, r) => s + r.openings, 0);
  const offersCount = candidates.filter((c) => c.stage === 'Offer').length;

  const filteredRoles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return roles.filter((r) => {
      const matchDept = dept === 'All' || r.department === dept;
      const matchQ = !q || r.title.toLowerCase().includes(q) || r.clientTag.toLowerCase().includes(q);
      return matchDept && matchQ;
    });
  }, [roles, dept, query]);

  const filteredCandidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return candidates.filter((c) => {
      const matchDept = dept === 'All' || c.department === dept;
      const matchQ = !q || c.name.toLowerCase().includes(q) || c.roleTitle.toLowerCase().includes(q);
      return matchDept && matchQ;
    });
  }, [candidates, dept, query]);

  const handleAddRole = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      addToast('Please enter a role title', 'warning');
      return;
    }
    setRoles((prev) => [
      {
        id: `ROLE-0${prev.length + 1}`,
        title: form.title.trim(),
        department: form.department,
        clientId: null,
        clientTag: form.clientTag,
        location: form.location,
        openings: Number(form.openings) || 1,
        candidatesCount: 0,
        priority: form.priority,
        status: 'Sourcing',
        hiringManager: 'Prakash Gupta',
      },
      ...prev,
    ]);
    addToast(`Opened requisition: ${form.title.trim()}`, 'success');
    setForm({ title: '', department: 'Engineering', clientTag: 'Internal Growth', location: 'Remote', openings: '1', priority: 'High' });
    setAddOpen(false);
  };

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1 className="page-title">Hiring</h1>
          <p className="page-subtitle">Open requisitions, client pod staffing, candidate stages, and pending offers.</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setAddOpen(true)}>
          Open Role
        </Button>
      </div>

      <div className="kpi-grid">
        <KpiCard label="Open Positions" value={openPositions} icon={Briefcase} meta={`Across ${roles.length} active roles`} />
        <KpiCard label="Active Finalists" value={candidates.length} icon={Users} meta="High-signal pipeline" />
        <KpiCard label="Interviews This Week" value="6" icon={CalendarClock} meta="2 panels scheduled today" />
        <KpiCard label="Offers Pending" value={offersCount} icon={Award} meta={<span className="text-success fw-medium">Aarav Sharma · Dec 22</span>} />
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <Tabs
            variant="pill"
            active={tab}
            onChange={setTab}
            items={[
              { value: 'roles', label: 'Open Roles', count: roles.length },
              { value: 'candidates', label: 'Candidates', count: candidates.length },
            ]}
          />
          <Select
            aria-label="Filter by department"
            className="select-compact"
            value={dept}
            onChange={(e) => setDept(e.target.value)}
          >
            <option value="All">All Depts</option>
            <option value="Engineering">Engineering</option>
            <option value="Design">Design</option>
            <option value="Security">Security</option>
            <option value="Sales">Sales</option>
          </Select>
          <div className="toolbar-search">
            <Input icon={Search} placeholder="Search roles or people..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>
      </div>

      <Card>
        <CardBody flush>
          {tab === 'roles' ? (
            filteredRoles.length === 0 ? (
              <EmptyState icon={Briefcase} title="No roles found" description="Try changing department or search filters." />
            ) : (
              <DataTable
                columns={[
                  { label: 'ID' },
                  { label: 'Role & Staffing Pod' },
                  { label: 'Department' },
                  { label: 'Location' },
                  { label: 'Priority' },
                  { label: 'Pipeline', align: 'center' },
                  { label: 'Status' },
                ]}
              >
                {filteredRoles.map((r) => (
                  <TableRow key={r.id}>
                    <td className="mono fw-semibold primary-cell">{r.id}</td>
                    <td>
                      <div className="fw-semibold text-primary">{r.title}</div>
                      <div className="text-xs text-tertiary">{r.clientTag} · HM: {r.hiringManager}</div>
                    </td>
                    <td>{r.department}</td>
                    <td>{r.location}</td>
                    <td><StatusTag variant={getStatusVariant(r.priority)}>{r.priority}</StatusTag></td>
                    <td className="align-center mono text-primary">{r.candidatesCount} ({r.openings} open)</td>
                    <td><StatusTag variant={getStatusVariant(r.status)} dot>{r.status}</StatusTag></td>
                  </TableRow>
                ))}
              </DataTable>
            )
          ) : filteredCandidates.length === 0 ? (
            <EmptyState icon={Users} title="No candidates found" description="Adjust filters to see matching candidates." />
          ) : (
            <DataTable
              columns={[
                { label: 'Candidate' },
                { label: 'Role & Pod' },
                { label: 'Score', align: 'center' },
                { label: 'Stage' },
                { label: 'Next Step' },
                { label: 'Action', align: 'right' },
              ]}
            >
              {filteredCandidates.map((c) => (
                <TableRow key={c.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <Avatar initials={c.initials} color={c.color} size="md" />
                      <div>
                        <div className="fw-semibold text-primary">{c.name}</div>
                        <div className="text-xs text-tertiary">{c.department}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="text-primary fw-medium">{c.roleTitle}</div>
                    <div className="text-xs text-tertiary">{c.clientTag}</div>
                  </td>
                  <td className="align-center mono fw-semibold text-primary">{c.score}</td>
                  <td><StatusTag variant={getStatusVariant(c.stage)} dot>{c.stage}</StatusTag></td>
                  <td className="text-xs text-secondary">{c.nextStep}</td>
                  <td className="align-right">
                    {c.stage !== 'Hired' ? (
                      <Button variant="secondary" size="sm" iconRight={ArrowRight} onClick={() => advanceCandidateStage(c.id)}>
                        Advance
                      </Button>
                    ) : (
                      <StatusTag variant="success">Hired</StatusTag>
                    )}
                  </td>
                </TableRow>
              ))}
            </DataTable>
          )}
        </CardBody>
      </Card>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Open New Requisition"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAddRole}>Publish Role</Button>
          </>
        }
      >
        <form onSubmit={handleAddRole} className="flex-col gap-4">
          <Input
            label="Role Title"
            required
            placeholder="e.g., Staff QA Automation Engineer"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
          <div className="grid-2">
            <Select label="Department" value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}>
              <option value="Engineering">Engineering</option>
              <option value="Design">Design</option>
              <option value="Security">Security</option>
              <option value="Sales">Sales</option>
            </Select>
            <Select label="Priority" value={form.priority} onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}>
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
            </Select>
          </div>
          <div className="grid-2">
            <Input label="Client Pod / Team" value={form.clientTag} onChange={(e) => setForm((f) => ({ ...f, clientTag: e.target.value }))} />
            <Input label="Location" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
