import { useState } from 'react';
import { Thermometer, Activity, Wind, Brain, CircleCheck as CheckCircle, TriangleAlert as AlertTriangle, TrendingUp } from 'lucide-react';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import LEDIndicator from '../components/ui/LEDIndicator';
import Badge from '../components/ui/Badge';
import { submitVitals } from '../services/api';

const NORMAL_RANGES = {
  temperature: { min: 36.1, max: 37.2, unit: '°C', label: 'Body Temperature' },
  spo2: { min: 95, max: 100, unit: '%', label: 'SpO2 Level' },
  heartRate: { min: 60, max: 100, unit: 'bpm', label: 'Heart Rate' },
};

function analyzeVitals(vitals) {
  const results = [];
  const { temperature, spo2, heartRate } = vitals;

  const temp = parseFloat(temperature);
  const sp = parseFloat(spo2);
  const hr = parseFloat(heartRate);

  if (!isNaN(temp)) {
    if (temp > 37.5) results.push({ label: 'Fever Detected', detail: `Temperature ${temp}°C — above normal range (36.1–37.2°C). Consider antipyretics.`, severity: 'high' });
    else if (temp < 36.0) results.push({ label: 'Hypothermia Risk', detail: `Temperature ${temp}°C — below normal. Monitor closely.`, severity: 'moderate' });
    else results.push({ label: 'Temperature Normal', detail: `Temperature ${temp}°C — within healthy range.`, severity: 'low' });
  }

  if (!isNaN(sp)) {
    if (sp < 90) results.push({ label: 'Critical SpO2', detail: `SpO2 ${sp}% — dangerously low. Immediate oxygen therapy required.`, severity: 'high' });
    else if (sp < 95) results.push({ label: 'Low SpO2', detail: `SpO2 ${sp}% — below optimal. Increase monitoring frequency.`, severity: 'moderate' });
    else results.push({ label: 'SpO2 Optimal', detail: `SpO2 ${sp}% — excellent oxygen saturation.`, severity: 'low' });
  }

  if (!isNaN(hr)) {
    if (hr > 100) results.push({ label: 'Tachycardia Detected', detail: `Heart rate ${hr} bpm — above normal (60–100 bpm). Check for anxiety, dehydration, or arrhythmia.`, severity: 'moderate' });
    else if (hr < 60) results.push({ label: 'Bradycardia Detected', detail: `Heart rate ${hr} bpm — below normal. Evaluate for cardiac conduction issues.`, severity: 'moderate' });
    else results.push({ label: 'Heart Rate Normal', detail: `Heart rate ${hr} bpm — within healthy range.`, severity: 'low' });
  }

  return results;
}

function VitalInputCard({ icon: Icon, label, value, onChange, unit, name, color, min, max }) {
  const numVal = parseFloat(value);
  const isValid = !isNaN(numVal);
  const isNormal = isValid && numVal >= min && numVal <= max;
  const isAbnormal = isValid && !isNormal;

  return (
    <div
      className="neumorphic card-hover relative p-5"
      style={{
        borderRadius: 18,
        borderLeft: isAbnormal ? '3px solid #ff4757' : isValid ? '3px solid #00d2a0' : '3px solid transparent',
        transition: 'border-color 0.3s',
      }}
    >
      <div className="screw" style={{ top: 8, left: 8 }} />
      <div className="screw" style={{ top: 8, right: 8 }} />
      <div className="vent-slots absolute top-4 right-8">
        <div className="vent-slot" />
        <div className="vent-slot" />
        <div className="vent-slot" />
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div
          className="flex items-center justify-center rounded-xl shrink-0"
          style={{
            width: 44,
            height: 44,
            background: `${color}18`,
            border: `1.5px solid ${color}35`,
          }}
        >
          <Icon size={20} color={color} strokeWidth={2} />
        </div>
        <div>
          <p className="font-mono" style={{ fontSize: '0.6rem', color: '#5f6b78', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>
            {label}
          </p>
          <p style={{ fontSize: '0.72rem', color: '#636e72' }}>
            Normal: {min}–{max} {unit}
          </p>
        </div>
      </div>

      <Input
        value={value}
        onChange={e => onChange(name, e.target.value)}
        placeholder={`Enter ${unit}`}
        type="number"
        unit={unit}
        mono
        name={name}
      />

      {isValid && (
        <div className="mt-3 flex items-center gap-2">
          <LEDIndicator status={isNormal ? 'green' : 'red'} size={8} />
          <span
            className="font-mono"
            style={{ fontSize: '0.65rem', color: isNormal ? '#00b38f' : '#cc2030', fontWeight: 600 }}
          >
            {isNormal ? 'WITHIN NORMAL RANGE' : 'ABNORMAL — REVIEW'}
          </span>
        </div>
      )}
    </div>
  );
}

function AnalysisResult({ results }) {
  if (results.length === 0) return null;

  const overallSeverity = results.some(r => r.severity === 'high')
    ? 'high'
    : results.some(r => r.severity === 'moderate')
    ? 'moderate'
    : 'low';

  return (
    <div className="neumorphic relative p-5 slide-in" style={{ borderRadius: 18 }}>
      <div className="screw" style={{ top: 8, left: 8 }} />
      <div className="screw" style={{ top: 8, right: 8 }} />
      <div className="screw" style={{ bottom: 8, left: 8 }} />
      <div className="screw" style={{ bottom: 8, right: 8 }} />

      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Brain size={18} color="#ff4757" />
          <span className="font-mono font-bold" style={{ fontSize: '0.75rem', color: '#2d3436', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
            AI Vitals Analysis
          </span>
        </div>
        <Badge variant={overallSeverity} size="md" customLabel={`OVERALL: ${overallSeverity.toUpperCase()}`} />
      </div>

      <div className="flex flex-col gap-3">
        {results.map((res, i) => (
          <div
            key={i}
            className="flex items-start gap-3 p-4 rounded-xl"
            style={{
              background: res.severity === 'low' ? 'rgba(0,210,160,0.06)' : res.severity === 'moderate' ? 'rgba(255,165,2,0.06)' : 'rgba(255,71,87,0.06)',
              border: `1px solid ${res.severity === 'low' ? 'rgba(0,210,160,0.2)' : res.severity === 'moderate' ? 'rgba(255,165,2,0.2)' : 'rgba(255,71,87,0.2)'}`,
            }}
          >
            {res.severity === 'low' ? (
              <CheckCircle size={16} color="#00d2a0" style={{ flexShrink: 0, marginTop: 1 }} />
            ) : (
              <AlertTriangle size={16} color={res.severity === 'high' ? '#ff4757' : '#ffa502'} style={{ flexShrink: 0, marginTop: 1 }} />
            )}
            <div>
              <p className="font-semibold" style={{ fontSize: '0.85rem', color: '#2d3436', marginBottom: 3 }}>{res.label}</p>
              <p style={{ fontSize: '0.76rem', color: '#636e72', lineHeight: 1.6 }}>{res.detail}</p>
            </div>
          </div>
        ))}
      </div>

      {overallSeverity === 'high' && (
        <div
          className="mt-4 p-4 rounded-xl flex items-start gap-3"
          style={{ background: 'rgba(255,71,87,0.08)', border: '1px solid rgba(255,71,87,0.25)' }}
        >
          <AlertTriangle size={16} color="#ff4757" style={{ flexShrink: 0, marginTop: 1 }} />
          <p style={{ fontSize: '0.78rem', color: '#cc2030', fontWeight: 500, lineHeight: 1.6 }}>
            Critical vitals detected. Recommend immediate physician consultation and possible medication adjustment.
          </p>
        </div>
      )}
    </div>
  );
}

export default function Vitals({ toast }) {
  const [vitals, setVitals] = useState({ temperature: '', spo2: '', heartRate: '' });
  const [results, setResults] = useState([]);
  const [analyzed, setAnalyzed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (name, value) => {
    setVitals(prev => ({ ...prev, [name]: value }));
    if (analyzed) setAnalyzed(false);
  };

  const handleAnalyze = async () => {
    const hasValues = Object.values(vitals).some(v => v !== '');
    if (!hasValues) {
      toast?.warning('Enter at least one vital sign', 'No Data');
      return;
    }

    setLoading(true);
    try {
      const vitalsData = {
        temperature: vitals.temperature ? parseFloat(vitals.temperature) : null,
        spo2: vitals.spo2 ? parseFloat(vitals.spo2) : null,
        heart_rate: vitals.heartRate ? parseFloat(vitals.heartRate) : null,
      };

      const response = await submitVitals(vitalsData);
      const analysis = response.data?.analysis || analyzeVitals(vitals);
      
      setResults(analysis);
      setAnalyzed(true);
      
      const hasHigh = analysis.some(r => r.severity === 'high');
      if (hasHigh) toast?.error('Critical vitals detected — review immediately', 'Alert');
      else toast?.success('Analysis complete', 'Vitals Analyzed');
    } catch (error) {
      console.log('Using local analysis');
      const analysis = analyzeVitals(vitals);
      setResults(analysis);
      setAnalyzed(true);
      toast?.info('Using local analysis', 'Analysis Complete');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setVitals({ temperature: '', spo2: '', heartRate: '' });
    setResults([]);
    setAnalyzed(false);
  };

  const inputConfigs = [
    { name: 'temperature', label: 'Body Temperature', icon: Thermometer, unit: '°C', color: '#ffa502', min: 36.1, max: 37.2 },
    { name: 'spo2', label: 'SpO2 Level', icon: Wind, unit: '%', color: '#74b9ff', min: 95, max: 100 },
    { name: 'heartRate', label: 'Heart Rate', icon: Activity, unit: 'bpm', color: '#ff4757', min: 60, max: 100 },
  ];

  return (
    <div className="p-5 lg:p-7 space-y-8 slide-in">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-bold" style={{ fontSize: '1.3rem', color: '#2d3436' }}>Patient Vitals Panel</h2>
          <p className="font-mono" style={{ fontSize: '0.68rem', color: '#5f6b78', letterSpacing: '0.08em', fontWeight: 600 }}>
            AI-POWERED VITALS ANALYZER — REAL-TIME HEALTH MONITORING
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LEDIndicator status="green" size={9} label="SENSOR READY" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {inputConfigs.map(cfg => (
          <VitalInputCard
            key={cfg.name}
            {...cfg}
            value={vitals[cfg.name]}
            onChange={handleChange}
          />
        ))}
      </div>

      <div className="neumorphic-inset p-4 flex gap-3 items-center justify-between flex-wrap" style={{ borderRadius: 14 }}>
        <div className="flex items-center gap-2">
          <TrendingUp size={15} color="#636e72" />
          <span style={{ fontSize: '0.8rem', color: '#636e72' }}>
            Fill in vitals and click Analyze to get AI health recommendations
          </span>
        </div>
        <div className="flex gap-3">
          <Button variant="default" size="md" onClick={handleClear}>
            Clear
          </Button>
          <Button variant="accent" size="md" onClick={handleAnalyze} disabled={loading}>
            <Brain size={15} />
            {loading ? 'Analyzing...' : 'Analyze Vitals'}
          </Button>
        </div>
      </div>

      <AnalysisResult results={results} />

      <div
        className="neumorphic relative p-5"
        style={{ borderRadius: 18, background: '#1e2533', boxShadow: '8px 8px 16px #babecc, -8px -8px 16px #ffffff' }}
      >
        <div className="screw" style={{ top: 8, left: 8, background: 'linear-gradient(135deg, #3d4455, #2a3040)' }} />
        <div className="screw" style={{ top: 8, right: 8, background: 'linear-gradient(135deg, #3d4455, #2a3040)' }} />
        <div className="flex items-center gap-2 mb-4">
          <Brain size={16} color="#74b9ff" />
          <span className="font-mono font-bold" style={{ fontSize: '0.72rem', color: '#e0e5ec', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            Sensor Interface
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: 'Temp Sensor', value: 'DS18B20', color: '#ffa502' },
            { label: 'SpO2 Module', value: 'MAX30102', color: '#74b9ff' },
            { label: 'ECG Module', value: 'AD8232', color: '#ff4757' },
            { label: 'Interface', value: 'I²C + UART', color: '#00d2a0' },
            { label: 'MCU', value: 'ESP32-WROOM', color: '#a29bfe' },
            { label: 'Protocol', value: 'MQTT v3.1', color: '#636e72' },
          ].map(({ label, value, color }) => (
            <div
              key={label}
              style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: '10px 12px', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <p className="font-mono" style={{ fontSize: '0.56rem', color: 'rgba(224,229,236,0.5)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                {label}
              </p>
              <p className="font-mono font-bold" style={{ fontSize: '0.78rem', color, marginTop: 2 }}>{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
