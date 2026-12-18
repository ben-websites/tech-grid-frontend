export default function TGLogo({ light = false, size = 'md' }) {
  const isSm = size === 'sm'
  const color = light ? '#ffffff' : '#222222'

  return (
    <span
      className={`tg-brand-logo ${light ? 'is-light' : ''} ${isSm ? 'is-sm' : ''}`}
      style={{
        color,
        fontFamily: 'var(--font-logo)',
        fontSize: isSm ? 19 : 23,
        lineHeight: 1,
        letterSpacing: '1.2px',
        display: 'inline-flex',
        alignItems: 'baseline',
        gap: isSm ? 6 : 8,
        userSelect: 'none',
      }}
    >
      <strong style={{ fontWeight: 800, letterSpacing: '0.4px' }}>TG</strong>
      <span style={{ fontWeight: 300, letterSpacing: '2px' }}>TECHGRID</span>
    </span>
  )
}
