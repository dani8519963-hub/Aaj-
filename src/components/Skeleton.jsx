export function Skeleton({ width = '100%', height = 16, radius = 8, style }) {
  return (
    <div
      className="skeleton"
      aria-hidden="true"
      style={{
        width,
        height,
        borderRadius: radius,
        ...style,
      }}
    />
  );
}

export function WeatherSkeleton() {
  return (
    <div aria-label="Loading weather" aria-busy="true">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '55%' }}>
          <Skeleton width="70%" height={20} />
          <Skeleton width="45%" height={13} />
        </div>
        <Skeleton width={44} height={44} radius={8} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
        <Skeleton width={52} height={52} radius={12} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
          <Skeleton width="35%" height={36} />
          <Skeleton width="50%" height={14} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 8 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} height={64} radius={8} />
        ))}
      </div>
    </div>
  );
}

export function HeadlineRowSkeleton() {
  return (
    <div aria-label="Loading headlines" aria-busy="true" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <Skeleton width={72} height={54} radius={8} style={{ flexShrink: 0 }} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <Skeleton width="90%" height={15} />
            <Skeleton width="70%" height={15} />
            <Skeleton width="40%" height={12} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function NewsCardSkeleton() {
  return (
    <div className="news-card" aria-hidden="true">
      <Skeleton height={180} radius={12} />
      <Skeleton width="40%" height={13} />
      <Skeleton width="95%" height={18} />
      <Skeleton width="80%" height={18} />
      <Skeleton width="100%" height={14} />
      <Skeleton width="65%" height={14} />
    </div>
  );
}
