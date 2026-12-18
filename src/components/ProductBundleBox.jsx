import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, ShoppingCart, PackagePlus } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { formatPrice, getEffectivePrice } from '../utils/format'

export default function ProductBundleBox({ product }) {
  const { products, currency, settings, addToCart, showToast } = useStore()

  const companions = useMemo(() => {
    if (!product) return []
    const picks = []
    const findInStock = (predicate) =>
      products.find(
        (p) => p.id !== product.id && (p.stock ?? 0) > 0 && !picks.some((x) => x.id === p.id) && predicate(p)
      )

    if (product.category === 'laptops') {
      const m = findInStock((p) => p.id === 'tg-acc-007' || p.id === 'tg-acc-001' || p.category === 'accessories')
      const p2 = findInStock((p) => p.id === 'tg-acc-009' || p.id === 'tg-acc-004' || p.category === 'accessories')
      if (m) picks.push(m)
      if (p2) picks.push(p2)
    } else if (product.category === 'mobiles') {
      const c = findInStock((p) => p.id === 'tg-acc-009' || p.id === 'tg-acc-004')
      const a = findInStock((p) => p.id === 'tg-acc-006' || p.id === 'tg-acc-003')
      if (c) picks.push(c)
      if (a) picks.push(a)
    } else if (product.category === 'components') {
      const r = findInStock((p) => p.pcPartType === 'ram' || p.id === 'tg-cpu-005')
      const s = findInStock((p) => p.pcPartType === 'storage' || p.id === 'tg-cpu-004')
      if (r) picks.push(r)
      if (s) picks.push(s)
    } else {
      const a1 = findInStock((p) => p.category === 'accessories')
      const a2 = findInStock((p) => p.category === 'accessories')
      if (a1) picks.push(a1)
      if (a2) picks.push(a2)
    }
    return picks
  }, [product, products])

  const [checkedIds, setCheckedIds] = useState(() => companions.map((c) => c.id))

  if (!product || (product.stock ?? 0) <= 0 || companions.length === 0) return null

  const activeItems = [product, ...companions.filter((c) => checkedIds.includes(c.id))]
  const rawTotal = activeItems.reduce((sum, item) => sum + getEffectivePrice(item), 0)
  const bundleBonus = activeItems.length > 1 ? Math.round(rawTotal * 0.05) : 0
  const bundleFinal = rawTotal - bundleBonus

  const toggleItem = (id) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleAddBundle = () => {
    let added = 0
    for (const item of activeItems) {
      const ok = addToCart(item, { quantity: 1, openDrawer: false })
      if (!ok) return
      added++
    }
    if (added > 0) {
      showToast(`Added ${added}-item TechGrid bundle to your cart!`, 'success')
    }
  }

  return (
    <section
      style={{
        marginTop: 48,
        border: '1px solid #e6e8f0',
        borderRadius: 8,
        padding: '26px 28px',
        background: '#fafbff',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <PackagePlus size={20} color="#717fe0" />
          <h3 style={{ fontSize: 18, fontWeight: 700, color: '#222' }}>
            Frequently Bought Together
          </h3>
        </div>
        {bundleBonus > 0 && (
          <span
            style={{
              background: '#dcfce7',
              color: '#15803d',
              fontSize: 12,
              fontWeight: 700,
              padding: '3px 12px',
              borderRadius: 14,
            }}
          >
            Bundle Deal: Est. 5% Savings ({formatPrice(bundleBonus, currency, settings.usdRate)})
          </span>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 24,
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14 }}>
          {activeItems.map((item, idx) => (
            <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {idx > 0 && <Plus size={18} color="#94a3b8" />}
              <Link
                to={`/product/${item.id}`}
                style={{
                  width: 96,
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 6,
                  padding: 6,
                  textAlign: 'center',
                }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ width: '100%', height: 74, objectFit: 'cover', borderRadius: 4, marginBottom: 4 }}
                />
                <div style={{ fontSize: 11, fontWeight: 700, color: '#222' }}>
                  {formatPrice(getEffectivePrice(item), currency, settings.usdRate)}
                </div>
              </Link>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#222', fontWeight: 600 }}>
            <input type="checkbox" checked readOnly />
            This item: {product.name}
          </label>
          {companions.map((c) => (
            <label
              key={c.id}
              style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#475569', cursor: 'pointer' }}
            >
              <input
                type="checkbox"
                checked={checkedIds.includes(c.id)}
                onChange={() => toggleItem(c.id)}
              />
              <span>
                {c.name} — <strong>{formatPrice(getEffectivePrice(c), currency, settings.usdRate)}</strong>
              </span>
            </label>
          ))}

          <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14 }}>
            <div>
              <div style={{ fontSize: 11.5, color: '#64748b' }}>Bundle Total ({activeItems.length} items)</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#222' }}>
                {formatPrice(bundleFinal, currency, settings.usdRate)}
              </div>
            </div>
            <button type="button" onClick={handleAddBundle} className="coza-btn coza-btn-primary coza-btn-sm">
              <ShoppingCart size={15} /> Add {activeItems.length} Items to Cart
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
