export function SkeletonLine({ width = '100%', height = 16, className = '' }) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ width, height, borderRadius: 8 }}
    />
  );
}

export function SkeletonCard({ className = '' }) {
  return (
    <div className={`neumorphic p-5 ${className}`} style={{ position: 'relative' }}>
      <div className="flex items-center gap-3 mb-4">
        <div className="skeleton rounded-full" style={{ width: 40, height: 40 }} />
        <div className="flex flex-col gap-2 flex-1">
          <SkeletonLine width="60%" height={14} />
          <SkeletonLine width="40%" height={10} />
        </div>
      </div>
      <SkeletonLine width="100%" height={12} className="mb-2" />
      <SkeletonLine width="80%" height={12} className="mb-2" />
      <SkeletonLine width="60%" height={12} />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 p-4" style={{ borderBottom: '1px solid rgba(186,190,204,0.4)' }}>
      <SkeletonLine width={120} height={14} />
      <SkeletonLine width={80} height={14} />
      <SkeletonLine width={100} height={14} />
      <SkeletonLine width={60} height={24} />
    </div>
  );
}

export default function Skeleton({ rows = 3 }) {
  return (
    <div>
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  );
}
