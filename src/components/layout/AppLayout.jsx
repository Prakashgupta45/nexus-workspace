import { Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { SearchModal } from './SearchModal';
import { ToastContainer } from './ToastContainer';

export function AppLayout() {
  const { sidebarCollapsed } = useApp();
  const { pathname } = useLocation();
  const isTightTop = pathname === '/call-prep';

  return (
    <div className={`app-shell ${sidebarCollapsed ? 'sidebar-is-collapsed' : ''}`}>
      <Sidebar />
      <div className="app-main">
        <Topbar />
        <main className={`page-content ${isTightTop ? 'tight-top' : ''}`}>
          <Outlet />
        </main>
      </div>
      <SearchModal />
      <ToastContainer />
    </div>
  );
}
