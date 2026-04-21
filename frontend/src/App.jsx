import { useState } from 'react';
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import ToastContainer from './components/ui/Toast';
import useToast from './hooks/useToast';
import Dashboard from './pages/Dashboard';
import Scan from './pages/Scan';
import Inventory from './pages/Inventory';
import Alerts from './pages/Alerts';
import Vending from './pages/Vending';
import Schedule from './pages/Schedule';
import Vitals from './pages/Vitals';

const pages = {
  dashboard: Dashboard,
  scan: Scan,
  inventory: Inventory,
  alerts: Alerts,
  vending: Vending,
  schedule: Schedule,
  vitals: Vitals,
};

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { toasts, toast, removeToast } = useToast();

  const PageComponent = pages[activePage] || Dashboard;

  const handleNavigate = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg-main)' }}>
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <Navbar
          activePage={activePage}
          onMenuToggle={() => setMobileMenuOpen(o => !o)}
          alertCount={3}
        />
        <main style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
          <PageComponent onNavigate={handleNavigate} toast={toast} />
        </main>
      </div>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
