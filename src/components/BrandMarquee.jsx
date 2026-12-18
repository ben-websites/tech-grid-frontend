import { useNavigate } from 'react-router-dom'

const BRANDS = [
  'Apple',
  'Samsung',
  'ASUS',
  'HP',
  'Lenovo',
  'Dell',
  'NVIDIA',
  'AMD',
  'Intel',
  'MSI',
  'Logitech',
  'Sony',
  'Corsair',
  'Xiaomi',
  'Anker',
  'Razer',
  'LG',
  'Gigabyte',
  'Keychron',
  'OnePlus',
]

export default function BrandMarquee() {
  const navigate = useNavigate()
  const doubled = [...BRANDS, ...BRANDS]

  return (
    <section
      aria-label="Official Tech Brands"
      style={{
        borderTop: '1px solid #ececec',
        borderBottom: '1px solid #ececec',
        background: '#ffffff',
        padding: '26px 0',
        overflow: 'hidden',
      }}
    >
      <div className="tg-container" style={{ marginBottom: 14, textAlign: 'center' }}>
        <span
          style={{
            fontSize: 11.5,
            fontWeight: 700,
            letterSpacing: 1.6,
            textTransform: 'uppercase',
            color: '#94a3b8',
          }}
        >
          Authorized &amp; Genuine Hardware Brands in Pakistan
        </span>
      </div>

      <div className="tg-marquee-wrap">
        <div className="tg-marquee-track">
          {doubled.map((brand, idx) => (
            <button
              key={`${brand}-${idx}`}
              type="button"
              className="tg-brand-chip"
              onClick={() => navigate(`/shop?brand=${encodeURIComponent(brand)}`)}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
