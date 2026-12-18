import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Cpu,
  CircuitBoard,
  Monitor,
  HardDrive,
  MemoryStick,
  Zap,
  Box,
  Fan,
  CheckCircle2,
  AlertTriangle,
  ShoppingCart,
  Trash2,
  Sparkles,
  MessageCircle,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { formatPrice, getEffectivePrice } from '../utils/format'
import PageBanner from '../components/PageBanner'
import { swalConfirm } from '../utils/alerts'
import { usePageMeta } from '../utils/seo'

const BUILD_SLOTS = [
  { id: 'cpu', label: 'Processor (CPU)', required: true, icon: <Cpu size={18} /> },
  { id: 'motherboard', label: 'Motherboard', required: true, icon: <CircuitBoard size={18} /> },
  { id: 'gpu', label: 'Graphics Card (GPU)', required: false, icon: <Sparkles size={18} /> },
  { id: 'ram', label: 'Memory (RAM)', required: true, icon: <MemoryStick size={18} /> },
  { id: 'storage', label: 'NVMe SSD Storage', required: true, icon: <HardDrive size={18} /> },
  { id: 'psu', label: 'Power Supply (PSU)', required: true, icon: <Zap size={18} /> },
  { id: 'case', label: 'PC Case', required: false, icon: <Box size={18} /> },
  { id: 'cooler', label: 'CPU Cooler', required: false, icon: <Fan size={18} /> },
  { id: 'monitor', label: 'Monitor / LCD (Optional)', required: false, icon: <Monitor size={18} /> },
]

const PRESETS = [
  {
    name: '1080p RTX Value Rig',
    parts: {
      cpu: 'tg-cpu-006',
      motherboard: 'tg-mb-003',
      gpu: 'tg-gpu-002',
      ram: 'tg-ram-002',
      storage: 'tg-cpu-004',
      psu: 'tg-psu-002',
      case: 'tg-case-001',
      cooler: 'tg-cool-001',
      monitor: 'tg-mon-008',
    },
  },
  {
    name: '4K Enthusiast Gaming',
    parts: {
      cpu: 'tg-cpu-001',
      motherboard: 'tg-mb-001',
      gpu: 'tg-gpu-003',
      ram: 'tg-cpu-005',
      storage: 'tg-ssd-002',
      psu: 'tg-psu-001',
      case: 'tg-case-001',
      cooler: 'tg-cool-001',
      monitor: 'tg-mon-005',
    },
  },
  {
    name: 'Creator Workstation',
    parts: {
      cpu: 'tg-cpu-008',
      motherboard: 'tg-mb-004',
      gpu: 'tg-cpu-003',
      ram: 'tg-cpu-005',
      storage: 'tg-ssd-002',
      psu: 'tg-psu-001',
      case: 'tg-case-001',
      cooler: 'tg-cool-001',
      monitor: 'tg-mon-003',
    },
  },
]

export default function PCBuilderPage() {
  usePageMeta({
    title: 'Custom PC Builder Pakistan — Compatibility & Wattage Checker | TechGrid',
    description:
      'Build your custom gaming or workstation PC in Pakistan with live AM5/LGA1700 socket checks, PSU wattage calculator, and 1-click checkout.',
  })

  const navigate = useNavigate()
  const { products, currency, settings, addToCart, showToast } = useStore()
  const [selected, setSelected] = useState({})

  const partsBySlot = useMemo(() => {
    const map = {}
    BUILD_SLOTS.forEach((slot) => {
      map[slot.id] = products.filter((p) => p.pcPartType === slot.id && (p.stock ?? 0) > 0)
    })
    return map
  }, [products])

  const chosenParts = useMemo(() => {
    const out = {}
    Object.entries(selected).forEach(([slot, pid]) => {
      const found = products.find((p) => p.id === pid)
      if (found) out[slot] = found
    })
    return out
  }, [selected, products])

  const chosenList = Object.values(chosenParts)

  const analysis = useMemo(() => {
    const issues = []
    const cpu = chosenParts.cpu
    const mb = chosenParts.motherboard
    const ram = chosenParts.ram
    const psu = chosenParts.psu

    if (cpu && mb && cpu.socket && mb.socket && cpu.socket !== mb.socket) {
      issues.push(
        `Socket Mismatch: ${cpu.name} requires ${cpu.socket}, but ${mb.name} uses ${mb.socket}.`
      )
    }
    if (mb && ram && mb.ramType && ram.ramType && mb.ramType !== ram.ramType) {
      issues.push(`Memory Mismatch: Motherboard needs ${mb.ramType}, selected RAM is ${ram.ramType}.`)
    }

    const estimatedWatts =
      45 + chosenList.reduce((sum, p) => sum + (Number(p.tdpWatts) || 0), 0)
    const recommendedPsu = Math.ceil((estimatedWatts * 1.3) / 50) * 50

    if (psu && psu.psuWatts && psu.psuWatts < recommendedPsu) {
      issues.push(
        `Insufficient PSU: Estimated draw is ${estimatedWatts}W (recommended ${recommendedPsu}W+), but selected PSU is ${psu.psuWatts}W.`
      )
    }

    const totalPrice = chosenList.reduce((sum, p) => sum + getEffectivePrice(p), 0)

    return { issues, estimatedWatts, recommendedPsu, totalPrice }
  }, [chosenParts, chosenList])

  const handleApplyPreset = (preset) => {
    const valid = {}
    Object.entries(preset.parts).forEach(([slot, pid]) => {
      if (products.some((p) => p.id === pid)) valid[slot] = pid
    })
    setSelected(valid)
    showToast(`Loaded "${preset.name}" configuration!`, 'success')
  }

  const handleClear = async () => {
    const ok = await swalConfirm({
      title: 'Reset PC Build?',
      text: 'This will clear all currently selected PC components.',
      confirmText: 'Clear Build',
      danger: true,
    })
    if (ok) setSelected({})
  }

  const handleAddAllToCart = async () => {
    if (chosenList.length === 0) {
      showToast('Select at least one component first.', 'warning')
      return
    }
    if (analysis.issues.length > 0) {
      const proceed = await swalConfirm({
        title: 'Compatibility Warning Detected',
        text: `${analysis.issues[0]} Do you still want to add these components to your cart?`,
        confirmText: 'Add Anyway',
        icon: 'warning',
        danger: true,
      })
      if (!proceed) return
    }

    let addedCount = 0
    for (const part of chosenList) {
      const ok = addToCart(part, { quantity: 1, openDrawer: false })
      if (!ok) return // login modal opened
      addedCount++
    }
    if (addedCount > 0) {
      showToast(`Added ${addedCount} custom PC components to your cart!`, 'success')
      navigate('/cart')
    }
  }

  const whatsappText = encodeURIComponent(
    `Assalam-o-Alaikum TechGrid! I configured this Custom PC Build:\n` +
      chosenList.map((p) => `• ${p.name} (${formatPrice(getEffectivePrice(p), 'PKR')})`).join('\n') +
      `\nTotal: ${formatPrice(analysis.totalPrice, 'PKR')}\nPlease confirm assembly & availability!`
  )

  return (
    <div style={{ paddingBottom: 72 }}>
      <PageBanner
        preset="deals"
        badge="Smart Compatibility Engine"
        title="Custom PC Builder Pakistan"
        subtitle="Pick genuine Ryzen & Intel CPUs, RTX GPUs, DDR5 RAM & 80+ Gold PSUs with live socket & wattage checks."
        crumbs={[{ label: 'Custom PC Builder' }]}
      />

      <div className="tg-container" style={{ paddingTop: 38 }}>
        {/* 1-Click Starter Presets */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 26,
            padding: '16px 20px',
            background: '#f8f9fc',
            borderRadius: 8,
            border: '1px solid #e5e9f2',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#222' }}>Quick Presets:</span>
            {PRESETS.map((pr) => (
              <button
                key={pr.name}
                type="button"
                onClick={() => handleApplyPreset(pr)}
                className="tg-tag-pill"
                style={{ fontWeight: 600 }}
              >
                <Sparkles size={11} style={{ display: 'inline', marginRight: 5 }} />
                {pr.name}
              </button>
            ))}
          </div>

          {chosenList.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 12.5,
                fontWeight: 600,
                color: '#e65540',
              }}
            >
              <Trash2 size={14} /> Reset Build
            </button>
          )}
        </div>

        <div className="tg-builder-layout">
          {/* Left: Component Selectors */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
            {BUILD_SLOTS.map((slot) => {
              const options = partsBySlot[slot.id] || []
              const current = chosenParts[slot.id]
              const cpuSocket = chosenParts.cpu?.socket

              return (
                <div
                  key={slot.id}
                  className="tg-admin-card"
                  style={{
                    padding: '16px 20px',
                    borderLeft: current ? '3px solid #717fe0' : '3px solid #e2e8f0',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      marginBottom: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontWeight: 700, color: '#222', fontSize: 14.5 }}>
                      <span style={{ color: '#717fe0' }}>{slot.icon}</span>
                      <span>{slot.label}</span>
                      {slot.required && (
                        <span style={{ fontSize: 10.5, color: '#64748b', fontWeight: 500 }}>(Core)</span>
                      )}
                    </div>
                    {current && (
                      <span style={{ fontSize: 14, fontWeight: 700, color: '#717fe0' }}>
                        {formatPrice(getEffectivePrice(current), currency, settings.usdRate)}
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    {current && (
                      <img
                        src={current.image}
                        alt={current.name}
                        style={{ width: 46, height: 46, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
                      />
                    )}
                    <select
                      className="tg-select"
                      value={selected[slot.id] || ''}
                      onChange={(e) =>
                        setSelected((prev) => ({ ...prev, [slot.id]: e.target.value }))
                      }
                    >
                      <option value="">-- Select {slot.label} ({options.length} in stock) --</option>
                      {options.map((opt) => {
                        const socketMismatch =
                          slot.id === 'motherboard' && cpuSocket && opt.socket && opt.socket !== cpuSocket
                        return (
                          <option key={opt.id} value={opt.id}>
                            {opt.name} — {formatPrice(getEffectivePrice(opt), currency, settings.usdRate)}
                            {opt.socket ? ` [${opt.socket}]` : ''}
                            {opt.psuWatts ? ` [${opt.psuWatts}W]` : ''}
                            {socketMismatch ? ' ⚠ Incompatible Socket' : ''}
                          </option>
                        )
                      })}
                    </select>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Right: Sticky Build Summary & Wattage Meter */}
          <div className="tg-admin-card tg-pad-responsive tg-sticky-desktop">
            <h3 style={{ fontSize: 19, fontWeight: 700, color: '#222', marginBottom: 16 }}>
              Your Custom Rig Summary
            </h3>

            {/* Live Compatibility Status */}
            {chosenList.length === 0 ? (
              <div
                style={{
                  padding: 14,
                  borderRadius: 8,
                  background: '#f8fafc',
                  fontSize: 13,
                  color: '#64748b',
                  marginBottom: 18,
                }}
              >
                Select components or click a Quick Preset above to inspect compatibility and live wattage.
              </div>
            ) : analysis.issues.length === 0 ? (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 8,
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  color: '#166534',
                  fontSize: 13,
                  fontWeight: 600,
                  marginBottom: 18,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <CheckCircle2 size={18} />
                All {chosenList.length} Selected Parts Are 100% Compatible!
              </div>
            ) : (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 8,
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#b91c1c',
                  fontSize: 12.5,
                  marginBottom: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                {analysis.issues.map((msg, i) => (
                  <div key={i} style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
                    <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{msg}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Estimated Wattage Box */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 10,
                marginBottom: 18,
              }}
            >
              <div style={{ padding: 12, borderRadius: 8, background: '#f8f9fc', border: '1px solid #e5e9f2' }}>
                <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase' }}>Est. Power Draw</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#222' }}>
                  {chosenList.length ? `${analysis.estimatedWatts}W` : '0W'}
                </div>
              </div>
              <div style={{ padding: 12, borderRadius: 8, background: '#f8f9fc', border: '1px solid #e5e9f2' }}>
                <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase' }}>Recommended PSU</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#717fe0' }}>
                  {chosenList.length ? `${analysis.recommendedPsu}W+` : '—'}
                </div>
              </div>
            </div>

            {/* Selected Items Breakdown */}
            {chosenList.length > 0 && (
              <div style={{ maxHeight: 230, overflowY: 'auto', marginBottom: 16, borderTop: '1px solid #f1f5f9', paddingTop: 12 }}>
                {chosenList.map((p) => (
                  <div
                    key={p.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 10,
                      fontSize: 12.5,
                      marginBottom: 8,
                    }}
                  >
                    <span style={{ color: '#475569', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.name}
                    </span>
                    <strong style={{ color: '#222', whiteSpace: 'nowrap' }}>
                      {formatPrice(getEffectivePrice(p), currency, settings.usdRate)}
                    </strong>
                  </div>
                ))}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 20,
                fontWeight: 800,
                color: '#222',
                borderTop: '2px solid #222',
                paddingTop: 14,
                marginBottom: 20,
              }}
            >
              <span>Build Total</span>
              <span>{formatPrice(analysis.totalPrice, currency, settings.usdRate)}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                disabled={chosenList.length === 0}
                onClick={handleAddAllToCart}
                className="coza-btn coza-btn-primary"
                style={{ width: '100%' }}
              >
                <ShoppingCart size={16} /> Add Full Build to Cart
              </button>

              {chosenList.length > 0 && (
                <a
                  href={`https://wa.me/923008429100?text=${whatsappText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="coza-btn coza-btn-dark coza-btn-sm"
                  style={{ width: '100%', background: '#16a34a' }}
                >
                  <MessageCircle size={16} /> WhatsApp Build Quote &amp; Assembly
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
