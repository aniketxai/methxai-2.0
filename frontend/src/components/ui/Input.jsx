export default function Input({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  icon,
  className = '',
  mono = false,
  unit,
  name,
}) {
  const paddingLeft = icon ? '3rem' : '1rem';
  const paddingRight = unit ? '3rem' : '1rem';

  return (
    <div className={`flex flex-col gap-1.5 min-w-0 ${className}`}>
      {label && (
        <label
          className="font-mono text-xs font-semibold"
          style={{ color: '#4f5b67', letterSpacing: '0.08em', textTransform: 'uppercase' }}
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {icon && (
          <div
            className="pointer-events-none absolute left-3 top-1/2 z-10 flex h-5 w-5 -translate-y-1/2 items-center justify-center"
            style={{ color: '#5f6b78' }}
          >
            {icon}
          </div>
        )}
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          title={value || placeholder}
          className={`
            input-neumorphic
            ${mono ? 'font-mono' : ''}
          `}
          style={{
            fontSize: '0.875rem',
            fontWeight: 600,
            minWidth: 0,
            paddingLeft,
            paddingRight,
          }}
        />
        {unit && (
          <span
            className="absolute right-3 font-mono text-xs"
            style={{ color: '#5f6b78', fontWeight: 600 }}
          >
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}
