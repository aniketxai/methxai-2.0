import { TriangleAlert as AlertTriangle, Zap, Shield, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { useState, useEffect } from 'react';
import Badge from '../components/ui/Badge';
import LEDIndicator from '../components/ui/LEDIndicator';
import { alerts } from '../data/mockData';
import { checkInteraction, getInteractions } from '../services/api';

const severityConfig = {
  high: { color: '#ff4757', bg: 'rgba(255,71,87,0.06)', border: 'rgba(255,71,87,0.2)', icon: Zap, label: 'HIGH RISK' },
  moderate: { color: '#ffa502', bg: 'rgba(255,165,2,0.06)', border: 'rgba(255,165,2,0.2)', icon: AlertTriangle, label: 'MODERATE' },
  low: { color: '#00d2a0', bg: 'rgba(0,210,160,0.06)', border: 'rgba(0,210,160,0.2)', icon: Info, label: 'LOW RISK' },
};

function AlertCard({ alert }) {
  const [expanded, setExpanded] = useState(false);
  const config = severityConfig[alert.severity] || severityConfig.low;
  const Icon = config.icon;

  return (
    <div
      className="neumorphic card-hover relative"
      style={{
        borderRadius: 18,
        borderLeft: `4px solid ${config.color}`,
        overflow: 'hidden',
      }}
    >
      <div className="screw" style={{ top: 8, right: 8 }} />

      <div
        className="p-5 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
        style={{ background: expanded ? config.bg : 'transparent', transition: 'background 0.2s' }}
      >
        <div className="flex items-start gap-4">
          <div
            className="shrink-0 flex items-center justify-center rounded-xl"
            style={{
              width: 44,
              height: 44,
              background: `${config.color}15`,
              border: `1.5px solid ${config.border}`,
            }}
          >
            <Icon size={20} color={config.color} strokeWidth={2} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
              <h3 className="font-semibold" style={{ fontSize: '0.95rem', color: '#2d3436' }}>
                {alert.drugA}
                <span style={{ color: config.color, margin: '0 8px' }}>⚡</span>
                {alert.drugB}
              </h3>
              <div className="flex items-center gap-2">
                <Badge variant={alert.severity} />
                {expanded ? <ChevronUp size={14} color="#5f6b78" /> : <ChevronDown size={14} color="#5f6b78" />}
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <LEDIndicator
                status={alert.severity === 'high' ? 'red' : alert.severity === 'moderate' ? 'yellow' : 'green'}
                size={7}
                label={config.label}
              />
              <span className="font-mono" style={{ fontSize: '0.62rem', color: '#5f6b78', fontWeight: 600 }}>
                {alert.timestamp}
              </span>
            </div>
          </div>
        </div>

        {expanded && (
          <div
            className="mt-4 p-4 rounded-xl slide-in"
            style={{
              background: 'var(--bg-recessed)',
              boxShadow: 'inset 3px 3px 6px #babecc, inset -3px -3px 6px #ffffff',
            }}
          >
            <p className="font-mono" style={{ fontSize: '0.6rem', color: '#5f6b78', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6, fontWeight: 700 }}>
              Clinical Advisory
            </p>
            <p style={{ fontSize: '0.82rem', color: '#2d3436', lineHeight: 1.7 }}>
              {alert.description}
            </p>
            <div className="flex items-center gap-2 mt-3">
              <Shield size={13} color="#74b9ff" />
              <span style={{ fontSize: '0.72rem', color: '#74b9ff', fontWeight: 500 }}>
                Consult physician before administration
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AlertSummaryBar({ alertList }) {
  const counts = {
    high: alertList.filter(a => a.severity === 'high').length,
    moderate: alertList.filter(a => a.severity === 'moderate').length,
    low: alertList.filter(a => a.severity === 'low').length,
  };

  return (
    <div className="grid grid-cols-3 gap-6">
      {[
        { label: 'High Risk', count: counts.high, color: '#ff4757', bg: 'rgba(255,71,87,0.1)', status: 'red' },
        { label: 'Moderate', count: counts.moderate, color: '#ffa502', bg: 'rgba(255,165,2,0.1)', status: 'yellow' },
        { label: 'Low Risk', count: counts.low, color: '#00d2a0', bg: 'rgba(0,210,160,0.1)', status: 'green' },
      ].map(({ label, count, color, bg, status }) => (
        <div
          key={label}
          className="neumorphic card-hover text-center p-4"
          style={{ borderRadius: 16 }}
        >
          <div className="flex items-center justify-center mb-2">
            <LEDIndicator status={status} size={9} />
          </div>
          <p className="font-mono font-bold" style={{ fontSize: '1.8rem', color, lineHeight: 1 }}>{count}</p>
          <p className="font-mono" style={{ fontSize: '0.62rem', color: '#5f6b78', marginTop: 4, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 700 }}>
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function Alerts() {
  const [filter, setFilter] = useState('all');
  const [alertList, setAlertList] = useState(alerts);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const result = await getInteractions();
      const rows = Array.isArray(result?.data) ? result.data : [];

      if (!rows.length) {
        setAlertList(alerts);
        return;
      }

      const mapped = rows.map((row, index) => {
        const severity = row.risk === 'high' ? 'high' : row.risk === 'medium' ? 'moderate' : 'low';
        return {
          id: row._id || `api-${index}`,
          drugA: row.drug1 || 'Unknown A',
          drugB: row.drug2 || 'Unknown B',
          severity,
          description: row.message || 'No details provided',
          timestamp: row.createdAt ? new Date(row.createdAt).toLocaleString() : 'Recent',
        };
      });

      setAlertList(mapped);
    } catch (error) {
      setAlertList(alerts);
    }
  };

  const checkDrugInteraction = async (drug1, drug2) => {
    try {
      const result = await checkInteraction(drug1, drug2);
      return result.data;
    } catch (error) {
      console.log('Using mock interaction data');
      return null;
    }
  };

  const filtered = filter === 'all' ? alertList : alertList.filter(a => a.severity === filter);

  return (
    <div className="p-5 lg:p-7 space-y-8 slide-in">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-bold" style={{ fontSize: '1.3rem', color: '#2d3436' }}>Drug Interaction Alerts</h2>
          <p className="font-mono" style={{ fontSize: '0.68rem', color: '#5f6b78', letterSpacing: '0.08em', fontWeight: 600 }}>
            AI-POWERED INTERACTION DETECTION — {alertList.length} WARNINGS ACTIVE
          </p>
        </div>
        <LEDIndicator status="red" size={10} label="ALERT SYSTEM ARMED" />
      </div>

      <AlertSummaryBar alertList={alertList} />

      <div
        className="neumorphic-inset p-3 flex gap-2 flex-wrap"
        style={{ borderRadius: 14 }}
      >
        {['all', 'high', 'moderate', 'low'].map(key => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            style={{
              padding: '6px 14px',
              borderRadius: 10,
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '0.65rem',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              transition: 'all 0.15s',
              background: filter === key ? 'linear-gradient(135deg, #ff6b7a, #ff4757)' : 'var(--bg-main)',
              color: filter === key ? 'white' : '#636e72',
              boxShadow: filter === key
                ? '3px 3px 8px rgba(255,71,87,0.4), -2px -2px 5px rgba(255,255,255,0.8)'
                : 'var(--shadow-card)',
            }}
          >
            {key === 'all' ? `All (${alertList.length})` : key}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="neumorphic flex flex-col items-center justify-center py-16 gap-3" style={{ borderRadius: 18 }}>
          <Shield size={40} color="#babecc" strokeWidth={1.5} />
          <p className="font-mono" style={{ fontSize: '0.85rem', color: '#5f6b78', fontWeight: 600 }}>No alerts for selected filter</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {filtered.map(alert => <AlertCard key={alert.id} alert={alert} />)}
        </div>
      )}

      <div
        className="neumorphic relative p-5"
        style={{
          borderRadius: 18,
          background: '#1e2533',
          boxShadow: '8px 8px 16px #babecc, -8px -8px 16px #ffffff',
        }}
      >
        <div className="screw" style={{ top: 8, left: 8, background: 'linear-gradient(135deg, #3d4455, #2a3040)' }} />
        <div className="screw" style={{ top: 8, right: 8, background: 'linear-gradient(135deg, #3d4455, #2a3040)' }} />
        <div className="flex items-center gap-2 mb-4">
          <Zap size={16} color="#ff4757" />
          <span className="font-mono font-bold" style={{ fontSize: '0.72rem', color: '#e0e5ec', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            AI Drug Interaction Engine
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Drugs Monitored', value: '24', color: '#74b9ff' },
            { label: 'Pairs Analyzed', value: '276', color: '#00d2a0' },
            { label: 'DB Version', value: 'v8.3.1', color: '#a29bfe' },
            { label: 'Accuracy', value: '99.2%', color: '#ffa502' },
          ].map(({ label, value, color }) => (
            <div
              key={label}
              style={{
                background: 'rgba(255,255,255,0.05)',
                borderRadius: 12,
                padding: '12px',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <p className="font-mono" style={{ fontSize: '0.58rem', color: 'rgba(224,229,236,0.5)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                {label}
              </p>
              <p className="font-mono font-bold" style={{ fontSize: '1.1rem', color }}>{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
