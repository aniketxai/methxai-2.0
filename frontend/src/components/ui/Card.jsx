export function Screw({ position }) {
  const positionClass = {
    'tl': 'top-3 left-3',
    'tr': 'top-3 right-3',
    'bl': 'bottom-3 left-3',
    'br': 'bottom-3 right-3',
  }[position] || 'top-3 left-3';

  return <div className={`screw ${positionClass}`} />;
}

export function VentSlots() {
  return (
    <div className="vent-slots">
      <div className="vent-slot" />
      <div className="vent-slot" />
      <div className="vent-slot" />
    </div>
  );
}

export default function Card({
  children,
  className = '',
  screws = true,
  vents = true,
  hover = false,
  padding = true,
  style = {},
}) {
  return (
    <div
      className={`
        neumorphic relative
        ${padding ? 'p-6' : ''}
        ${hover ? 'card-hover' : ''}
        ${className}
      `}
      style={style}
    >
      {screws && (
        <>
          <Screw position="tl" />
          <Screw position="tr" />
          <Screw position="bl" />
          <Screw position="br" />
        </>
      )}
      {vents && (
        <div className="absolute top-3 right-10">
          <VentSlots />
        </div>
      )}
      {children}
    </div>
  );
}
