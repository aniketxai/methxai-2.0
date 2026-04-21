const variants = {
  safe: {
    bg: 'rgba(0,210,160,0.22)',
    color: '#007f67',
    border: '1px solid rgba(0,210,160,0.45)',
    dot: '#00d2a0',
    label: 'SAFE',
  },
  warning: {
    bg: 'rgba(255,165,2,0.22)',
    color: '#a56900',
    border: '1px solid rgba(255,165,2,0.45)',
    dot: '#ffa502',
    label: 'WARNING',
  },
  dangerous: {
    bg: 'rgba(255,71,87,0.18)',
    color: '#9c1825',
    border: '1px solid rgba(255,71,87,0.5)',
    dot: '#ff4757',
    label: 'DANGER',
  },
  moderate: {
    bg: 'rgba(255,165,2,0.22)',
    color: '#a56900',
    border: '1px solid rgba(255,165,2,0.45)',
    dot: '#ffa502',
    label: 'MODERATE',
  },
  high: {
    bg: 'rgba(255,71,87,0.18)',
    color: '#9c1825',
    border: '1px solid rgba(255,71,87,0.5)',
    dot: '#ff4757',
    label: 'HIGH',
  },
  low: {
    bg: 'rgba(0,210,160,0.22)',
    color: '#007f67',
    border: '1px solid rgba(0,210,160,0.45)',
    dot: '#00d2a0',
    label: 'LOW',
  },
  ready: {
    bg: 'rgba(0,210,160,0.22)',
    color: '#007f67',
    border: '1px solid rgba(0,210,160,0.45)',
    dot: '#00d2a0',
    label: 'READY',
  },
  low_stock: {
    bg: 'rgba(255,165,2,0.22)',
    color: '#a56900',
    border: '1px solid rgba(255,165,2,0.45)',
    dot: '#ffa502',
    label: 'LOW STOCK',
  },
  offline: {
    bg: 'rgba(99,110,114,0.22)',
    color: '#4f5b67',
    border: '1px solid rgba(99,110,114,0.4)',
    dot: '#5f6b78',
    label: 'OFFLINE',
  },
};

export default function Badge({ variant = 'safe', customLabel, size = 'sm' }) {
  const config = variants[variant] || variants.safe;
  const label = customLabel || config.label;

  const sizeStyle = size === 'sm'
    ? { fontSize: '0.65rem', padding: '2px 8px', borderRadius: '6px' }
    : { fontSize: '0.75rem', padding: '4px 10px', borderRadius: '8px' };

  return (
    <span
      className="font-mono font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
      style={{
        background: config.bg,
        color: config.color,
        border: config.border,
        letterSpacing: '0.08em',
        ...sizeStyle,
      }}
    >
      <span
        className="rounded-full shrink-0"
        style={{ width: 6, height: 6, background: config.dot }}
      />
      {label}
    </span>
  );
}
