import { useState, useEffect } from 'react';
import { Sun, Sunset, Moon, CircleCheck as CheckCircle, Circle, Clock, Pill, RefreshCw } from 'lucide-react';
import LEDIndicator from '../components/ui/LEDIndicator';
import Button from '../components/ui/Button';
import { schedule } from '../data/mockData';
import { generateSchedule } from '../services/api';

const timeConfig = {
  morning: {
    icon: Sun,
    color: '#ffa502',
    bg: 'rgba(255,165,2,0.08)',
    border: 'rgba(255,165,2,0.2)',
    gradient: 'linear-gradient(135deg, #ffca6f, #ffa502)',
    label: 'Morning Dose',
  },
  afternoon: {
    icon: Sunset,
    color: '#0984e3',
    bg: 'rgba(9,132,227,0.08)',
    border: 'rgba(9,132,227,0.2)',
    gradient: 'linear-gradient(135deg, #74b9ff, #0984e3)',
    label: 'Afternoon Dose',
  },
  night: {
    icon: Moon,
    color: '#6c5ce7',
    bg: 'rgba(108,92,231,0.08)',
    border: 'rgba(108,92,231,0.2)',
    gradient: 'linear-gradient(135deg, #a29bfe, #6c5ce7)',
    label: 'Night Dose',
  },
};

function MedicineItem({ med, onToggle }) {
  return (
    <div
      className="flex items-center gap-3 p-3 rounded-xl cursor-pointer"
      style={{
        background: med.taken ? 'rgba(0,210,160,0.08)' : 'var(--bg-recessed)',
        boxShadow: med.taken ? 'none' : 'inset 3px 3px 6px #babecc, inset -3px -3px 6px #ffffff',
        border: med.taken ? '1px solid rgba(0,210,160,0.25)' : '1px solid transparent',
        transition: 'all 0.2s ease',
      }}
      onClick={onToggle}
    >
      {med.taken ? (
        <CheckCircle size={18} color="#00d2a0" style={{ flexShrink: 0 }} />
      ) : (
        <Circle size={18} color="#babecc" style={{ flexShrink: 0 }} />
      )}
      <div className="flex-1">
        <p
          className="font-semibold"
          style={{
            fontSize: '0.82rem',
            color: med.taken ? '#00b38f' : '#2d3436',
            textDecoration: med.taken ? 'line-through' : 'none',
            opacity: med.taken ? 0.7 : 1,
          }}
        >
          {med.name}
        </p>
        <p className="font-mono" style={{ fontSize: '0.65rem', color: '#5f6b78', fontWeight: 600 }}>{med.dosage}</p>
      </div>
      {med.taken && (
        <span
          className="font-mono"
          style={{
            fontSize: '0.6rem',
            color: '#00b38f',
            background: 'rgba(0,210,160,0.1)',
            padding: '2px 6px',
            borderRadius: 5,
            fontWeight: 600,
            letterSpacing: '0.05em',
          }}
        >
          TAKEN
        </span>
      )}
    </div>
  );
}

function ScheduleBlock({ block, onToggleMed }) {
  const config = timeConfig[block.time];
  const Icon = config.icon;
  const takenCount = block.medicines.filter(m => m.taken).length;
  const total = block.medicines.length;
  const progress = (takenCount / total) * 100;

  return (
    <div
      className="neumorphic card-hover relative"
      style={{ borderRadius: 20, overflow: 'hidden' }}
    >
      <div className="screw" style={{ top: 8, left: 8 }} />
      <div className="screw" style={{ top: 8, right: 8 }} />

      <div
        className="p-4 flex items-center justify-between"
        style={{
          background: config.bg,
          borderBottom: `1px solid ${config.border}`,
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center rounded-xl"
            style={{
              width: 40,
              height: 40,
              background: config.gradient,
              boxShadow: '3px 3px 8px rgba(0,0,0,0.12), -2px -2px 6px rgba(255,255,255,0.8)',
            }}
          >
            <Icon size={18} color="white" strokeWidth={2} />
          </div>
          <div>
            <p className="font-semibold" style={{ fontSize: '0.88rem', color: '#2d3436' }}>{config.label}</p>
            <div className="flex items-center gap-1.5">
              <Clock size={11} color="#5f6b78" />
              <span className="font-mono" style={{ fontSize: '0.65rem', color: '#5f6b78', fontWeight: 600 }}>{block.label}</span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono font-bold" style={{ fontSize: '1rem', color: config.color }}>
            {takenCount}/{total}
          </p>
          <p className="font-mono" style={{ fontSize: '0.6rem', color: '#5f6b78', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
            Taken
          </p>
        </div>
      </div>

      <div className="px-5 pt-4 pb-2">
        <div style={{ height: 6, background: 'rgba(186,190,204,0.4)', borderRadius: 3, overflow: 'hidden', marginBottom: 16 }}>
          <div
            style={{
              height: '100%',
              width: `${progress}%`,
              background: config.gradient,
              borderRadius: 3,
              transition: 'width 0.5s ease',
              boxShadow: `0 0 8px ${config.color}40`,
            }}
          />
        </div>
        <div className="flex flex-col gap-2">
          {block.medicines.map((med, idx) => (
            <MedicineItem
              key={idx}
              med={med}
              onToggle={() => onToggleMed(block.id, idx)}
            />
          ))}
        </div>
      </div>

      <div className="px-5 pb-4 mt-3">
        <LEDIndicator
          status={takenCount === total ? 'green' : takenCount > 0 ? 'yellow' : 'off'}
          size={8}
          label={takenCount === total ? 'ALL DOSES COMPLETE' : takenCount > 0 ? 'IN PROGRESS' : 'PENDING'}
        />
      </div>
    </div>
  );
}

export default function Schedule({ toast }) {
  const [scheduleData, setScheduleData] = useState(schedule);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSchedule();
  }, []);

  const fetchSchedule = async () => {
    try {
      setLoading(true);
      const result = await generateSchedule({});
      if (result.data) {
        setScheduleData(result.data);
      }
    } catch (error) {
      console.log('Using mock schedule');
      setScheduleData(schedule);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (blockId, medIdx) => {
    setScheduleData(prev =>
      prev.map(block => {
        if (block.id !== blockId) return block;
        const meds = [...block.medicines];
        meds[medIdx] = { ...meds[medIdx], taken: !meds[medIdx].taken };
        const med = meds[medIdx];
        if (med.taken) toast?.success(`${med.name} marked as taken`, 'Dose Logged');
        else toast?.warning(`${med.name} unmarked`, 'Dose Updated');
        return { ...block, medicines: meds };
      })
    );
  };

  const totalTaken = scheduleData.flatMap(b => b.medicines).filter(m => m.taken).length;
  const totalDoses = scheduleData.flatMap(b => b.medicines).length;

  const handleReset = () => {
    setScheduleData(schedule.map(b => ({
      ...b,
      medicines: b.medicines.map(m => ({ ...m, taken: false })),
    })));
    toast?.info('Schedule reset for new day', 'Reset Complete');
  };

  return (
    <div className="p-5 lg:p-7 space-y-8 slide-in">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-bold" style={{ fontSize: '1.3rem', color: '#2d3436' }}>Medication Schedule</h2>
          <p className="font-mono" style={{ fontSize: '0.68rem', color: '#5f6b78', letterSpacing: '0.08em', fontWeight: 600 }}>
            AUTO-GENERATED — AI DOSE PLANNER — TODAY: JAN 15, 2024
          </p>
        </div>
        <Button variant="default" size="sm" onClick={handleReset}>
          <RefreshCw size={13} />
          Reset Day
        </Button>
      </div>

      <div
        className="neumorphic relative p-5"
        style={{ borderRadius: 18 }}
      >
        <div className="screw" style={{ top: 8, left: 8 }} />
        <div className="screw" style={{ top: 8, right: 8 }} />
        <div className="flex items-center justify-between mb-3">
          <span className="font-mono font-bold" style={{ fontSize: '0.72rem', color: '#2d3436', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Daily Progress
          </span>
          <span className="font-mono font-bold" style={{ fontSize: '0.9rem', color: totalTaken === totalDoses ? '#00b38f' : '#ffa502' }}>
            {totalTaken} / {totalDoses} doses
          </span>
        </div>
        <div style={{ height: 10, background: 'var(--bg-recessed)', borderRadius: 5, overflow: 'hidden', boxShadow: 'inset 3px 3px 5px #babecc, inset -3px -3px 5px #ffffff' }}>
          <div
            style={{
              height: '100%',
              width: `${(totalTaken / totalDoses) * 100}%`,
              background: 'linear-gradient(90deg, #00d2a0, #00b38f)',
              borderRadius: 5,
              transition: 'width 0.6s ease',
              boxShadow: '0 0 10px rgba(0,210,160,0.5)',
            }}
          />
        </div>
        <div className="flex items-center justify-between mt-2">
          <span style={{ fontSize: '0.68rem', color: '#5f6b78', fontWeight: 600 }}>0%</span>
          <span style={{ fontSize: '0.68rem', color: totalTaken === totalDoses ? '#00b38f' : '#636e72', fontWeight: 600 }}>
            {Math.round((totalTaken / totalDoses) * 100)}% Complete
          </span>
          <span style={{ fontSize: '0.68rem', color: '#5f6b78', fontWeight: 600 }}>100%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {scheduleData.map(block => (
          <ScheduleBlock key={block.id} block={block} onToggleMed={handleToggle} />
        ))}
      </div>

      <div className="neumorphic relative p-5" style={{ borderRadius: 18 }}>
        <div className="screw" style={{ top: 8, left: 8 }} />
        <div className="screw" style={{ top: 8, right: 8 }} />
        <div className="flex items-center gap-2 mb-4">
          <Pill size={16} color="#ff4757" />
          <span className="font-mono font-bold" style={{ fontSize: '0.72rem', color: '#2d3436', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            AI Scheduling Notes
          </span>
        </div>
        <div
          className="neumorphic-inset p-4"
          style={{ borderRadius: 12 }}
        >
          <p style={{ fontSize: '0.82rem', color: '#636e72', lineHeight: 1.8 }}>
            <span style={{ color: '#ff4757', fontWeight: 600 }}>Advisory:</span> Metformin should be taken with meals to reduce GI side effects.
            Atorvastatin is most effective when taken at night due to peak cholesterol synthesis timing.
            Ensure 8–12 hour gaps between Lisinopril and Aspirin doses to minimize ACE inhibitor interference.
          </p>
        </div>
      </div>
    </div>
  );
}
