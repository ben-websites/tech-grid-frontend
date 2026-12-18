export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="tg-products-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="tg-skeleton-card">
          <div className="tg-skeleton-box" style={{ aspectRatio: '4 / 4.2', marginBottom: 14 }} />
          <div className="tg-skeleton-box" style={{ height: 12, width: '40%', marginBottom: 8 }} />
          <div className="tg-skeleton-box" style={{ height: 16, width: '88%', marginBottom: 8 }} />
          <div className="tg-skeleton-box" style={{ height: 16, width: '52%' }} />
        </div>
      ))}
    </div>
  )
}

export function PageLoadingFallback() {
  return (
    <div className="tg-container" style={{ padding: '72px 20px' }}>
      <div className="tg-skeleton-box" style={{ height: 40, width: 280, margin: '0 auto 32px' }} />
      <ProductGridSkeleton count={4} />
    </div>
  )
}
