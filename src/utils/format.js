export const DEFAULT_USD_RATE = 278

export function getEffectivePrice(product) {
  if (!product) return 0
  const base = Number(product.price) || 0
  const discount = product.onSale ? Math.min(90, Math.max(0, Number(product.discountPercent) || 0)) : 0
  if (discount <= 0) return base
  return Math.round(base * (1 - discount / 100))
}

export function formatPrice(amountPKR, currency = 'PKR', usdRate = DEFAULT_USD_RATE) {
  const value = Number(amountPKR) || 0
  if (currency === 'USD') {
    const usd = value / (usdRate || DEFAULT_USD_RATE)
    return `$${usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }
  return `Rs. ${Math.round(value).toLocaleString('en-PK')}`
}

export function generateOrderId() {
  const year = new Date().getFullYear()
  const rand = Math.floor(10000 + Math.random() * 90000)
  return `TG-${year}-${rand}`
}

export function formatDate(dateVal) {
  if (!dateVal) return '—'
  const d = typeof dateVal?.toDate === 'function' ? dateVal.toDate() : new Date(dateVal)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(dateVal) {
  if (!dateVal) return '—'
  const d = typeof dateVal?.toDate === 'function' ? dateVal.toDate() : new Date(dateVal)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
