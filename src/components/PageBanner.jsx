import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

const BANNER_PRESETS = {
  shop: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1800&q=85',
  deals: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=1800&q=85',
  cart: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1800&q=85',
  checkout: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1800&q=85',
  orders: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1800&q=85',
  track: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1800&q=85',
  faq: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1800&q=85',
  about: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1800&q=85',
  contact: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1800&q=85',
  compare: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1800&q=85',
  profile: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1800&q=85',
}

export default function PageBanner({
  title,
  subtitle = '',
  preset = 'shop',
  badge = '',
  crumbs = [],
}) {
  const bg = BANNER_PRESETS[preset] || BANNER_PRESETS.shop

  return (
    <section
      className="tg-page-banner tg-banner-rich"
      style={{ backgroundImage: `url(${bg})` }}
    >
      <div className="tg-banner-overlay" />
      <div className="tg-banner-grid-fx" />
      <div className="tg-container tg-banner-inner">
        {crumbs.length > 0 && (
          <nav className="tg-banner-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            {crumbs.map((c, idx) => (
              <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <ChevronRight size={13} />
                {c.to ? <Link to={c.to}>{c.label}</Link> : <span>{c.label}</span>}
              </span>
            ))}
          </nav>
        )}

        {badge && <span className="tg-banner-pill">{badge}</span>}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </section>
  )
}
