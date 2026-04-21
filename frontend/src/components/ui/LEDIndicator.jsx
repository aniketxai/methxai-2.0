export default function LEDIndicator({ status = 'green', size = 10, label, className = '' }) {
  const colorClass = {
    green: 'led-green',
    red: 'led-red',
    yellow: 'led-yellow',
    off: 'led-off',
  }[status] || 'led-off';

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div
        className={`rounded-full shrink-0 ${colorClass}`}
        style={{ width: size, height: size }}
      />
      {label && (
        <span className="font-mono text-xs font-semibold" style={{ color: '#4f5b67', letterSpacing: '0.05em' }}>
          {label}
        </span>
      )}
    </div>
  );
}
