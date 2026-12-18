import { useMemo, useState, useEffect } from 'react'
import { SlidersHorizontal, Search, X, Flame, RotateCcw } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { CATEGORIES } from '../data/pakistanProducts'
import { getEffectivePrice } from '../utils/format'
import ProductCard from './ProductCard'
import Reveal from './Reveal'

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-35k', label: 'Under Rs. 35,000', min: 0, max: 35000 },
  { id: '35k-100k', label: 'Rs. 35,000 – 100,000', min: 35000, max: 100000 },
  { id: '100k-250k', label: 'Rs. 100,000 – 250,000', min: 100000, max: 250000 },
  { id: '250k-400k', label: 'Rs. 250,000 – 400,000', min: 250000, max: 400000 },
  { id: '400k-plus', label: 'Rs. 400,000+', min: 400000, max: Infinity },
]

const SORT_OPTIONS = [
  { id: 'default', label: 'Default' },
  { id: 'popularity', label: 'Popularity' },
  { id: 'rating', label: 'Average Rating' },
  { id: 'newest', label: 'Newness' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'discount', label: 'Biggest Sale Discount' },
]

export default function ProductCatalogSection({
  title = 'Product Overview',
  initialCategory = 'all',
  initialBrand = 'all',
  initialQuery = '',
  initialSaleOnly = false,
  initialWishlistOnly = false,
  initialLimit = 12,
  showTitle = true,
}) {
  const { products, wishlist } = useStore()

  const [category, setCategory] = useState(initialCategory)
  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [sortBy, setSortBy] = useState('default')
  const [priceRange, setPriceRange] = useState('all')
  const [brand, setBrand] = useState(initialBrand)
  const [selectedTag, setSelectedTag] = useState('')
  const [saleOnly, setSaleOnly] = useState(initialSaleOnly)
  const [ptaOnly, setPtaOnly] = useState(false)
  const [wishlistOnly, setWishlistOnly] = useState(initialWishlistOnly)
  const [showFilter, setShowFilter] = useState(false)
  const [showSearch, setShowSearch] = useState(Boolean(initialQuery))
  const [visibleCount, setVisibleCount] = useState(initialLimit)

  useEffect(() => {
    setCategory(initialCategory || 'all')
  }, [initialCategory])

  useEffect(() => {
    setBrand(initialBrand || 'all')
  }, [initialBrand])

  useEffect(() => {
    setSearchQuery(initialQuery || '')
    if (initialQuery) setShowSearch(true)
  }, [initialQuery])

  useEffect(() => {
    setSaleOnly(Boolean(initialSaleOnly))
  }, [initialSaleOnly])

  useEffect(() => {
    setWishlistOnly(Boolean(initialWishlistOnly))
  }, [initialWishlistOnly])

  const allBrands = useMemo(() => {
    return ['all', ...Array.from(new Set(products.map((p) => p.brand).filter(Boolean))).sort()]
  }, [products])

  const allTags = useMemo(() => {
    const set = new Set()
    products.forEach((p) => (p.tags || []).forEach((t) => set.add(t)))
    return Array.from(set).slice(0, 12)
  }, [products])

  const saleCount = useMemo(
    () => products.filter((p) => p.onSale && p.discountPercent > 0).length,
    [products]
  )

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const rangeObj = PRICE_RANGES.find((r) => r.id === priceRange) || PRICE_RANGES[0]

    let list = products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false
      if (saleOnly && !(p.onSale && p.discountPercent > 0)) return false
      if (ptaOnly && !p.ptaApproved) return false
      if (wishlistOnly && !wishlist.includes(p.id)) return false
      if (brand !== 'all' && p.brand !== brand) return false
      if (selectedTag && !(p.tags || []).includes(selectedTag)) return false

      const effPrice = getEffectivePrice(p)
      if (effPrice < rangeObj.min || effPrice > rangeObj.max) return false

      if (q) {
        const specsStr = p.specs ? Object.values(p.specs).join(' ') : ''
        const blob = [
          p.name,
          p.brand,
          p.category,
          p.sku,
          p.description,
          ...(p.tags || []),
          ...(p.colors || []),
          ...(p.variants || []),
          specsStr,
        ]
          .join(' ')
          .toLowerCase()
        if (!blob.includes(q)) return false
      }

      return true
    })

    list = [...list]
    if (sortBy === 'popularity') list.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0))
    if (sortBy === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0))
    if (sortBy === 'newest')
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    if (sortBy === 'price-asc') list.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b))
    if (sortBy === 'price-desc') list.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a))
    if (sortBy === 'discount')
      list.sort(
        (a, b) =>
          (b.onSale ? b.discountPercent || 0 : 0) - (a.onSale ? a.discountPercent || 0 : 0)
      )

    return list
  }, [
    products,
    category,
    searchQuery,
    sortBy,
    priceRange,
    brand,
    selectedTag,
    saleOnly,
    ptaOnly,
    wishlistOnly,
    wishlist,
  ])

  const hasActiveFilters =
    category !== 'all' ||
    Boolean(searchQuery) ||
    sortBy !== 'default' ||
    priceRange !== 'all' ||
    brand !== 'all' ||
    Boolean(selectedTag) ||
    saleOnly ||
    ptaOnly ||
    wishlistOnly

  const resetFilters = () => {
    setCategory('all')
    setSearchQuery('')
    setSortBy('default')
    setPriceRange('all')
    setBrand('all')
    setSelectedTag('')
    setSaleOnly(false)
    setPtaOnly(false)
    setWishlistOnly(false)
  }

  return (
    <section style={{ padding: '42px 0 60px' }}>
      <div className="tg-container">
        {showTitle && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 12 }}>
            <h2 className="tg-section-title">{title}</h2>
            <span style={{ fontSize: 13, color: '#888' }}>
              Showing {Math.min(visibleCount, filteredProducts.length)} of {filteredProducts.length}{' '}
              products
            </span>
          </div>
        )}

        {/* Coza Category Tabs + Filter / Search Buttons */}
        <div className="tg-filter-bar">
          <div className="tg-cat-tabs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`tg-cat-tab ${category === cat.id && !saleOnly && !wishlistOnly ? 'active' : ''}`}
                onClick={() => {
                  setCategory(cat.id)
                  setSaleOnly(false)
                  setWishlistOnly(false)
                }}
              >
                {cat.label}
              </button>
            ))}

            <button
              type="button"
              className={`tg-cat-tab sale-tab ${saleOnly ? 'active' : ''}`}
              onClick={() => {
                setSaleOnly((v) => !v)
                setWishlistOnly(false)
              }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <Flame size={15} />
              Flash Sale ({saleCount})
            </button>
          </div>

          <div className="tg-tool-btns">
            <button
              type="button"
              className={`tg-tool-btn ${showFilter ? 'active' : ''}`}
              onClick={() => {
                setShowFilter((v) => !v)
                if (!showFilter) setShowSearch(false)
              }}
            >
              {showFilter ? <X size={15} /> : <SlidersHorizontal size={15} />}
              Filter
            </button>

            <button
              type="button"
              className={`tg-tool-btn ${showSearch ? 'active' : ''}`}
              onClick={() => {
                setShowSearch((v) => !v)
                if (!showSearch) setShowFilter(false)
              }}
            >
              {showSearch ? <X size={15} /> : <Search size={15} />}
              Search
            </button>
          </div>
        </div>

        {/* Inline Search Panel */}
        {showSearch && (
          <div className="tg-search-panel">
            <div className="tg-search-box">
              <Search size={19} color="#666" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by product name, brand (Apple, HP, Samsung, ASUS), GPU, CPU, PTA..."
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  style={{ color: '#999', padding: 4 }}
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Coza Collapsible Filter Drawer */}
        {showFilter && (
          <div className="tg-filter-panel">
            <div className="tg-filter-col">
              <h5>Sort By</h5>
              <div className="tg-filter-list">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`tg-filter-link ${sortBy === opt.id ? 'active' : ''}`}
                    onClick={() => setSortBy(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="tg-filter-col">
              <h5>Price (PKR)</h5>
              <div className="tg-filter-list">
                {PRICE_RANGES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={`tg-filter-link ${priceRange === r.id ? 'active' : ''}`}
                    onClick={() => setPriceRange(r.id)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="tg-filter-col">
              <h5>Brand &amp; Availability</h5>
              <div className="tg-filter-list" style={{ maxHeight: 200, overflowY: 'auto' }}>
                {allBrands.map((b) => (
                  <button
                    key={b}
                    type="button"
                    className={`tg-filter-link ${brand === b ? 'active' : ''}`}
                    onClick={() => setBrand(b)}
                  >
                    {b === 'all' ? 'All Brands' : b}
                  </button>
                ))}
              </div>
              <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid #e2e2e2', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={ptaOnly}
                    onChange={(e) => setPtaOnly(e.target.checked)}
                  />
                  PTA Approved Only
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={saleOnly}
                    onChange={(e) => setSaleOnly(e.target.checked)}
                  />
                  On Flash Sale Only
                </label>
              </div>
            </div>

            <div className="tg-filter-col">
              <h5>Tech Tags</h5>
              <div className="tg-tag-wrap">
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className={`tg-tag-pill ${selectedTag === tag ? 'active' : ''}`}
                    onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 24 }}>
            <span style={{ fontSize: 12, color: '#888' }}>Active filters:</span>
            {category !== 'all' && (
              <span className="tg-tag-pill active">
                Category: {CATEGORIES.find((c) => c.id === category)?.label}
              </span>
            )}
            {searchQuery && <span className="tg-tag-pill active">Search: &ldquo;{searchQuery}&rdquo;</span>}
            {brand !== 'all' && <span className="tg-tag-pill active">Brand: {brand}</span>}
            {priceRange !== 'all' && (
              <span className="tg-tag-pill active">
                {PRICE_RANGES.find((r) => r.id === priceRange)?.label}
              </span>
            )}
            {selectedTag && <span className="tg-tag-pill active">Tag: {selectedTag}</span>}
            {saleOnly && (
              <span className="tg-tag-pill active" style={{ borderColor: '#e65540', color: '#e65540' }}>
                Flash Sale Only
              </span>
            )}
            {ptaOnly && <span className="tg-tag-pill active">PTA Approved</span>}
            {wishlistOnly && <span className="tg-tag-pill active">Saved Wishlist</span>}

            <button
              type="button"
              onClick={resetFilters}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 12,
                fontWeight: 600,
                color: '#e65540',
                marginLeft: 6,
              }}
            >
              <RotateCcw size={12} /> Clear All
            </button>
          </div>
        )}

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '70px 20px',
              background: '#fafafa',
              borderRadius: 6,
              border: '1px solid #eeeeee',
            }}
          >
            <h4 style={{ fontSize: 19, color: '#222', marginBottom: 8 }}>
              No Tech Products Found
            </h4>
            <p style={{ fontSize: 14, color: '#777', marginBottom: 20 }}>
              Try adjusting your category, brand, price range, or search keyword.
            </p>
            <button type="button" className="coza-btn coza-btn-dark coza-btn-sm" onClick={resetFilters}>
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="tg-products-grid">
              {filteredProducts.slice(0, visibleCount).map((product, idx) => (
                <Reveal key={product.id} variant="fade-up" delay={(idx % 4) * 70}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>

            {visibleCount < filteredProducts.length && (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 44 }}>
                <button
                  type="button"
                  className="coza-btn coza-btn-light"
                  onClick={() => setVisibleCount((c) => c + 8)}
                >
                  Load More ({filteredProducts.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
