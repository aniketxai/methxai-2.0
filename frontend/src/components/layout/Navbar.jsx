import { Menu, Bell, User, RefreshCw } from 'lucide-react';
import LEDIndicator from '../ui/LEDIndicator';

export default function Navbar({ onMenuToggle, activePage, alertCount = 3 }) {
  const pageTitle = {
    dashboard: 'Main Control Panel',
    scan: 'ESP32-CAM Scanner',
    inventory: 'Medication Inventory',
    alerts: 'Drug Interaction Alerts',
    vending: 'Vending Machine Control',
    schedule: 'Medication Schedule',
    vitals: 'Patient Vitals',
  }[activePage] || 'MethXAI';

  return (
    <header
      style={{
        background: 'var(--bg-main)',
        boxShadow: '0 8px 18px rgba(186,190,204,0.6), 0 -3px 8px rgba(255,255,255,0.92)',
        borderBottom: '1px solid #babecc',
        padding: '0 20px',
        height: 64,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        position: 'sticky',
        top: 0,
        zIndex: 10,
      }}
    >
      <button
        onClick={onMenuToggle}
        className="btn-neumorphic lg:hidden"
        style={{ padding: 8, borderRadius: 10, border: 'none', cursor: 'pointer' }}
      >
        <Menu size={18} color="#636e72" />
      </button>

      <div className="flex-1">
        <p
          className="font-mono font-semibold"
          style={{ fontSize: '0.7rem', color: '#5f6b78', letterSpacing: '0.15em', textTransform: 'uppercase' }}
        >
          MethXAI
        </p>
        <h2 className="font-semibold" style={{ fontSize: '0.95rem', color: '#2d3436', lineHeight: 1.2 }}>
          {pageTitle}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <div
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl"
          style={{
            background: 'var(--bg-recessed)',
            boxShadow: 'inset 3px 3px 6px #babecc, inset -3px -3px 6px #ffffff',
          }}
        >
          <LEDIndicator status="green" size={8} />
          <span className="font-mono font-medium" style={{ fontSize: '0.65rem', color: '#00b38f', letterSpacing: '0.1em' }}>
            SYSTEM OPERATIONAL
          </span>
        </div>

        <button
          className="btn-neumorphic relative"
          style={{ padding: 8, borderRadius: 10, border: 'none', cursor: 'pointer' }}
          title="Notifications"
        >
          <Bell size={18} color="#636e72" />
          {alertCount > 0 && (
            <span
              className="absolute font-mono font-bold"
              style={{
                top: 4, right: 4,
                width: 16, height: 16,
                background: '#ff4757',
                borderRadius: '50%',
                fontSize: '0.55rem',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 6px rgba(255,71,87,0.5)',
              }}
            >
              {alertCount}
            </span>
          )}
        </button>

        <button
          className="btn-neumorphic"
          style={{ padding: 8, borderRadius: 10, border: 'none', cursor: 'pointer' }}
          title="Refresh"
        >
          <RefreshCw size={18} color="#636e72" />
        </button>

        <div
          className="flex items-center gap-2 cursor-pointer"
          style={{
            background: 'var(--bg-main)',
            boxShadow: 'var(--shadow-card)',
            borderRadius: 12,
            padding: '6px 12px',
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #74b9ff, #0984e3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <User size={14} color="white" />
          </div>
          <div className="hidden sm:block">
            <p className="font-semibold" style={{ fontSize: '0.78rem', color: '#2d3436' }}>Dr. Admin</p>
            <p className="font-mono" style={{ fontSize: '0.6rem', color: '#5f6b78', fontWeight: 600 }}>Physician</p>
          </div>
        </div>
      </div>
    </header>
  );
}
