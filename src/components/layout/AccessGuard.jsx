import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Card, EmptyState } from '../ui';

export function AccessGuard({ appKey, label, children }) {
  const { canAccess, setRole } = useApp();
  const navigate = useNavigate();

  if (!canAccess(appKey)) {
    return (
      <div className="page-enter" style={{ maxWidth: 620, margin: '48px auto' }}>
        <Card>
          <EmptyState
            icon={ShieldAlert}
            title={`${label} is restricted to Admin`}
            description={`Your current Editor role only has access to Projects and Clients. Switch to Admin to inspect ${label.toLowerCase()} data, or return to your Home dashboard.`}
            actionLabel="Switch to Admin"
            onAction={() => setRole('Admin')}
            secondaryActionLabel="Back to Home"
            onSecondaryAction={() => navigate('/')}
          />
        </Card>
      </div>
    );
  }

  return children;
}
