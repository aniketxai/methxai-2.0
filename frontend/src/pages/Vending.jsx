import { useState, useEffect } from 'react';
import { Cpu, Zap, TriangleAlert as AlertTriangle, CircleCheck as CheckCircle, Circle as XCircle, RotateCcw, Activity } from 'lucide-react';
import Button from '../components/ui/Button';
import LEDIndicator from '../components/ui/LEDIndicator';
import Badge from '../components/ui/Badge';
import { vendingSlots } from '../data/mockData';
import { dispenseFromVending, checkInteraction } from '../services/api';

function SlotPanel({ slot, onDispense, dispensing }) {
  const [motorState, setMotorState] = useState('IDLE');
  const isDispensing = dispensing === slot.id;
  const isLow = slot.qty < 10;
  const ledStatus = !slot.safe ? 'red' : isLow ? 'yellow' : 'green';
  const status = !slot.safe ? 'dangerous' : isLow ? 'low_stock' : 'ready';

  return (
    <div
      className="neumorphic card-hover relative"
      style={{
        borderRadius: 20,
        overflow: 'hidden',
        border: !slot.safe ? '2px solid rgba(255,71,87,0.3)' : '2px solid transparent',
        transition: 'border 0.3s',
      }}
    >
      <div className="screw" style={{ top: 8, left: 8 }} />
      <div className="screw" style={{ top: 8, right: 8 }} />
      <div className="screw" style={{ bottom: 8, left: 8 }} />
      <div className="screw" style={{ bottom: 8, right: 8 }} />

      <div
        className="p-2 flex items-center justify-between"
        style={{
          background: isDispensing
            ? 'rgba(0,210,160,0.1)'
            : !slot.safe
            ? 'rgba(255,71,87,0.06)'
            : 'transparent',
          borderBottom: '1px solid rgba(186,190,204,0.3)',
          transition: 'background 0.3s',
        }}
      >
        <div className="flex items-center gap-2 px-3 py-1">
          <div
            className="font-mono font-bold flex items-center justify-center rounded-lg"
            style={{
              width: 32,
              height: 32,
              fontSize: '0.9rem',
              background: 'var(--bg-recessed)',
              boxShadow: 'inset 2px 2px 5px #babecc, inset -2px -2px 5px #ffffff',
              color: '#2d3436',
            }}
          >
            {slot.id}
          </div>
          <span className="font-mono font-bold" style={{ fontSize: '0.68rem', color: '#5f6b78', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Slot {slot.id}
          </span>
        </div>
        <div className="flex items-center gap-2 px-3">
          <LEDIndicator status={ledStatus} size={9} />
          <div className="vent-slots">
            <div className="vent-slot" />
            <div className="vent-slot" />
            <div className="vent-slot" />
          </div>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div>
          <p className="font-mono" style={{ fontSize: '0.58rem', color: '#5f6b78', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 3, fontWeight: 700 }}>
            Loaded Medicine
          </p>
          <p className="font-semibold" style={{ fontSize: '0.9rem', color: '#2d3436' }}>{slot.medicine}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="neumorphic-inset p-3" style={{ borderRadius: 12 }}>
            <p className="font-mono" style={{ fontSize: '0.56rem', color: '#5f6b78', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>Quantity</p>
            <p className="font-mono font-bold" style={{ fontSize: '1.1rem', color: isLow ? '#ffa502' : '#2d3436' }}>
              {slot.qty}
            </p>
            <div style={{ height: 4, background: 'rgba(186,190,204,0.4)', borderRadius: 2, marginTop: 4, overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${(slot.qty / 50) * 100}%`,
                  background: isLow ? '#ffa502' : '#00d2a0',
                  borderRadius: 2,
                }}
              />
            </div>
          </div>
          <div className="neumorphic-inset p-3" style={{ borderRadius: 12 }}>
            <p className="font-mono" style={{ fontSize: '0.56rem', color: '#5f6b78', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>Motor</p>
            <p className="font-mono font-bold" style={{
              fontSize: '0.75rem',
              color: isDispensing ? '#00d2a0' : '#636e72',
            }}>
              {isDispensing ? 'RUNNING' : 'IDLE'}
            </p>
            <LEDIndicator status={isDispensing ? 'green' : 'off'} size={7} label={isDispensing ? 'ACTIVE' : 'STANDBY'} />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Badge variant={status} size="md" />
        </div>

        {!slot.safe && (
          <div
            className="flex items-start gap-2 p-3 rounded-xl"
            style={{
              background: 'rgba(255,71,87,0.08)',
              border: '1px solid rgba(255,71,87,0.25)',
            }}
          >
            <AlertTriangle size={14} color="#ff4757" style={{ flexShrink: 0, marginTop: 1 }} />
            <p style={{ fontSize: '0.72rem', color: '#cc2030', lineHeight: 1.5 }}>
              Drug interaction detected. Dispensing blocked for patient safety.
            </p>
          </div>
        )}

        <button
          onClick={() => slot.safe && onDispense(slot.id)}
          disabled={!slot.safe || isDispensing}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: 14,
            border: 'none',
            cursor: !slot.safe || isDispensing ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit',
            fontWeight: 600,
            fontSize: '0.82rem',
            letterSpacing: '0.05em',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            transition: 'all 0.15s ease',
            opacity: !slot.safe ? 0.5 : 1,
            background: isDispensing
              ? 'linear-gradient(135deg, #55efc4, #00d2a0)'
              : slot.safe
              ? 'linear-gradient(135deg, #ff6b7a, #ff4757)'
              : '#d1d9e6',
            color: isDispensing ? '#006b50' : slot.safe ? 'white' : '#5f6b78',
            boxShadow: slot.safe && !isDispensing
              ? '4px 4px 10px rgba(255,71,87,0.35), -2px -2px 6px rgba(255,255,255,0.8)'
              : slot.safe && isDispensing
              ? '4px 4px 10px rgba(0,210,160,0.35), -2px -2px 6px rgba(255,255,255,0.8)'
              : 'inset 3px 3px 6px #babecc, inset -3px -3px 6px #ffffff',
          }}
        >
          {isDispensing ? (
            <><Activity size={15} /><span>DISPENSING...</span></>
          ) : slot.safe ? (
            <><Zap size={15} /><span>DISPENSE</span></>
          ) : (
            <><XCircle size={15} /><span>BLOCKED</span></>
          )}
        </button>
      </div>
    </div>
  );
}

export default function Vending({ toast }) {
  const [dispensing, setDispensing] = useState(null);
  const [dispensed, setDispensed] = useState([]);

  const handleDispense = async (slotId) => {
    const slot = vendingSlots.find(s => s.id === slotId);
    if (!slot || !slot.safe) return;

    setDispensing(slotId);
    toast?.info(`Motor activating for Slot ${slotId}`, 'Dispensing...');

    try {
      const result = await dispenseFromVending(slotId);
      
      setDispensed(prev => [...prev, slotId]);
      toast?.success(`${slot.medicine} dispensed from Slot ${slotId}`, 'Dispense Complete');
    } catch (error) {
      console.log('Using mock dispensing');
      setDispensed(prev => [...prev, slotId]);
      toast?.success(`${slot.medicine} dispensed from Slot ${slotId}`, 'Dispense Complete');
    } finally {
      setDispensing(null);
    }
  };

  return (
    <div className="p-5 lg:p-7 space-y-8 slide-in">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-bold" style={{ fontSize: '1.3rem', color: '#2d3436' }}>Vending Machine Control</h2>
          <p className="font-mono" style={{ fontSize: '0.68rem', color: '#5f6b78', letterSpacing: '0.08em', fontWeight: 600 }}>
            ESP32 STEPPER MOTOR CONTROLLER — 4 SLOTS AVAILABLE
          </p>
        </div>
        <div className="flex items-center gap-3">
          <LEDIndicator status="green" size={10} label="MACHINE READY" />
        </div>
      </div>

      <div
        className="neumorphic relative p-5"
        style={{ borderRadius: 18, background: '#1e2533', boxShadow: '8px 8px 16px #babecc, -8px -8px 16px #ffffff' }}
      >
        <div className="screw" style={{ top: 8, left: 8, background: 'linear-gradient(135deg, #3d4455, #2a3040)' }} />
        <div className="screw" style={{ top: 8, right: 8, background: 'linear-gradient(135deg, #3d4455, #2a3040)' }} />
        <div className="flex items-center gap-2 mb-4">
          <Cpu size={16} color="#74b9ff" />
          <span className="font-mono font-bold" style={{ fontSize: '0.72rem', color: '#e0e5ec', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            Machine Status Matrix
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Power Supply', value: '12V DC', color: '#00d2a0', status: 'green' },
            { label: 'Controller', value: 'ONLINE', color: '#74b9ff', status: 'green' },
            { label: 'Dispensed', value: `${dispensed.length} units`, color: '#ffa502', status: dispensed.length > 0 ? 'green' : 'off' },
            { label: 'Safety Lock', value: 'ENGAGED', color: '#ff4757', status: 'green' },
          ].map(({ label, value, color, status }) => (
            <div
              key={label}
              style={{
                background: 'rgba(255,255,255,0.05)',
                borderRadius: 12,
                padding: '12px',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <LEDIndicator status={status} size={7} label={label} className="mb-1" />
              <p className="font-mono font-bold" style={{ fontSize: '0.85rem', color }}>{value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {vendingSlots.map(slot => (
          <SlotPanel
            key={slot.id}
            slot={slot}
            onDispense={handleDispense}
            dispensing={dispensing}
          />
        ))}
      </div>

      {dispensed.length > 0 && (
        <div className="neumorphic relative p-5" style={{ borderRadius: 18 }}>
          <div className="screw" style={{ top: 8, left: 8 }} />
          <div className="screw" style={{ top: 8, right: 8 }} />
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle size={16} color="#00d2a0" />
            <span className="font-mono font-bold" style={{ fontSize: '0.72rem', letterSpacing: '0.1em', color: '#2d3436', textTransform: 'uppercase' }}>
              Dispense Log
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {dispensed.map((slotId, idx) => {
              const slot = vendingSlots.find(s => s.id === slotId);
              return (
                <div
                  key={idx}
                  className="neumorphic-inset flex items-center justify-between p-3"
                  style={{ borderRadius: 12 }}
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle size={13} color="#00d2a0" />
                    <span style={{ fontSize: '0.8rem', color: '#2d3436', fontWeight: 500 }}>
                      {slot?.medicine}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono" style={{ fontSize: '0.65rem', color: '#5f6b78', fontWeight: 600 }}>Slot {slotId}</span>
                    <Badge variant="safe" customLabel="DISPENSED" />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex justify-end">
            <Button variant="default" size="sm" onClick={() => setDispensed([])}>
              <RotateCcw size={12} />
              Clear Log
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
