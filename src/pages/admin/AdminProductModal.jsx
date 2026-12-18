import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { X, Upload, ImagePlus, Trash2, Flame, Loader2 } from 'lucide-react'
import { CATEGORIES } from '../../data/pakistanProducts'
import { uploadImageToCloudinary } from '../../services/cloudinary'
import { formatPrice } from '../../utils/format'

function specsToText(specs) {
  if (!specs || typeof specs !== 'object') return ''
  return Object.entries(specs)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')
}

function textToSpecs(text) {
  const out = {}
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .forEach((line) => {
      const idx = line.indexOf(':')
      if (idx > 0) {
        out[line.slice(0, idx).trim()] = line.slice(idx + 1).trim()
      }
    })
  return out
}

export default function AdminProductModal({ product, onClose, onSave }) {
  const isEdit = Boolean(product?.id)

  const [name, setName] = useState(product?.name || '')
  const [brand, setBrand] = useState(product?.brand || '')
  const [sku, setSku] = useState(product?.sku || `TG-${Math.floor(1000 + Math.random() * 9000)}`)
  const [category, setCategory] = useState(product?.category || 'laptops')
  const [price, setPrice] = useState(product?.price ?? 85000)
  const [stock, setStock] = useState(product?.stock ?? 10)
  const [onSale, setOnSale] = useState(Boolean(product?.onSale))
  const [discountPercent, setDiscountPercent] = useState(product?.discountPercent ?? 0)
  const [warranty, setWarranty] = useState(product?.warranty || '1 Year Official Pakistan Warranty')
  const [ptaApproved, setPtaApproved] = useState(Boolean(product?.ptaApproved))
  const [internationalShipping, setInternationalShipping] = useState(
    product?.internationalShipping ?? true
  )
  const [featured, setFeatured] = useState(Boolean(product?.featured))
  const [isNew, setIsNew] = useState(product?.isNew ?? true)

  const [colorsText, setColorsText] = useState((product?.colors || ['Black', 'Silver']).join(', '))
  const [variantsText, setVariantsText] = useState(
    (product?.variants || ['Standard Edition']).join(', ')
  )
  const [tagsText, setTagsText] = useState((product?.tags || ['TechGrid', 'Pakistan']).join(', '))
  const [description, setDescription] = useState(product?.description || '')
  const [specsText, setSpecsText] = useState(specsToText(product?.specs))

  const [images, setImages] = useState(
    product?.images?.length ? product.images : product?.image ? [product.image] : []
  )
  const [manualImgUrl, setManualImgUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const computedSalePrice =
    onSale && Number(discountPercent) > 0
      ? Math.round(Number(price || 0) * (1 - Number(discountPercent) / 100))
      : Number(price || 0)

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    setUploading(true)
    setUploadError('')
    try {
      const uploadedUrls = []
      for (const file of files) {
        const res = await uploadImageToCloudinary(file, 'techgrid/products')
        uploadedUrls.push(res.url)
      }
      setImages((prev) => [...prev, ...uploadedUrls])
    } catch (err) {
      setUploadError(err.message || 'Image upload failed. Please try again.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const addManualUrl = () => {
    const u = manualImgUrl.trim()
    if (!u) return
    setImages((prev) => [...prev, u])
    setManualImgUrl('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim() || !brand.trim()) return
    const finalImages =
      images.length > 0
        ? images
        : [
            'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
          ]

    setSaving(true)
    await onSave({
      ...product,
      name: name.trim(),
      brand: brand.trim(),
      sku: sku.trim(),
      category,
      price: Number(price) || 0,
      stock: Number(stock) || 0,
      onSale: Boolean(onSale && Number(discountPercent) > 0),
      discountPercent: onSale ? Number(discountPercent) || 0 : 0,
      warranty: warranty.trim(),
      ptaApproved,
      inPakistanStock: true,
      internationalShipping,
      featured,
      isNew,
      colors: colorsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      variants: variantsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      tags: tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      description: description.trim(),
      specs: textToSpecs(specsText),
      image: finalImages[0],
      images: finalImages,
      rating: product?.rating || 4.8,
      reviewCount: product?.reviewCount || 0,
    })
    setSaving(false)
    onClose()
  }

  return createPortal(
    <div className="tg-backdrop" data-lenis-prevent onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        className="tg-admin-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fixed Modal Header */}
        <div className="tg-admin-modal-head">
          <div>
            <h3 style={{ fontSize: 19, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>
              {isEdit ? 'Edit Tech Product' : 'Add New Tech Product'}
            </h3>
            <p style={{ fontSize: 12.5, color: '#64748b' }}>
              Configure product details, pricing, stock levels, and media gallery for TechGrid.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: '#f1f5f9',
              color: '#334155',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div
          className="tg-admin-modal-body"
          data-lenis-prevent
          style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          {/* Cloudinary Image Upload Zone */}
          <div
            style={{
              border: '1.5px dashed #cbd5e1',
              borderRadius: 8,
              padding: 16,
              background: '#f8fafc',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', display: 'flex', alignItems: 'center', gap: 6 }}>
                <ImagePlus size={16} color="#717fe0" />
                Product Media Gallery
              </span>

              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  padding: '7px 14px',
                  borderRadius: 6,
                  background: '#717fe0',
                  color: '#fff',
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: uploading ? 'wait' : 'pointer',
                }}
              >
                {uploading ? <Loader2 size={14} className="spin" /> : <Upload size={14} />}
                {uploading ? 'Uploading Images...' : 'Upload Images'}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  disabled={uploading}
                  onChange={handleFileUpload}
                />
              </label>
            </div>

            {uploadError && (
              <div style={{ fontSize: 12, color: '#e65540', marginBottom: 10 }}>{uploadError}</div>
            )}

            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input
                className="tg-input"
                style={{ fontSize: 12.5, padding: '8px 12px' }}
                placeholder="Or paste a direct image URL..."
                value={manualImgUrl}
                onChange={(e) => setManualImgUrl(e.target.value)}
              />
              <button
                type="button"
                onClick={addManualUrl}
                style={{
                  padding: '0 16px',
                  borderRadius: 4,
                  background: '#222',
                  color: '#fff',
                  fontSize: 12.5,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                }}
              >
                Add URL
              </button>
            </div>

            {images.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {images.map((url, i) => (
                  <div
                    key={i}
                    style={{
                      position: 'relative',
                      width: 78,
                      height: 78,
                      borderRadius: 6,
                      overflow: 'hidden',
                      border: i === 0 ? '2px solid #717fe0' : '1px solid #cbd5e1',
                    }}
                  >
                    <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    {i === 0 && (
                      <span
                        style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          background: 'rgba(113,127,224,0.9)',
                          color: '#fff',
                          fontSize: 9,
                          textAlign: 'center',
                          fontWeight: 700,
                        }}
                      >
                        MAIN
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                      style={{
                        position: 'absolute',
                        top: 3,
                        right: 3,
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: 'rgba(0,0,0,0.68)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Basic Details */}
          <div className="tg-modal-form-grid">
            <div className="tg-span-2-desktop">
              <label className="tg-label">Product Name *</label>
              <input
                className="tg-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. HP Victus 15 RTX 4050 Gaming Laptop"
                required
              />
            </div>

            <div>
              <label className="tg-label">Brand *</label>
              <input
                className="tg-input"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Apple, Samsung, ASUS, HP..."
                required
              />
            </div>

            <div>
              <label className="tg-label">Category *</label>
              <select className="tg-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="tg-label">SKU</label>
              <input className="tg-input" value={sku} onChange={(e) => setSku(e.target.value)} />
            </div>

            <div>
              <label className="tg-label">Original Price (PKR) *</label>
              <input
                className="tg-input"
                type="number"
                min={100}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="tg-label">Stock Qty *</label>
              <input
                className="tg-input"
                type="number"
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="tg-label">Warranty</label>
              <input
                className="tg-input"
                value={warranty}
                onChange={(e) => setWarranty(e.target.value)}
              />
            </div>
          </div>

          {/* Flash Sale Price Drop Box */}
          <div
            style={{
              background: onSale ? '#fff5f4' : '#f8fafc',
              border: onSale ? '1px solid #fecaca' : '1px solid #e2e8f0',
              borderRadius: 8,
              padding: 16,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14, color: '#222', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={onSale}
                  onChange={(e) => {
                    setOnSale(e.target.checked)
                    if (e.target.checked && Number(discountPercent) === 0) setDiscountPercent(50)
                  }}
                />
                <Flame size={16} color="#e65540" />
                Put This Product on Flash Sale (Price Drop)
              </label>

              {onSale && (
                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#e65540' }}>
                  Live Sale Price: {formatPrice(computedSalePrice, 'PKR')}
                </div>
              )}
            </div>

            {onSale && (
              <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 12.5, color: '#555' }}>Quick Discount:</span>
                {[20, 30, 50, 60, 70].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setDiscountPercent(pct)}
                    style={{
                      padding: '4px 12px',
                      borderRadius: 14,
                      fontSize: 12,
                      fontWeight: 700,
                      background: Number(discountPercent) === pct ? '#e65540' : '#ffffff',
                      color: Number(discountPercent) === pct ? '#ffffff' : '#e65540',
                      border: '1px solid #e65540',
                    }}
                  >
                    {pct}% OFF
                  </button>
                ))}
                <input
                  type="number"
                  min={5}
                  max={85}
                  className="tg-input"
                  style={{ width: 90, padding: '5px 10px' }}
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(e.target.value)}
                />
                <span style={{ fontSize: 12, color: '#666' }}>% off</span>
              </div>
            )}
          </div>

          {/* Attributes & Toggles */}
          <div className="tg-modal-form-grid">
            <div>
              <label className="tg-label">Colors (comma separated)</label>
              <input className="tg-input" value={colorsText} onChange={(e) => setColorsText(e.target.value)} />
            </div>
            <div>
              <label className="tg-label">Variants / Storage (comma separated)</label>
              <input className="tg-input" value={variantsText} onChange={(e) => setVariantsText(e.target.value)} />
            </div>
            <div>
              <label className="tg-label">Tags (comma separated)</label>
              <input className="tg-input" value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, fontSize: 13 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={ptaApproved} onChange={(e) => setPtaApproved(e.target.checked)} />
              PTA Approved
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={internationalShipping}
                onChange={(e) => setInternationalShipping(e.target.checked)}
              />
              International Shipping Available
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
              Featured Product
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={isNew} onChange={(e) => setIsNew(e.target.checked)} />
              New Arrival Badge
            </label>
          </div>

          <div className="tg-modal-two-col">
            <div>
              <label className="tg-label">Description</label>
              <textarea
                className="tg-textarea"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write authentic Pakistan product overview..."
              />
            </div>
            <div>
              <label className="tg-label">Technical Specs (one per line as Key: Value)</label>
              <textarea
                className="tg-textarea"
                rows={4}
                value={specsText}
                onChange={(e) => setSpecsText(e.target.value)}
                placeholder={'Processor: Core i7 13th Gen\nRAM: 16GB DDR5\nDisplay: 15.6" 144Hz IPS'}
              />
            </div>
          </div>
        </div>

        {/* Fixed Sticky Modal Footer */}
        <div className="tg-admin-modal-foot">
          <button type="button" className="coza-btn coza-btn-light coza-btn-sm" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" disabled={saving || uploading} className="coza-btn coza-btn-primary coza-btn-sm">
            {saving ? 'Saving Product...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>,
    document.body
  )
}
