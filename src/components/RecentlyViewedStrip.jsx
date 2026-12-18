import { useMemo } from 'react'
import { Clock } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import ProductCard from './ProductCard'
import Reveal from './Reveal'

export default function RecentlyViewedStrip({ excludeId = '' }) {
  const { recentlyViewedIds, products } = useStore()

  const items = useMemo(() => {
    return recentlyViewedIds
      .filter((id) => id !== excludeId)
      .map((id) => products.find((p) => p.id === id))
      .filter(Boolean)
      .slice(0, 4)
  }, [recentlyViewedIds, products, excludeId])

  if (items.length === 0) return null

  return (
    <section style={{ padding: '44px 0 24px', borderTop: '1px solid #f0f0f0' }}>
      <div className="tg-container">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
          <Clock size={19} color="#717fe0" />
          <h3 style={{ fontSize: 22, fontWeight: 700, textTransform: 'uppercase', color: '#222' }}>
            Recently Viewed
          </h3>
        </div>
        <div className="tg-products-grid">
          {items.map((p, idx) => (
            <Reveal key={p.id} variant="fade-up" delay={idx * 70}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
