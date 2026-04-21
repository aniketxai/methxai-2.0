import { useState, useEffect } from 'react';
import { Package, TriangleAlert as AlertTriangle, Clock, TrendingUp, Zap, Activity, Cpu, Wifi, ChevronRight, RefreshCw, ShieldCheck } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import LEDIndicator from '../components/ui/LEDIndicator';
import Badge from '../components/ui/Badge';
import { SkeletonCard } from '../components/ui/Skeleton';
import { dashboardStats, inventory, alerts } from '../data/mockData';
import { getMedicines } from '../services/api';

function StatCard({ icon: Icon, label, value, sub, color, iconBg }) {
  return (
    <div
      className="neumorphic card-hover relative p-5 flex flex-col gap-3"
      style={{ borderRadius: 18 }}
    >
      <div className="screw" style={{ top: 8, left: 8 }} />
      <div className="screw" style={{ top: 8, right: 8 }} />
      <div className="flex items-start justify-between">
        <div
          className="flex items-center justify-center rounded-2xl"
          style={{
            width: 48,
            height: 48,
            background: iconBg || 'linear-gradient(135deg, #74b9ff, #0984e3)',
            boxShadow: '3px 3px 8px rgba(0,0,0,0.1), -2px -2px 6px rgba(255,255,255,0.8)',
          }}
        >
          <Icon size={22} color="white" strokeWidth={2} />
        </div>
        <div className="vent-slots">
          <div className="vent-slot" />
          <div className="vent-slot" />
          <div className="vent-slot" />
        </div>
      </div>
      <div>
        <p
          className="font-mono"
          style={{ fontSize: '0.65rem', color: '#5f6b78', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700 }}
        >
          {label}
        </p>
        <p
          className="font-mono font-bold"
          style={{ fontSize: '2rem', color: color || '#2d3436', lineHeight: 1.1 }}
        >
          {value}
        </p>
        {sub && (
          <p style={{ fontSize: '0.75rem', color: '#636e72', marginTop: 2 }}>{sub}</p>
        )}
      </div>
    </div>
  );
}

function SystemStatusPanel() {
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(prev => (prev + 1) % 100);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const metrics = [
    { label: 'ESP32-CAM', value: 'CONNECTED', status: 'green' },
    { label: 'MQTT Broker', value: 'ACTIVE', status: 'green' },
    { label: 'Motor Controller', value: 'READY', status: 'green' },
    { label: 'OCR Engine', value: 'ONLINE', status: 'green' },
    { label: 'Drug DB', value: 'SYNCED', status: 'green' },
    { label: 'Alert System', value: 'ARMED', status: 'yellow' },
  ];

  return (
    <div
      className="neumorphic relative p-5"
      style={{ borderRadius: 18 }}
    >
      <div className="screw" style={{ top: 8, left: 8 }} />
      <div className="screw" style={{ top: 8, right: 8 }} />
      <div className="screw" style={{ bottom: 8, left: 8 }} />
      <div className="screw" style={{ bottom: 8, right: 8 }} />
      <div className="absolute top-4 right-12">
        <div className="vent-slots">
          <div className="vent-slot" />
          <div className="vent-slot" />
          <div className="vent-slot" />
        </div>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <Cpu size={18} color="#ff4757" />
        <h3 className="font-mono font-bold" style={{ fontSize: '0.75rem', letterSpacing: '0.12em', color: '#2d3436', textTransform: 'uppercase' }}>
          System Status Matrix
        </h3>
      </div>

      <div
        className="neumorphic-inset p-3 mb-4"
        style={{ borderRadius: 12 }}
      >
        <div
          className="flex items-center justify-between font-mono"
          style={{ fontSize: '0.68rem', color: '#636e72', marginBottom: 6 }}
        >
          <span>CPU LOAD</span>
          <span style={{ color: '#00b38f' }}>23%</span>
        </div>
        <div style={{ height: 6, background: 'rgba(186,190,204,0.5)', borderRadius: 3, overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: '23%',
              background: 'linear-gradient(90deg, #00d2a0, #00b38f)',
              borderRadius: 3,
              boxShadow: '0 0 8px rgba(0,210,160,0.5)',
            }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {metrics.map(({ label, value, status }) => (
          <div key={label} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <LEDIndicator status={status} size={8} />
              <span className="font-mono" style={{ fontSize: '0.68rem', color: '#636e72', letterSpacing: '0.05em' }}>
                {label}
              </span>
            </div>
            <span
              className="font-mono font-semibold"
              style={{ fontSize: '0.65rem', color: status === 'green' ? '#00b38f' : '#ffa502', letterSpacing: '0.08em' }}
            >
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function QuickActions({ onNavigate }) {
  const actions = [
    { label: 'Scan Medicine', icon: Zap, page: 'scan', color: '#ff4757' },
    { label: 'View Inventory', icon: Package, page: 'inventory', color: '#0984e3' },
    { label: 'Check Alerts', icon: AlertTriangle, page: 'alerts', color: '#ffa502' },
    { label: 'Vitals Input', icon: Activity, page: 'vitals', color: '#00d2a0' },
  ];

  return (
    <div className="neumorphic relative p-5" style={{ borderRadius: 18 }}>
      <div className="screw" style={{ top: 8, left: 8 }} />
      <div className="screw" style={{ top: 8, right: 8 }} />
      <h3
        className="font-mono font-bold mb-4"
        style={{ fontSize: '0.75rem', letterSpacing: '0.12em', color: '#2d3436', textTransform: 'uppercase' }}
      >
        Quick Actions
      </h3>
      <div className="grid grid-cols-2 gap-3">
        {actions.map(({ label, icon: Icon, page, color }) => (
          <button
            key={page}
            onClick={() => onNavigate(page)}
            className="btn-neumorphic flex flex-col items-center gap-2 p-4"
            style={{ borderRadius: 14 }}
          >
            <div
              className="flex items-center justify-center rounded-xl"
              style={{
                width: 40,
                height: 40,
                background: `${color}18`,
                border: `1px solid ${color}30`,
              }}
            >
              <Icon size={18} color={color} />
            </div>
            <span style={{ fontSize: '0.72rem', fontWeight: 500, color: '#636e72' }}>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function RecentAlerts() {
  return (
    <div className="neumorphic relative p-5" style={{ borderRadius: 18 }}>
      <div className="screw" style={{ top: 8, left: 8 }} />
      <div className="screw" style={{ top: 8, right: 8 }} />
      <div className="flex items-center justify-between mb-4">
        <h3
          className="font-mono font-bold"
          style={{ fontSize: '0.75rem', letterSpacing: '0.12em', color: '#2d3436', textTransform: 'uppercase' }}
        >
          Recent Alerts
        </h3>
        <LEDIndicator status="red" size={8} label="3 ACTIVE" />
      </div>
      <div className="flex flex-col gap-2">
        {alerts.slice(0, 3).map(alert => (
          <div
            key={alert.id}
            className="neumorphic-inset p-3 flex items-start gap-3"
            style={{ borderRadius: 12 }}
          >
            <AlertTriangle size={14} color="#ffa502" style={{ flexShrink: 0, marginTop: 1 }} />
            <div className="flex-1 min-w-0">
              <p style={{ fontSize: '0.78rem', fontWeight: 600, color: '#2d3436' }}>
                {alert.drugA} + {alert.drugB}
              </p>
              <p style={{ fontSize: '0.68rem', color: '#636e72', marginTop: 2 }}
                className="truncate">
                {alert.description}
              </p>
            </div>
            <Badge variant={alert.severity} />
          </div>
        ))}
      </div>
    </div>
  );
}

function ExpiryWarnings() {
  const expiring = inventory.filter(m => m.status !== 'safe').slice(0, 4);

  return (
    <div className="neumorphic relative p-5" style={{ borderRadius: 18 }}>
      <div className="screw" style={{ top: 8, left: 8 }} />
      <div className="screw" style={{ top: 8, right: 8 }} />
      <div className="flex items-center gap-2 mb-4">
        <Clock size={16} color="#ffa502" />
        <h3
          className="font-mono font-bold"
          style={{ fontSize: '0.75rem', letterSpacing: '0.12em', color: '#2d3436', textTransform: 'uppercase' }}
        >
          Expiry Warnings
        </h3>
      </div>
      <div className="flex flex-col gap-2">
        {expiring.map(med => (
          <div
            key={med.id}
            className="flex items-center justify-between p-3 rounded-xl"
            style={{
              background: 'var(--bg-recessed)',
              boxShadow: 'inset 3px 3px 6px #babecc, inset -3px -3px 6px #ffffff',
            }}
          >
            <div>
              <p className="font-semibold" style={{ fontSize: '0.8rem', color: '#2d3436' }}>
                {med.name}
              </p>
              <p className="font-mono" style={{ fontSize: '0.65rem', color: '#5f6b78', fontWeight: 600 }}>
                Exp: {med.expiry}
              </p>
            </div>
            <Badge variant={med.status} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard({ onNavigate }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      await getMedicines();
    } catch (error) {
      console.log('Using mock data');
    } finally {
      const t = setTimeout(() => setLoading(false), 1200);
      return () => clearTimeout(t);
    }
  };

  const stats = [
    {
      icon: Package,
      label: 'Total Medicines',
      value: dashboardStats.totalMedicines,
      sub: '4 slots active',
      iconBg: 'linear-gradient(135deg, #74b9ff, #0984e3)',
    },
    {
      icon: AlertTriangle,
      label: 'Active Alerts',
      value: dashboardStats.activeAlerts,
      sub: '2 high severity',
      color: '#ff4757',
      iconBg: 'linear-gradient(135deg, #ff6b7a, #ff4757)',
    },
    {
      icon: Clock,
      label: 'Expiry Warnings',
      value: dashboardStats.expiryWarnings,
      sub: 'Check inventory',
      color: '#ffa502',
      iconBg: 'linear-gradient(135deg, #ffca6f, #ffa502)',
    },
    {
      icon: TrendingUp,
      label: 'Dispensed Today',
      value: dashboardStats.dispensedToday,
      sub: 'Last: 14 min ago',
      color: '#00b38f',
      iconBg: 'linear-gradient(135deg, #55efc4, #00d2a0)',
    },
  ];

  return (
    <div className="p-5 lg:p-7 space-y-8 slide-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-bold" style={{ fontSize: '1.3rem', color: '#2d3436' }}>
            Control Panel
          </h2>
          <p className="font-mono" style={{ fontSize: '0.68rem', color: '#5f6b78', letterSpacing: '0.08em', fontWeight: 600 }}>
            LAST SYNC: 2 MIN AGO — 2024-01-15 09:41
          </p>
        </div>
        <div className="flex items-center gap-3">
          <LEDIndicator status="green" size={10} label="ALL SYSTEMS GO" />
          <Button variant="default" size="sm">
            <RefreshCw size={13} />
            Sync
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map(s => <StatCard key={s.label} {...s} />)}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <SystemStatusPanel />
        </div>
        <div className="lg:col-span-1">
          <QuickActions onNavigate={onNavigate} />
        </div>
        <div className="lg:col-span-1">
          <RecentAlerts />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ExpiryWarnings />
        <div className="neumorphic relative p-5" style={{ borderRadius: 18 }}>
          <div className="screw" style={{ top: 8, left: 8 }} />
          <div className="screw" style={{ top: 8, right: 8 }} />
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck size={16} color="#00d2a0" />
            <h3
              className="font-mono font-bold"
              style={{ fontSize: '0.75rem', letterSpacing: '0.12em', color: '#2d3436', textTransform: 'uppercase' }}
            >
              System Health
            </h3>
          </div>
          {[
            { label: 'Memory Usage', value: 42, color: '#00d2a0' },
            { label: 'Network Signal', value: 87, color: '#74b9ff' },
            { label: 'Camera FPS', value: 60, color: '#a29bfe' },
            { label: 'Motor Health', value: 95, color: '#00d2a0' },
          ].map(({ label, value, color }) => (
            <div key={label} className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono" style={{ fontSize: '0.68rem', color: '#636e72' }}>{label}</span>
                <span className="font-mono font-semibold" style={{ fontSize: '0.68rem', color }}>{value}%</span>
              </div>
              <div
                className="neumorphic-inset"
                style={{ height: 8, borderRadius: 4, overflow: 'hidden', boxShadow: 'inset 2px 2px 4px #babecc, inset -2px -2px 4px #ffffff' }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${value}%`,
                    background: `linear-gradient(90deg, ${color}99, ${color})`,
                    borderRadius: 4,
                    boxShadow: `0 0 6px ${color}60`,
                    transition: 'width 1s ease',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
