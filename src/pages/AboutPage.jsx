import { Link } from 'react-router-dom'
import { ShieldCheck, Globe, Cpu, Award } from 'lucide-react'
import Reveal from '../components/Reveal'
import PageBanner from '../components/PageBanner'

export default function AboutPage() {
  return (
    <div>
      <PageBanner
        preset="about"
        badge="Pakistan's Tech Hub"
        title="About TechGrid"
        subtitle="Authentic sealed laptops, PTA-approved flagships, gaming monitors & PC hardware backed by local & worldwide logistics."
        crumbs={[{ label: 'About Us' }]}
      />

      <section className="tg-container" style={{ padding: '72px 20px' }}>
        <div className="tg-about-story-grid">
          <div>
            <h2 style={{ fontSize: 28, fontWeight: 700, color: '#222', marginBottom: 18 }}>
              Our Story
            </h2>
            <p style={{ fontSize: 14.5, color: '#666', marginBottom: 16 }}>
              Founded with a mission to bring transparent pricing, sealed box authenticity, and
              modern ecommerce standards to Pakistan&apos;s computer &amp; mobile market,{' '}
              <strong>TechGrid</strong> connects tech enthusiasts, developers, gamers, and
              businesses directly with verified hardware.
            </p>
            <p style={{ fontSize: 14.5, color: '#666', marginBottom: 16 }}>
              From flagship MacBooks and RTX gaming laptops to official PTA-approved smartphones,
              high-refresh gaming LCDs, Ryzen &amp; Intel CPUs, and load-shedding essential power
              gear — every product in our Pakistan warehouses is tested, warranted, and ready for
              same-day dispatch.
            </p>
            <p style={{ fontSize: 14.5, color: '#666' }}>
              Have family or clients overseas? TechGrid also offers fully insured{' '}
              <strong>DHL &amp; FedEx Worldwide Express Shipping</strong> outside Pakistan to UAE,
              Saudi Arabia, UK, USA, Canada, Germany, and Australia.
            </p>
          </div>

          <div
            style={{
              border: '3px solid #d9d9d9',
              padding: 16,
              borderRadius: 4,
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=1000&q=80"
              alt="TechGrid Hardware Showroom"
              style={{ width: '100%', borderRadius: 2, objectFit: 'cover', aspectRatio: '4/3' }}
            />
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 24,
            marginBottom: 56,
          }}
        >
          {[
            { icon: <ShieldCheck size={28} color="#717fe0" />, stat: '100%', label: 'Genuine Sealed & PTA Stock' },
            { icon: <Cpu size={28} color="#717fe0" />, stat: '100+', label: 'Pakistan Cities Served via COD' },
            { icon: <Globe size={28} color="#717fe0" />, stat: '25+', label: 'Countries via DHL Express' },
            { icon: <Award size={28} color="#717fe0" />, stat: '24/7', label: 'Live Order Tracking & Support' },
          ].map((item, idx) => (
            <Reveal key={item.label} variant="fade-up" delay={idx * 90}>
              <div
                style={{
                  border: '1px solid #e6e6e6',
                  borderRadius: 6,
                  padding: 26,
                  textAlign: 'center',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                  {item.icon}
                </div>
                <div style={{ fontSize: 30, fontWeight: 700, color: '#222' }}>{item.stat}</div>
                <div style={{ fontSize: 13, color: '#777', marginTop: 4 }}>{item.label}</div>
              </div>
            </Reveal>
          ))}
        </div>

        <div style={{ textAlign: 'center' }}>
          <Link to="/shop" className="coza-btn coza-btn-primary">
            Explore TechGrid Store
          </Link>
        </div>
      </section>
    </div>
  )
}
