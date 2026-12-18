import { useSearchParams } from 'react-router-dom'
import ProductCatalogSection from '../components/ProductCatalogSection'
import PageBanner from '../components/PageBanner'
import { CATEGORIES } from '../data/pakistanProducts'
import { usePageMeta } from '../utils/seo'

export default function ShopPage() {
  const [searchParams] = useSearchParams()
  const category = searchParams.get('category') || 'all'
  const brand = searchParams.get('brand') || 'all'
  const query = searchParams.get('q') || ''
  const sale = searchParams.get('sale') === '1'
  const wishlist = searchParams.get('wishlist') === '1'

  const catLabel = CATEGORIES.find((c) => c.id === category)?.label || 'All Products'
  let pageTitle = 'Shop All Tech'
  let badge = 'TechGrid Store'
  if (sale) {
    pageTitle = 'Flash Deals — Up to 70% OFF'
    badge = 'Limited-Time Deals'
  } else if (wishlist) {
    pageTitle = 'Your Saved Wishlist'
    badge = 'Favorites'
  } else if (brand !== 'all') {
    pageTitle = `${brand} Official Tech Store`
    badge = 'Brand Store'
  } else if (query) {
    pageTitle = `Search: "${query}"`
    badge = 'Search Results'
  } else if (category !== 'all') {
    pageTitle = catLabel
    badge = 'Category'
  }

  usePageMeta({
    title: `${pageTitle} | TechGrid Pakistan`,
    description: `Browse ${pageTitle} in Pakistan with official warranties, nationwide COD, and worldwide DHL Express.`,
  })

  return (
    <div>
      <PageBanner
        preset={sale ? 'deals' : 'shop'}
        badge={badge}
        title={pageTitle}
        subtitle="Official Pakistan tech stock with Cash on Delivery nationwide & DHL Worldwide Express for international orders."
        crumbs={[{ label: pageTitle }]}
      />

      <ProductCatalogSection
        title={pageTitle}
        showTitle={false}
        initialCategory={category}
        initialBrand={brand}
        initialQuery={query}
        initialSaleOnly={sale}
        initialWishlistOnly={wishlist}
        initialLimit={20}
      />
    </div>
  )
}
