import { useState, useEffect } from 'react';
import { Search, ListFilter as Filter, Package, ChevronUp, ChevronDown, Trash2 } from 'lucide-react';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import LEDIndicator from '../components/ui/LEDIndicator';
import { inventory } from '../data/mockData';
import { getMedicines, deleteMedicine } from '../services/api';

const statusLED = { safe: 'green', warning: 'yellow', dangerous: 'red' };

const normalizeStatus = (status) => {
  if (status === 'danger') return 'dangerous';
  if (status === 'dangerous') return 'dangerous';
  if (status === 'warning') return 'warning';
  return 'safe';
};

function InventoryCard({ med }) {
  const status = normalizeStatus(med.status);
  return (
    <div
      className="neumorphic card-hover relative p-5"
      style={{ borderRadius: 16 }}
    >
      <div className="screw" style={{ top: 8, left: 8 }} />
      <div className="screw" style={{ top: 8, right: 8 }} />
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-semibold" style={{ fontSize: '0.9rem', color: '#2d3436' }}>{med.name}</p>
          <p className="font-mono" style={{ fontSize: '0.7rem', color: '#5f6b78', letterSpacing: '0.05em', fontWeight: 600 }}>
            Slot {med.slot} — {med.dosage}
          </p>
        </div>
        <LEDIndicator status={statusLED[status]} size={9} />
      </div>
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="neumorphic-inset p-2" style={{ borderRadius: 10 }}>
          <p className="font-mono" style={{ fontSize: '0.58rem', color: '#5f6b78', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>Expiry</p>
          <p className="font-mono font-semibold" style={{ fontSize: '0.75rem', color: '#2d3436' }}>{med.expiry}</p>
        </div>
        <div className="neumorphic-inset p-2" style={{ borderRadius: 10 }}>
          <p className="font-mono" style={{ fontSize: '0.58rem', color: '#5f6b78', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>Qty</p>
          <p className="font-mono font-semibold" style={{ fontSize: '0.75rem', color: '#2d3436' }}>{med.qty} units</p>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <Badge variant={status} />
        <div style={{ height: 6, flex: 1, maxWidth: 80, margin: '0 10px', background: 'rgba(186,190,204,0.4)', borderRadius: 3, overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${Math.min(100, (med.qty / 50) * 100)}%`,
              background: med.status === 'safe' ? '#00d2a0' : med.status === 'warning' ? '#ffa502' : '#ff4757',
              borderRadius: 3,
            }}
          />
        </div>
      </div>
    </div>
  );
}

function InventoryTable({ items, onDelete }) {
  const [sortField, setSortField] = useState('name');
  const [sortDir, setSortDir] = useState('asc');

  const handleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  const sorted = [...items].sort((a, b) => {
    let va = a[sortField], vb = b[sortField];
    if (typeof va === 'string') va = va.toLowerCase();
    if (typeof vb === 'string') vb = vb.toLowerCase();
    return sortDir === 'asc' ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
  });

  const SortIcon = ({ field }) => (
    <span style={{ marginLeft: 4 }}>
      {sortField === field
        ? sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />
        : <ChevronUp size={12} style={{ opacity: 0.3 }} />}
    </span>
  );

  const headerStyle = {
    fontSize: '0.62rem',
    color: '#5f6b78',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    fontFamily: 'JetBrains Mono, monospace',
    fontWeight: 600,
    padding: '10px 14px',
    cursor: 'pointer',
    userSelect: 'none',
    whiteSpace: 'nowrap',
  };

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
        <thead>
          <tr style={{ background: 'rgba(209,217,230,0.4)' }}>
            {[['name', 'Medicine'], ['dosage', 'Dosage'], ['slot', 'Slot'], ['expiry', 'Expiry'], ['qty', 'Qty'], ['status', 'Status'], ['action', 'Action']].map(([field, label]) => (
              <th key={field} style={headerStyle} onClick={() => handleSort(field)}>
                <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                  {label}<SortIcon field={field} />
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((med, i) => (
            <tr
              key={med.id}
              style={{
                background: i % 2 === 0 ? 'transparent' : 'rgba(209,217,230,0.2)',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(209,217,230,0.5)'}
              onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(209,217,230,0.2)'}
            >
              <td style={{ padding: '12px 14px', fontSize: '0.82rem', fontWeight: 600, color: '#2d3436', borderBottom: '1px solid rgba(186,190,204,0.25)' }}>
                <div className="flex items-center gap-2">
                  <LEDIndicator status={statusLED[med.status]} size={7} />
                  {med.name}
                </div>
              </td>
              <td style={{ padding: '12px 14px', borderBottom: '1px solid rgba(186,190,204,0.25)' }}>
                <span className="font-mono" style={{ fontSize: '0.78rem', color: '#636e72' }}>{med.dosage}</span>
              </td>
              <td style={{ padding: '12px 14px', borderBottom: '1px solid rgba(186,190,204,0.25)' }}>
                <span
                  className="font-mono font-bold"
                  style={{
                    fontSize: '0.75rem',
                    background: 'rgba(116,185,255,0.12)',
                    color: '#0984e3',
                    padding: '3px 8px',
                    borderRadius: 6,
                    border: '1px solid rgba(116,185,255,0.25)',
                  }}
                >
                  Slot {med.slot}
                </span>
              </td>
              <td style={{ padding: '12px 14px', borderBottom: '1px solid rgba(186,190,204,0.25)' }}>
                <span className="font-mono" style={{ fontSize: '0.78rem', color: '#636e72' }}>{med.expiry}</span>
              </td>
              <td style={{ padding: '12px 14px', borderBottom: '1px solid rgba(186,190,204,0.25)' }}>
                <span className="font-mono font-semibold" style={{ fontSize: '0.8rem', color: '#2d3436' }}>{med.qty}</span>
              </td>
              <td style={{ padding: '12px 14px', borderBottom: '1px solid rgba(186,190,204,0.25)' }}>
                <Badge variant={med.status} />
              </td>
              <td style={{ padding: '12px 14px', borderBottom: '1px solid rgba(186,190,204,0.25)', textAlign: 'right' }}>
                <button
                  onClick={() => onDelete(med.id)}
                  style={{
                    background: 'rgba(255,71,87,0.1)',
                    border: '1px solid rgba(255,71,87,0.2)',
                    padding: '4px 8px',
                    borderRadius: 6,
                    cursor: 'pointer',
                    color: '#ff4757',
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Inventory({ toast }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState('table');
  const [medicines, setMedicines] = useState(inventory);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      setLoading(true);
      const data = await getMedicines();
      setMedicines(data.data || inventory);
    } catch (error) {
      console.log('Using mock data');
      setMedicines(inventory);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteMedicine(id);
      setMedicines(medicines.filter(m => m.id !== id));
      toast?.success('Medicine deleted successfully', 'Deleted');
    } catch (error) {
      toast?.error(error.message || 'Failed to delete medicine', 'Error');
    }
  };

  const normalizedMedicines = medicines.map(m => ({ ...m, status: normalizeStatus(m.status) }));

  const filtered = normalizedMedicines.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase())
      || m.dosage.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || m.status === filter;
    return matchSearch && matchFilter;
  });

  const counts = {
    all: normalizedMedicines.length,
    safe: normalizedMedicines.filter(m => m.status === 'safe').length,
    warning: normalizedMedicines.filter(m => m.status === 'warning').length,
    dangerous: normalizedMedicines.filter(m => m.status === 'dangerous').length,
  };

  const filterBtns = [
    { key: 'all', label: `All (${counts.all})` },
    { key: 'safe', label: `Safe (${counts.safe})` },
    { key: 'warning', label: `Warning (${counts.warning})` },
    { key: 'dangerous', label: `Danger (${counts.dangerous})` },
  ];

  return (
    <div className="p-5 lg:p-7 space-y-8 slide-in">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-bold" style={{ fontSize: '1.3rem', color: '#2d3436' }}>Medication Inventory</h2>
          <p className="font-mono" style={{ fontSize: '0.68rem', color: '#5f6b78', letterSpacing: '0.08em', fontWeight: 600 }}>
            {medicines.length} MEDICINES TRACKED — REAL-TIME SYNC
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={view === 'table' ? 'accent' : 'default'}
            size="sm"
            onClick={() => setView('table')}
          >
            Table
          </Button>
          <Button
            variant={view === 'cards' ? 'accent' : 'default'}
            size="sm"
            onClick={() => setView('cards')}
          >
            Cards
          </Button>
        </div>
      </div>

      <div
        className="neumorphic-inset p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-end"
        style={{ borderRadius: 14 }}
      >
        <Input
          label="Search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search medicines..."
          icon={<Search size={14} />}
          className="flex-1 min-w-0"
        />
        <div className="flex gap-2 flex-wrap">
          {filterBtns.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              style={{
                padding: '6px 12px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.65rem',
                fontWeight: 600,
                letterSpacing: '0.05em',
                transition: 'all 0.15s',
                background: filter === key ? 'linear-gradient(135deg, #ff6b7a, #ff4757)' : 'var(--bg-main)',
                color: filter === key ? 'white' : '#636e72',
                boxShadow: filter === key
                  ? '3px 3px 8px rgba(255,71,87,0.4), -2px -2px 5px rgba(255,255,255,0.8)'
                  : 'var(--shadow-card)',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="neumorphic relative" style={{ borderRadius: 18 }}>
        <div className="screw" style={{ top: 8, left: 8 }} />
        <div className="screw" style={{ top: 8, right: 8 }} />
        <div className="screw" style={{ bottom: 8, left: 8 }} />
        <div className="screw" style={{ bottom: 8, right: 8 }} />

        <div className="flex items-center justify-between p-5 pb-3">
          <div className="flex items-center gap-2">
            <Package size={16} color="#0984e3" />
            <span className="font-mono font-bold" style={{ fontSize: '0.72rem', letterSpacing: '0.1em', color: '#2d3436', textTransform: 'uppercase' }}>
              Stock Registry
            </span>
          </div>
          <span className="font-mono" style={{ fontSize: '0.65rem', color: '#5f6b78', fontWeight: 600 }}>
            {filtered.length} / {medicines.length} shown
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <Package size={36} color="#babecc" strokeWidth={1.5} />
            <p className="font-mono" style={{ fontSize: '0.8rem', color: '#5f6b78', fontWeight: 600 }}>No medicines match your search</p>
          </div>
        ) : view === 'table' ? (
          <InventoryTable items={filtered} onDelete={handleDelete} />
        ) : (
          <div className="p-5 pt-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(med => <InventoryCard key={med.id} med={med} />)}
          </div>
        )}
      </div>
    </div>
  );
}
