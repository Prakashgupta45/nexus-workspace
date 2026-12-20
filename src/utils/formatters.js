/* Formatting helpers for NEXUS Workspace */

export function formatCurrency(amount, compact = false) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '$0';
  if (compact && Math.abs(amount) >= 1000) {
    const val = amount / 1000;
    return `$${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)}K`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCountdown(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatCurrentDate() {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function getStatusVariant(status) {
  const map = {
    Active: 'primary',
    'On Track': 'success',
    Healthy: 'success',
    Completed: 'success',
    Paid: 'success',
    Done: 'success',
    Offer: 'success',
    'Offer Stage': 'success',
    'Closed Won': 'success',
    'Positive Signal': 'success',

    Pending: 'warning',
    'Needs Attention': 'warning',
    'Needs Review': 'warning',
    'At Risk': 'warning',
    Review: 'purple',
    'In Progress': 'info',
    Interviewing: 'info',
    Interview: 'info',
    'Final Round': 'purple',
    Screening: 'neutral',
    Sourcing: 'neutral',
    Draft: 'neutral',
    Discovery: 'info',
    Proposal: 'purple',
    Negotiation: 'warning',

    Blocked: 'danger',
    Overdue: 'danger',
    Critical: 'danger',
    Urgent: 'danger',
    'High Priority': 'danger',
    'Escalation Risk': 'danger',
    High: 'warning',
    Medium: 'info',
    Low: 'neutral',
  };
  return map[status] || 'neutral';
}
