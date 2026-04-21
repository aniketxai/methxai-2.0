import { LayoutDashboard, Camera, Package, TriangleAlert as AlertTriangle, Cpu, Calendar, Activity, ChevronRight } from 'lucide-react';
import LEDIndicator from '../ui/LEDIndicator';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'scan', label: 'Scan', icon: Camera },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
  { id: 'vending', label: 'Vending', icon: Cpu },
  { id: 'schedule', label: 'Schedule', icon: Calendar },
  { id: 'vitals', label: 'Vitals', icon: Activity },
];

export default function Sidebar({ activePage, onNavigate, mobileOpen, onMobileClose }) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-20 lg:hidden"
          style={{ background: 'rgba(45,52,54,0.3)', backdropFilter: 'blur(2px)' }}
          onClick={onMobileClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full z-30 flex flex-col
          transition-transform duration-300 ease-in-out
          lg:relative lg:translate-x-0
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
        style={{
          width: 240,
          background: 'var(--bg-main)',
          boxShadow: '8px 0 22px rgba(186,190,204,0.62), -3px 0 10px rgba(255,255,255,0.92)',
          borderRight: '1px solid #babecc',
        }}
      >
        <div
          className="flex items-center gap-3 px-5 py-5"
          style={{ borderBottom: '1px solid #babecc' }}
        >
          <div
            className="flex items-center justify-center rounded-xl"
            style={{
              width: 42,
              height: 42,
              background: 'linear-gradient(135deg, #ff6b7a, #ff4757)',
              boxShadow: '3px 3px 8px rgba(255,71,87,0.4), -2px -2px 6px rgba(255,255,255,0.8)',
            }}
          >
            <Cpu size={20} color="white" strokeWidth={2} />
          </div>
          <div>
            <h1
              className="font-mono font-bold"
              style={{ fontSize: '1rem', color: '#2d3436', letterSpacing: '0.08em' }}
            >
              MethXAI
            </h1>
            <LEDIndicator status="green" size={7} label="SYSTEM OK" />
          </div>
        </div>

        <div className="px-3 py-2 flex-1 overflow-y-auto">
          <p
            className="font-mono px-3 py-2"
            style={{ fontSize: '0.6rem', color: '#5f6b78', letterSpacing: '0.15em', textTransform: 'uppercase', fontWeight: 700 }}
          >
            Navigation
          </p>
          <nav className="flex flex-col gap-1">
            {navItems.map(({ id, label, icon: Icon }) => {
              const isActive = activePage === id;
              return (
                <button
                  key={id}
                  onClick={() => { onNavigate(id); onMobileClose && onMobileClose(); }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    borderRadius: 12,
                    border: 'none',
                    cursor: 'pointer',
                    width: '100%',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                    fontFamily: 'inherit',
                    background: isActive ? 'var(--bg-recessed)' : 'transparent',
                    boxShadow: isActive
                      ? 'inset 4px 4px 8px #babecc, inset -4px -4px 8px #ffffff'
                      : 'none',
                    color: isActive ? '#ff4757' : '#4f5b67',
                  }}
                  onMouseEnter={e => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'rgba(209,217,230,0.5)';
                      e.currentTarget.style.color = '#2d3436';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#636e72';
                    }
                  }}
                >
                  <Icon size={17} strokeWidth={isActive ? 2.5 : 2} />
                  <span
                    className="font-medium flex-1"
                    style={{ fontSize: '0.82rem', color: 'inherit' }}
                  >
                    {label}
                  </span>
                  {isActive && <ChevronRight size={14} />}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="px-5 py-4" style={{ borderTop: '1px solid #babecc' }}>
          <div
            className="neumorphic-inset p-3 flex flex-col gap-1"
            style={{ borderRadius: 12 }}
          >
            <p className="font-mono" style={{ fontSize: '0.6rem', color: '#5f6b78', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700 }}>
              System Build
            </p>
            <p className="font-mono font-semibold" style={{ fontSize: '0.72rem', color: '#2d3436' }}>
              v2.4.1 — ESP32-CAM
            </p>
            <LEDIndicator status="green" size={7} label="UPTIME: 14h 23m" />
          </div>
        </div>
      </aside>
    </>
  );
}
