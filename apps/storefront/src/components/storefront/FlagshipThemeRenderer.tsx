import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { FlagshipThemeCode } from '@simply/ui';
import { HeroSlider, HeroSliderVariant } from './HeroSlider';
import { ProductQuickViewModal } from './ProductQuickViewModal';
import {
  BenefitsRadialShowcase,
  BrandStorySection,
  CategoryGallerySection,
  CustomerTestimonialSlider,
  FlagshipProductCard,
  FlashDealsCountdownSection,
  HorizontalProductCarousel,
  PromotionalSpotlightBanner,
} from './ProductShowcaseBlocks';
import {
  deriveHeroSlides,
  extractProductCoverImage,
  getRecentlyViewedProducts,
  resolveThemeHomeSections,
} from './theme-utils';
import { useCart } from '../../context/CartContext';
import { useToast } from '../ui/Toast';
import { useStorefrontI18n } from '@simply/i18n';

interface FlagshipThemeRendererProps {
  themeCode: FlagshipThemeCode;
  store: any;
  products: any[];
  categories: any[];
  themeConfig: any;
  reviews?: any[];
  activeCategory: string;
  onSelectCategory: (catId: string) => void;
  addingId: string | null;
  addedId: string | null;
  onQuickAdd: (e: React.MouseEvent, product: any) => void;
  getLink: (path: string) => string;
}

const HERO_VARIANT_MAP: Record<FlagshipThemeCode, HeroSliderVariant> = {
  modern_editorial: 'editorial-full',
  modern_commerce: 'split-deck',
  luxury_boutique: 'luxury-fullscreen',
  organic_natural: 'organic-split',
  bold_creative: 'bold-overlapping',
};

const DEFAULT_HERO_COPY: Record<
  FlagshipThemeCode,
  { badge: string; headline: (name: string) => string; subtitle: string; cta: string; secondaryCta: string }
> = {
  modern_editorial: {
    badge: 'Editorial Collection',
    headline: (name) => `${name} Season Edit`,
    subtitle: 'Curated silhouettes, tactile materials, and modern editorial craft presented for everyday distinction.',
    cta: 'Explore the Edit',
    secondaryCta: 'Read Our Story',
  },
  modern_commerce: {
    badge: 'New Season Arrivals',
    headline: (name) => `Smart Essentials from ${name}`,
    subtitle: 'Top-rated catalog picks, verified quality, transparent pricing, and fast pan-India doorstep dispatch.',
    cta: 'Shop Top Picks',
    secondaryCta: 'Browse Catalog',
  },
  luxury_boutique: {
    badge: 'Signature Maison',
    headline: (name) => `The ${name} Archive`,
    subtitle: 'Quiet luxury defined by thoughtful proportions, signature artistry, and enduring provenance.',
    cta: 'Discover Collection',
    secondaryCta: 'Our Heritage',
  },
  organic_natural: {
    badge: 'Pure & Thoughtfully Crafted',
    headline: (name) => `Rooted in Care by ${name}`,
    subtitle: 'Honest ingredients, mindful sourcing, and small-batch craft designed to elevate daily rituals.',
    cta: 'Shop Natural Goods',
    secondaryCta: 'Our Philosophy',
  },
  bold_creative: {
    badge: 'Limited Studio Drop',
    headline: (name) => `${name} // Studio Run`,
    subtitle: 'High-impact designs, statement essentials, and bold creative releases engineered to stand apart.',
    cta: 'Shop the Drop',
    secondaryCta: 'Explore Catalog',
  },
};

export const FlagshipThemeRenderer: React.FC<FlagshipThemeRendererProps> = ({
  themeCode,
  store,
  products,
  categories,
  themeConfig,
  reviews,
  activeCategory,
  onSelectCategory,
  addingId,
  addedId,
  onQuickAdd,
  getLink,
}) => {
  const { addItem } = useCart();
  const toast = useToast();
  const { locale, t } = useStorefrontI18n();
  const [quickViewProduct, setQuickViewProduct] = useState<any | null>(null);
  const [recentlyViewed, setRecentlyViewed] = useState<any[]>([]);
  const [commerceTab, setCommerceTab] = useState<'all' | 'deals'>('all');

  useEffect(() => {
    if (store?.slug) {
      setRecentlyViewed(getRecentlyViewedProducts(store.slug, products));
    }
  }, [store?.slug, products]);

  const homeConfig = themeConfig?.pages?.home || {};
  const defaults = DEFAULT_HERO_COPY[themeCode];

  const slides = deriveHeroSlides(homeConfig, store, products);
  const heroBadge =
    typeof homeConfig.heroBadge === 'string' && homeConfig.heroBadge.trim()
      ? homeConfig.heroBadge.trim()
      : typeof homeConfig.heroBadge === 'string'
      ? undefined
      : defaults.badge;
  const heroTitle =
    typeof homeConfig.heroTitle === 'string' && homeConfig.heroTitle.trim()
      ? homeConfig.heroTitle.trim()
      : defaults.headline(store.name || 'Store');
  const heroSubtitle =
    typeof homeConfig.heroSubtitle === 'string' && homeConfig.heroSubtitle.trim()
      ? homeConfig.heroSubtitle.trim()
      : defaults.subtitle;
  const heroCtaText = homeConfig.heroCtaText?.trim() || defaults.cta;
  const heroCtaHref = homeConfig.heroCtaLink ? getLink(homeConfig.heroCtaLink) : '#products';
  const heroSecondaryCtaText = homeConfig.heroSecondaryCtaText?.trim() || defaults.secondaryCta;
  const heroSecondaryCtaHref = homeConfig.heroSecondaryCtaLink
    ? getLink(homeConfig.heroSecondaryCtaLink)
    : getLink(`/store/${store.slug}/about`);

  const filteredProducts =
    activeCategory === 'all'
      ? products
      : products.filter((p) => p.categoryId === activeCategory);

  const visibleProducts =
    themeCode === 'modern_commerce' && commerceTab === 'deals'
      ? filteredProducts.filter((p) => {
          const v = p.variants?.[0];
          const price = p.basePricePaise ?? v?.pricePaise ?? 0;
          const compare = p.compareAtPricePaise ?? v?.compareAtPricePaise ?? 0;
          return compare > price;
        })
      : filteredProducts;

  const sections = resolveThemeHomeSections(themeCode, themeConfig).filter((s) => s.isEnabled);

  const handleQuickViewAdd = async (product: any, variant: any, quantity: number) => {
    if (!variant?.id || String(variant.id).startsWith('var_')) {
      setQuickViewProduct(null);
      window.location.href = getLink(`/store/${store.slug}/product/${product.id}`);
      return;
    }
    const primaryImg =
      product.media?.[0]?.publicUrl ||
      product.media?.[0]?.url ||
      product.images?.[0]?.url;

    await addItem(variant.id, quantity, {
      productId: product.id,
      productName: product.name || product.title || 'Product',
      variantName: variant.title || variant.name || 'Standard',
      pricePaise: variant.pricePaise || product.basePricePaise || 0,
      imageUrl: primaryImg,
      sku: variant.sku || '',
    });
    toast.cartAdded(t('cartToast.added'));
  };

  /**
   * Renders theme-specific Featured Product Grid Geometry:
   * - modern_editorial: Asymmetric 3-col editorial magazine grid (item 0 spans 2x2)
   * - luxury_boutique: Staggered 3-col gallery with oversized first spotlight
   * - bold_creative: Variable-proportion neo-brutalist masonry layout
   * - organic_natural: Soft generous 3/4-col rounded grid
   * - modern_commerce: Dynamic 4-col grid with All/Deals filter tabs
   */
  const renderFeaturedGrid = (customTitle?: string) => (
    <section id="products" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 scroll-mt-28">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--store-border)] pb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--theme-accent)] block mb-1">
            {store.name}
          </span>
          <h2 className="text-2xl sm:text-3xl font-theme-heading font-bold tracking-tight">
            {customTitle ||
              (themeCode === 'modern_editorial'
                ? 'The Editorial Showcase'
                : themeCode === 'luxury_boutique'
                ? 'Curated Pieces'
                : themeCode === 'organic_natural'
                ? 'Fresh From Our Store'
                : themeCode === 'bold_creative'
                ? 'Featured Studio Lineup'
                : 'Catalog Showcase')}
          </h2>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {themeCode === 'modern_commerce' && (
            <div className="inline-flex rounded-xl border border-[var(--store-border)] bg-[var(--store-surface)] p-1 text-xs">
              <button
                type="button"
                onClick={() => setCommerceTab('all')}
                className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer ${
                  commerceTab === 'all' ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]' : ''
                }`}
              >
                All ({filteredProducts.length})
              </button>
              <button
                type="button"
                onClick={() => setCommerceTab('deals')}
                className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer ${
                  commerceTab === 'deals' ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]' : ''
                }`}
              >
                Offers
              </button>
            </div>
          )}

          <Link
            href={getLink(`/store/${store.slug}/products`)}
            className="text-xs font-bold inline-flex items-center gap-1 hover:underline"
            style={{ color: 'var(--theme-accent)' }}
          >
            <span>View Full Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {visibleProducts.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-dashed border-[var(--store-border)] text-sm text-[var(--store-text-secondary)] space-y-2">
          <p>No matching products in this filter.</p>
          <button
            type="button"
            onClick={() => {
              onSelectCategory('all');
              setCommerceTab('all');
            }}
            className="text-xs font-bold underline cursor-pointer"
          >
            Show all products
          </button>
        </div>
      ) : themeCode === 'modern_editorial' ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-7">
          {visibleProducts.map((p, idx) => (
            <div
              key={p.id}
              className={idx === 0 && visibleProducts.length >= 3 ? 'col-span-2 lg:row-span-2' : ''}
            >
              <FlagshipProductCard
                product={p}
                themeCode={themeCode}
                storeSlug={store.slug}
                locale={locale}
                isAdding={addingId === p.id}
                isAdded={addedId === p.id}
                featuredLarge={idx === 0 && visibleProducts.length >= 3}
                getLink={getLink}
                onQuickAdd={onQuickAdd}
                onQuickView={setQuickViewProduct}
              />
            </div>
          ))}
        </div>
      ) : themeCode === 'luxury_boutique' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {visibleProducts.map((p) => (
            <FlagshipProductCard
              key={p.id}
              product={p}
              themeCode={themeCode}
              storeSlug={store.slug}
              locale={locale}
              isAdding={addingId === p.id}
              isAdded={addedId === p.id}
              getLink={getLink}
              onQuickAdd={onQuickAdd}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      ) : themeCode === 'bold_creative' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {visibleProducts.map((p) => (
            <FlagshipProductCard
              key={p.id}
              product={p}
              themeCode={themeCode}
              storeSlug={store.slug}
              locale={locale}
              isAdding={addingId === p.id}
              isAdded={addedId === p.id}
              getLink={getLink}
              onQuickAdd={onQuickAdd}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {visibleProducts.map((p) => (
            <FlagshipProductCard
              key={p.id}
              product={p}
              themeCode={themeCode}
              storeSlug={store.slug}
              locale={locale}
              isAdding={addingId === p.id}
              isAdded={addedId === p.id}
              getLink={getLink}
              onQuickAdd={onQuickAdd}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      )}
    </section>
  );

  const promoPrimaryImg =
    slides[1]?.imageUrl ||
    slides[0]?.imageUrl ||
    extractProductCoverImage(products[0]);
  const promoSecondaryImg =
    slides[2]?.imageUrl ||
    extractProductCoverImage(products[1]) ||
    slides[0]?.imageUrl;
  const editorialVisualTiles = products
    .map((p) => extractProductCoverImage(p))
    .filter((u): u is string => Boolean(u));

  const highlightPills =
    themeCode === 'modern_commerce'
      ? ['Pan-India Express Dispatch', '100% Authentic Direct Store', 'Verified Checkout & COD']
      : themeCode === 'organic_natural'
      ? ['Thoughtfully Sourced', 'Direct Merchant Dispatch', 'Eco-Conscious Packaging']
      : [];

  return (
    <div className="space-y-8 sm:space-y-12 pb-6">
      {sections.map((section) => {
        switch (section.sectionType) {
          case 'hero':
            return (
              <HeroSlider
                key={section.id}
                variant={HERO_VARIANT_MAP[themeCode]}
                slides={slides}
                storeName={store.name}
                badgeText={heroBadge}
                headline={heroTitle}
                subtitle={heroSubtitle}
                primaryCtaText={heroCtaText}
                primaryCtaHref={heroCtaHref}
                secondaryCtaText={heroSecondaryCtaText}
                secondaryCtaHref={heroSecondaryCtaHref}
                highlightPills={highlightPills}
              />
            );

          case 'flash_deals':
            return (
              <FlashDealsCountdownSection
                key={section.id}
                products={products}
                themeCode={themeCode}
                storeSlug={store.slug}
                locale={locale}
                addingId={addingId}
                addedId={addedId}
                title={section.title}
                getLink={getLink}
                onQuickAdd={onQuickAdd}
                onQuickView={setQuickViewProduct}
              />
            );

          case 'categories':
            return (
              <CategoryGallerySection
                key={section.id}
                categories={categories}
                products={products}
                activeCategory={activeCategory}
                onSelectCategory={onSelectCategory}
                themeCode={themeCode}
                title={
                  section.title ||
                  (themeCode === 'luxury_boutique'
                    ? 'Curated Collections'
                    : themeCode === 'organic_natural'
                    ? 'Shop by Essence & Category'
                    : 'Explore Categories')
                }
              />
            );

          case 'featured_products':
            return <React.Fragment key={section.id}>{renderFeaturedGrid(section.title)}</React.Fragment>;

          case 'trending_carousel':
            return (
              <HorizontalProductCarousel
                key={section.id}
                title={
                  section.title ||
                  (themeCode === 'luxury_boutique'
                    ? 'Signature Highlights'
                    : themeCode === 'bold_creative'
                    ? 'Trending Releases'
                    : 'Trending & Best Sellers')
                }
                subtitle="Swipe or scroll to explore popular items"
                products={products}
                themeCode={themeCode}
                storeSlug={store.slug}
                locale={locale}
                addingId={addingId}
                addedId={addedId}
                getLink={getLink}
                onQuickAdd={onQuickAdd}
                onQuickView={setQuickViewProduct}
              />
            );

          case 'editorial_story':
            return (
              <React.Fragment key={section.id}>
                <BrandStorySection
                  store={store}
                  themeConfig={themeConfig}
                  themeCode={themeCode}
                  fallbackImage={slides[0]?.imageUrl || extractProductCoverImage(products[0])}
                  storyLinkHref={getLink(`/store/${store.slug}/about`)}
                />
                <BenefitsRadialShowcase
                  store={store}
                  themeConfig={themeConfig}
                  themeCode={themeCode}
                  focalImage={extractProductCoverImage(products[0]) || slides[0]?.imageUrl}
                  secondaryImages={editorialVisualTiles}
                />
              </React.Fragment>
            );

          case 'promo_banner':
            return (
              <PromotionalSpotlightBanner
                key={section.id}
                storeName={store.name}
                themeCode={themeCode}
                headline={section.title || `Explore the Full ${store.name} Storefront`}
                subtitle={themeConfig?.announcement?.text || undefined}
                ctaHref={getLink(`/store/${store.slug}/products`)}
                backgroundImage={promoPrimaryImg}
                secondaryImage={promoSecondaryImg}
              />
            );

          case 'testimonials':
            return (
              <CustomerTestimonialSlider
                key={section.id}
                storeName={store.name}
                reviews={reviews}
              />
            );

          case 'recently_viewed':
            return recentlyViewed.length > 0 ? (
              <HorizontalProductCarousel
                key={section.id}
                title={section.title || 'Recently Viewed'}
                subtitle="Pick up right where you left off"
                products={recentlyViewed}
                themeCode={themeCode}
                storeSlug={store.slug}
                locale={locale}
                addingId={addingId}
                addedId={addedId}
                getLink={getLink}
                onQuickAdd={onQuickAdd}
                onQuickView={setQuickViewProduct}
              />
            ) : null;

          default:
            return null;
        }
      })}

      <ProductQuickViewModal
        product={quickViewProduct}
        storeSlug={store.slug}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleQuickViewAdd}
        getLink={getLink}
      />
    </div>
  );
};
