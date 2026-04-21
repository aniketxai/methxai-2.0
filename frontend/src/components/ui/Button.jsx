export default function Button({
  children,
  variant = 'default',
  size = 'md',
  onClick,
  disabled = false,
  className = '',
  type = 'button',
  fullWidth = false,
}) {
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3 text-base',
  }[size];

  const baseStyle = {
    fontFamily: 'inherit',
    fontWeight: 700,
    letterSpacing: '0.02em',
    transition: 'box-shadow 0.15s ease, transform 0.15s ease, opacity 0.15s ease',
  };

  const variantClass = variant === 'accent' ? 'btn-accent' : 'btn-neumorphic';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={baseStyle}
      className={`
        ${variantClass}
        ${sizeClasses}
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-60 cursor-not-allowed pointer-events-none' : ''}
        rounded-xl flex items-center justify-center gap-2
        ${className}
      `}
    >
      {children}
    </button>
  );
}
