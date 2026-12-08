import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Flame,
  Leaf,
  Plus,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { SafeImage } from '../ui/SafeImage';
import { FlagshipThemeCode, formatPaise } from '@simply/ui';
import { getProductTranslation } from '../../utils/productTranslation';
import {
  deriveCategoryImageMap,
  extractProductImages,
  extractProductPricing,
} from './theme-utils';

export interface ProductCardInteractionProps {
  product: any;
  themeCode: FlagshipThemeCode;
  storeSlug: string;
  locale: string;
  isAdding: boolean;
  isAdded: boolean;
  featuredLarge?: boolean;
  getLink: (path: string) => string;
  onQuickAdd: (e: React.MouseEvent, product: any) => void;
  onQuickView: (product: any) => void;
}

/**
 * Renders 5 genuinely distinct interactive product cards with secondary-image hover swap,
 * Quick View trigger, and domain-neutral merchant data binding.
 */
export const FlagshipProductCard: React.FC<ProductCardInteractionProps> = ({
  product,
  themeCode,
  storeSlug,
  locale,
  isAdding,
  isAdded,
  featuredLarge = false,
  getLink,
  onQuickAdd,
  onQuickView,
}) => {
  const trans = getProductTranslation(product.translations, locale);
  const title = trans?.name?.trim() || product.name || product.title || 'Product';
  const images = extractProductImages(product);
  const coverImage = images[0];
  const hoverImage = images[1];
  const { pricePaise, comparePaise, discountPercent, isEnquiryOnly, isOutOfStock } = extractProductPricing(product);
  const productUrl = getLink(`/store/${storeSlug}/product/${product.id}`);

  const renderQuickViewButton = (btnClass: string) => (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onQuickView(product);
      }}
      aria-label={`Quick view ${title}`}
      title="Quick View"
      className={btnClass}
    >
      <Eye className="w-3.5 h-3.5" />
    </button>
  );

  const renderAddBtn = (label: string, extraClass = '') => (
    <button
      type="button"
      data-theme-tone="primary"
      data-theme-btn="true"
      onClick={(e) => onQuickAdd(e, product)}
      disabled={isAdding || isOutOfStock}
      className={`text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer disabled:opacity-50 ${extraClass}`}
    >
      {isOutOfStock ? (
        <span>Sold Out</span>
      ) : isAdded ? (
        <>
          <Check className="w-3.5 h-3.5" />
          <span>Added</span>
        </>
      ) : isAdding ? (
        <span>...</span>
      ) : isEnquiryOnly ? (
        <span>Enquire</span>
      ) : (
        <>
          <Plus className="w-3.5 h-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  );

  // 1. MODERN EDITORIAL CARD (Crisp Airy Studio Card + Delicate Gallery Frame)
  if (themeCode === 'modern_editorial') {
    return (
      <article className="group flex flex-col justify-between h-full bg-white border border-[var(--store-border)] p-3 hover:shadow-lg transition-all duration-300">
        <div className={`relative overflow-hidden bg-[#FAF9F7] ${featuredLarge ? 'aspect-[4/4.2]' : 'aspect-square'}`}>
          <Link href={productUrl} className="block w-full h-full">
            <SafeImage
              src={coverImage}
              alt={title}
              fallbackTitle={title}
              className={`w-full h-full object-cover transition-all duration-700 ${
                hoverImage ? 'group-hover:opacity-0' : 'group-hover:scale-105'
              }`}
            />
            {hoverImage && (
              <SafeImage
                src={hoverImage}
                alt={`${title} alternate`}
                className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
              />
            )}
          </Link>
          {discountPercent > 0 && (
            <span className="absolute top-2.5 left-2.5 bg-rose-600 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 shadow-2xs">
              -{discountPercent}%
            </span>
          )}
          <div className="absolute top-2.5 right-2.5 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            {renderQuickViewButton('w-8 h-8 rounded-full bg-white/95 text-stone-900 shadow flex items-center justify-center hover:scale-105 transition cursor-pointer')}
          </div>
        </div>

        <div className="pt-3 space-y-2 text-center flex-1 flex flex-col justify-between">
          <div>
            {product.category?.name && (
              <span className="text-[10px] uppercase tracking-[0.18em] text-[var(--store-text-secondary)] block truncate">
                {product.category.name}
              </span>
            )}
            <Link
              href={productUrl}
              className={`font-theme-heading text-[var(--store-text-primary)] hover:underline line-clamp-2 ${
                featuredLarge ? 'text-base sm:text-lg' : 'text-xs sm:text-sm'
              }`}
            >
              {title}
            </Link>
          </div>

          <div className="space-y-2 pt-1">
            {!isEnquiryOnly && (
              <div className="flex items-baseline justify-center gap-1.5">
                <span data-store-price="true" className="text-xs sm:text-sm font-bold font-mono">
                  {formatPaise(pricePaise)}
                </span>
                {comparePaise && (
                  <span className="text-[10px] text-[var(--store-text-secondary)] line-through">
                    {formatPaise(comparePaise)}
                  </span>
                )}
              </div>
            )}
            {renderAddBtn('Add to Bag', 'w-full py-2 uppercase tracking-[0.15em] text-[10px]')}
          </div>
        </div>
      </article>
    );
  }

  // 2. MODERN COMMERCE CARD
  if (themeCode === 'modern_commerce') {
    return (
      <article className="bg-[var(--store-surface)] store-surface border border-[var(--store-border)] rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between h-full group">
        <div className="relative aspect-square bg-slate-100/70 overflow-hidden p-3">
          <Link href={productUrl} className="block w-full h-full">
            <SafeImage
              src={coverImage}
              alt={title}
              fallbackTitle={title}
              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
            />
          </Link>
          {discountPercent > 0 && (
            <span
              data-theme-accent="true"
              className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shadow-xs"
            >
              {discountPercent}% OFF
            </span>
          )}
          {renderQuickViewButton('absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 text-slate-800 border border-slate-200 shadow-sm flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition cursor-pointer')}
        </div>

        <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            {product.category?.name && (
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--theme-accent)] block truncate">
                {product.category.name}
              </span>
            )}
            <Link
              href={productUrl}
              className="font-bold text-xs sm:text-sm text-[var(--store-text-primary)] line-clamp-2 leading-snug hover:opacity-80"
            >
              {title}
            </Link>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[var(--store-border)]">
            <div className="flex items-baseline justify-between gap-2">
              {!isEnquiryOnly ? (
                <div className="flex items-baseline gap-1.5 min-w-0">
                  <span data-store-price="true" className="text-sm sm:text-base font-extrabold font-mono truncate">
                    {formatPaise(pricePaise)}
                  </span>
                  {comparePaise && (
                    <span className="text-[11px] text-[var(--store-text-secondary)] line-through truncate">
                      {formatPaise(comparePaise)}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-xs font-semibold text-[var(--store-text-secondary)]">Request Quote</span>
              )}
            </div>
            {renderAddBtn('Add to Bag', 'w-full py-2 px-3 shadow-xs')}
          </div>
        </div>
      </article>
    );
  }

  // 3. LUXURY BOUTIQUE CARD (Luminous Blush-Pearl Studio Box)
  if (themeCode === 'luxury_boutique') {
    return (
      <article className="bg-[var(--store-surface)] store-surface border border-[var(--store-border)] p-3 flex flex-col justify-between h-full group hover:shadow-lg transition-all duration-500">
        <div className="relative overflow-hidden bg-white aspect-square p-2">
          <Link href={productUrl} className="block w-full h-full">
            <SafeImage
              src={coverImage}
              alt={title}
              fallbackTitle={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          </Link>
          {discountPercent > 0 && (
            <span className="absolute top-2.5 left-2.5 bg-[#4A1D2C] text-white text-[10px] font-semibold px-2 py-0.5 tracking-wider">
              -{discountPercent}%
            </span>
          )}
          {renderQuickViewButton('absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 text-[#4A1D2C] border border-[#F1E2E5] shadow-xs flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition cursor-pointer')}
        </div>

        <div className="pt-3.5 pb-1 text-center space-y-1.5 flex-1 flex flex-col justify-between">
          <div>
            {product.category?.name && (
              <span className="text-[10px] uppercase tracking-[0.22em] text-[var(--store-text-secondary)] block truncate">
                {product.category.name}
              </span>
            )}
            <Link
              href={productUrl}
              className="font-theme-heading block line-clamp-2 hover:opacity-75 transition text-xs sm:text-sm mt-0.5"
            >
              {title}
            </Link>
          </div>
          <div className="space-y-2 pt-1">
            {!isEnquiryOnly && (
              <div data-store-price="true" className="text-xs sm:text-sm font-mono tracking-wide font-semibold">
                {formatPaise(pricePaise)}
              </div>
            )}
            {renderAddBtn('Shop Now', 'w-full py-2 uppercase tracking-[0.2em] text-[10px]')}
          </div>
        </div>
      </article>
    );
  }

  // 4. ORGANIC & NATURAL CARD (Thin-Bordered Botanical Shelf Card)
  if (themeCode === 'organic_natural') {
    return (
      <article className="bg-white border border-[var(--store-border)] rounded-xl overflow-hidden shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col justify-between h-full group p-3">
        <div className="relative aspect-square rounded-lg overflow-hidden bg-[#F4F6F0] p-2">
          <Link href={productUrl} className="block w-full h-full">
            <SafeImage
              src={coverImage}
              alt={title}
              fallbackTitle={title}
              className="w-full h-full object-cover rounded-md group-hover:scale-105 transition-transform duration-500"
            />
          </Link>
          {discountPercent > 0 && (
            <span className="absolute top-2 left-2 bg-emerald-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              {discountPercent}% OFF
            </span>
          )}
          {renderQuickViewButton('absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 text-emerald-950 shadow-sm flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition cursor-pointer')}
        </div>

        <div className="pt-3 flex-1 flex flex-col justify-between gap-2.5 text-center">
          <div>
            {product.category?.name && (
              <span className="inline-flex items-center justify-center gap-1 text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full mb-1">
                <Leaf className="w-2.5 h-2.5" />
                {product.category.name}
              </span>
            )}
            <Link
              href={productUrl}
              className="font-semibold text-xs sm:text-sm line-clamp-2 leading-snug block hover:opacity-80"
            >
              {title}
            </Link>
          </div>

          <div className="space-y-2 pt-1">
            {!isEnquiryOnly ? (
              <div className="flex items-baseline justify-center gap-1.5">
                <span data-store-price="true" className="text-sm font-bold font-mono">
                  {formatPaise(pricePaise)}
                </span>
                {comparePaise && (
                  <span className="text-[10px] text-[var(--store-text-secondary)] line-through">
                    {formatPaise(comparePaise)}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-xs font-semibold">Enquiry</span>
            )}
            {renderAddBtn('Add to Bag', 'w-full py-2 rounded-lg text-xs')}
          </div>
        </div>
      </article>
    );
  }

  // 5. BOLD CREATIVE / PASTEL STUDIO CARD (Template #5 Sleek D2C White Shelf Card)
  return (
    <article className="bg-white border border-[var(--store-border)] rounded-xl overflow-hidden shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between h-full group">
      <div className="relative aspect-square overflow-hidden bg-[#FFF9FB] p-3">
        <Link href={productUrl} className="block w-full h-full">
          <SafeImage
            src={coverImage}
            alt={title}
            fallbackTitle={title}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        {discountPercent > 0 && (
          <span
            data-theme-accent="true"
            className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold shadow-2xs"
          >
            -{discountPercent}%
          </span>
        )}
        {renderQuickViewButton('absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white text-slate-900 border border-black/10 shadow-xs flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition cursor-pointer')}
      </div>

      <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between gap-2.5 text-center">
        <div className="space-y-1">
          <div className="flex items-center justify-center gap-0.5 text-amber-400">
            {[0, 1, 2, 3, 4].map((s) => (
              <Star key={s} className="w-2.5 h-2.5 fill-current" />
            ))}
          </div>
          <Link
            href={productUrl}
            className="font-semibold text-xs sm:text-sm line-clamp-2 hover:opacity-75 text-[var(--store-text-primary)] leading-snug block"
          >
            {title}
          </Link>
        </div>

        <div className="space-y-2 pt-1">
          {!isEnquiryOnly ? (
            <div className="flex items-baseline justify-center gap-1.5">
              <span data-store-price="true" className="text-sm font-extrabold font-mono">
                {formatPaise(pricePaise)}
              </span>
              {comparePaise && (
                <span className="text-[10px] text-[var(--store-text-secondary)] line-through">
                  {formatPaise(comparePaise)}
                </span>
              )}
            </div>
          ) : (
            <span className="text-xs font-semibold">Enquiry</span>
          )}
          {renderAddBtn('Add to Cart', 'w-full py-2 rounded-lg text-[11px]')}
        </div>
      </div>
    </article>
  );
};

/**
 * Horizontal Scroll Product Carousel (Trending / Best Sellers / Recently Viewed)
 */
export const HorizontalProductCarousel: React.FC<{
  title: string;
  subtitle?: string;
  products: any[];
  themeCode: FlagshipThemeCode;
  storeSlug: string;
  locale: string;
  addingId: string | null;
  addedId: string | null;
  getLink: (path: string) => string;
  onQuickAdd: (e: React.MouseEvent, product: any) => void;
  onQuickView: (product: any) => void;
}> = ({
  title,
  subtitle,
  products,
  themeCode,
  storeSlug,
  locale,
  addingId,
  addedId,
  getLink,
  onQuickAdd,
  onQuickView,
}) => {
  const railRef = useRef<HTMLDivElement>(null);
  if (!products || products.length === 0) return null;

  const scrollRail = (dir: -1 | 1) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-theme-heading font-bold tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[var(--store-text-secondary)] mt-0.5">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            aria-label="Scroll left"
            onClick={() => scrollRail(-1)}
            className="w-9 h-9 rounded-full border border-[var(--store-border)] bg-[var(--store-surface)] store-surface flex items-center justify-center hover:opacity-80 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Scroll right"
            onClick={() => scrollRail(1)}
            className="w-9 h-9 rounded-full border border-[var(--store-border)] bg-[var(--store-surface)] store-surface flex items-center justify-center hover:opacity-80 transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory scroll-smooth"
        style={{ scrollbarWidth: 'thin' }}
      >
        {products.slice(0, 10).map((p) => (
          <div key={p.id} className="w-[220px] sm:w-[250px] shrink-0 snap-start">
            <FlagshipProductCard
              product={p}
              themeCode={themeCode}
              storeSlug={storeSlug}
              locale={locale}
              isAdding={addingId === p.id}
              isAdded={addedId === p.id}
              getLink={getLink}
              onQuickAdd={onQuickAdd}
              onQuickView={onQuickView}
            />
          </div>
        ))}
      </div>
    </section>
  );
};

/**
 * Live Flash Deals & Countdown Section
 */
export const FlashDealsCountdownSection: React.FC<{
  products: any[];
  themeCode: FlagshipThemeCode;
  storeSlug: string;
  locale: string;
  addingId: string | null;
  addedId: string | null;
  title?: string;
  getLink: (path: string) => string;
  onQuickAdd: (e: React.MouseEvent, product: any) => void;
  onQuickView: (product: any) => void;
}> = ({
  products,
  themeCode,
  storeSlug,
  locale,
  addingId,
  addedId,
  title = 'Flash Deals & Spotlight Picks',
  getLink,
  onQuickAdd,
  onQuickView,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(6 * 3600 + 42 * 60 + 18);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 6 * 3600));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!products || products.length === 0) return null;

  const discounted = products.filter((p) => extractProductPricing(p).discountPercent > 0);
  const dealItems = (discounted.length > 0 ? discounted : products).slice(0, 4);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-[var(--store-border)] bg-[var(--store-surface)] store-surface p-5 sm:p-7 space-y-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--store-border)] pb-4">
          <div className="flex items-center gap-2.5">
            <div
              data-theme-accent="true"
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            >
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-theme-heading font-bold">{title}</h2>
              <p className="text-xs text-[var(--store-text-secondary)]">
                Limited-window highlights directly from the catalog
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs font-bold self-start sm:self-auto">
            <Clock className="w-4 h-4 text-[var(--theme-accent)]" />
            <span className="text-[var(--store-text-secondary)] uppercase">Ends in</span>
            <span className="px-2 py-1 rounded bg-slate-900 text-white">{hrs}</span>
            <span>:</span>
            <span className="px-2 py-1 rounded bg-slate-900 text-white">{mins}</span>
            <span>:</span>
            <span className="px-2 py-1 rounded bg-slate-900 text-white">{secs}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {dealItems.map((p) => (
            <FlagshipProductCard
              key={p.id}
              product={p}
              themeCode={themeCode}
              storeSlug={storeSlug}
              locale={locale}
              isAdding={addingId === p.id}
              isAdded={addedId === p.id}
              getLink={getLink}
              onQuickAdd={onQuickAdd}
              onQuickView={onQuickView}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

/**
 * Reusable Dynamic Category Gallery (Distinct Layouts per Theme)
 */
export const CategoryGallerySection: React.FC<{
  categories: any[];
  products: any[];
  activeCategory: string;
  onSelectCategory: (id: string) => void;
  themeCode: FlagshipThemeCode;
  title?: string;
}> = ({
  categories,
  products,
  activeCategory,
  onSelectCategory,
  themeCode,
  title = 'Explore Categories',
}) => {
  if (!categories || categories.length === 0) return null;
  const catImageMap = deriveCategoryImageMap(categories, products);

  const renderResetLink = () =>
    activeCategory !== 'all' ? (
      <button
        type="button"
        onClick={() => onSelectCategory('all')}
        className="text-xs font-bold hover:underline cursor-pointer"
        style={{ color: 'var(--theme-accent)' }}
      >
        View All ({products.length})
      </button>
    ) : null;

  // 1. MODERN EDITORIAL: Clean compact square photographic strip (up to 6 columns, museum captions)
  if (themeCode === 'modern_editorial') {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex items-end justify-between border-b border-[var(--store-border)] pb-3">
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-[var(--theme-accent)] font-semibold block">
              Browse By Edit
            </span>
            <h2 className="text-xl sm:text-2xl font-theme-heading font-normal">{title}</h2>
          </div>
          {renderResetLink()}
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {categories.slice(0, 6).map((cat) => {
            const selected = activeCategory === cat.id;
            const img = catImageMap[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(selected ? 'all' : cat.id)}
                className="group text-center space-y-2 cursor-pointer"
              >
                <div
                  className={`aspect-square w-full overflow-hidden border transition ${
                    selected
                      ? 'border-[var(--theme-primary)] ring-2 ring-[var(--theme-accent)]'
                      : 'border-[var(--store-border)] group-hover:border-[var(--theme-primary)]'
                  } bg-[var(--store-surface)] store-surface`}
                >
                  {img ? (
                    <SafeImage
                      src={img}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-theme-heading text-lg opacity-45">
                      {cat.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>
                <span
                  className={`block text-[11px] sm:text-xs font-medium truncate ${
                    selected ? 'font-bold text-[var(--theme-primary)] underline underline-offset-4' : ''
                  }`}
                >
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  // 2. MODERN COMMERCE: Market-style framed thumbnails + solid accent bottom pill buttons
  if (themeCode === 'modern_commerce') {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--theme-accent)] block">
              Shop By Department
            </span>
            <h2 className="text-xl sm:text-2xl font-theme-heading font-extrabold">{title}</h2>
          </div>
          {renderResetLink()}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.slice(0, 6).map((cat) => {
            const selected = activeCategory === cat.id;
            const img = catImageMap[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(selected ? 'all' : cat.id)}
                className={`group rounded-2xl border p-2.5 bg-[var(--store-surface)] store-surface flex flex-col gap-2.5 transition cursor-pointer hover:shadow-md ${
                  selected ? 'border-[var(--theme-primary)] ring-2 ring-[var(--theme-accent)]' : 'border-[var(--store-border)]'
                }`}
              >
                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-slate-100/80">
                  {img ? (
                    <SafeImage
                      src={img}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bold text-lg opacity-35">
                      {cat.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>
                <span
                  data-theme-tone={selected ? 'primary' : 'accent'}
                  className="w-full py-1.5 px-2 rounded-lg text-[11px] font-bold text-center truncate shadow-2xs"
                  style={
                    selected
                      ? undefined
                      : { backgroundColor: 'var(--theme-primary)', color: 'var(--theme-on-primary)' }
                  }
                >
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  // 3. LUXURY BOUTIQUE: Centered delicate maison frames & refined minimal labels
  if (themeCode === 'luxury_boutique') {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-1.5 relative">
          <span className="text-[10px] uppercase tracking-[0.28em] text-[var(--theme-accent)] font-semibold block">
            Maison Archives
          </span>
          <h2 className="text-2xl sm:text-3xl font-theme-heading font-normal">{title}</h2>
          {activeCategory !== 'all' && (
            <div className="pt-1">{renderResetLink()}</div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.slice(0, 8).map((cat) => {
            const selected = activeCategory === cat.id;
            const img = catImageMap[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(selected ? 'all' : cat.id)}
                className={`group p-3 sm:p-4 border transition cursor-pointer bg-[var(--store-surface)] store-surface text-center space-y-3 ${
                  selected
                    ? 'border-[var(--theme-primary)] ring-1 ring-[var(--theme-accent)]'
                    : 'border-[var(--store-border)] hover:border-[var(--theme-accent)]'
                }`}
              >
                <div className="aspect-square w-full overflow-hidden bg-stone-100/70">
                  {img ? (
                    <SafeImage
                      src={img}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-theme-heading text-2xl opacity-35">
                      {cat.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="space-y-0.5">
                  <span className="font-theme-heading text-xs sm:text-sm block truncate">
                    {cat.name}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--store-text-secondary)] block">
                    {cat.visibleProductCount ?? cat._count?.products ?? 0} Pieces
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  // 4. ORGANIC NATURAL: Dark-scrim photographic landscape tiles with centered typography
  if (themeCode === 'organic_natural') {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--theme-accent)] block">
              Curated Essentials
            </span>
            <h2 className="text-2xl sm:text-3xl font-theme-heading">{title}</h2>
          </div>
          {renderResetLink()}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {categories.slice(0, 4).map((cat) => {
            const selected = activeCategory === cat.id;
            const img = catImageMap[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(selected ? 'all' : cat.id)}
                className={`group relative aspect-[4/3] rounded-3xl overflow-hidden text-center cursor-pointer border transition ${
                  selected
                    ? 'border-[var(--theme-primary)] ring-2 ring-[var(--theme-accent)]'
                    : 'border-[var(--store-border)]'
                }`}
              >
                {img ? (
                  <SafeImage
                    src={img}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                ) : (
                  <div className="w-full h-full bg-emerald-950/80" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/20 group-hover:from-black/80 transition" />
                <div className="absolute inset-0 p-4 flex flex-col items-center justify-center text-white space-y-1.5">
                  <span className="font-theme-heading text-base sm:text-xl leading-tight drop-shadow">
                    {cat.name}
                  </span>
                  <span className="px-3 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-semibold uppercase tracking-widest border border-white/25">
                    Explore ({cat.visibleProductCount ?? cat._count?.products ?? 0})
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  // 5. BOLD CREATIVE / PASTEL STUDIO: Sleek rounded-xl photographic tile mosaic (Template #5 aesthetic)
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--theme-accent)] block">
            Curated Picks
          </span>
          <h2 className="text-xl sm:text-2xl font-theme-heading font-bold tracking-tight">
            {title}
          </h2>
        </div>
        {renderResetLink()}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {categories.slice(0, 10).map((cat) => {
          const selected = activeCategory === cat.id;
          const img = catImageMap[cat.id];
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(selected ? 'all' : cat.id)}
              className={`group relative aspect-[4/3] rounded-xl overflow-hidden text-left border transition cursor-pointer bg-[var(--store-surface)] store-surface ${
                selected
                  ? 'border-[var(--theme-accent)] ring-2 ring-[var(--theme-accent)]/40 shadow-md'
                  : 'border-[var(--store-border)] hover:shadow-md'
              }`}
            >
              {img ? (
                <SafeImage
                  src={img}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-bold text-xl opacity-35">
                  {cat.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-3 py-2 flex items-center justify-between gap-1 text-white">
                <span className="font-bold text-xs truncate drop-shadow">
                  {cat.name}
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-white/25 backdrop-blur-sm shrink-0">
                  {cat.visibleProductCount ?? cat._count?.products ?? 0}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

/**
 * Brand Story & Merchant Benefits Section (100% Universal Across Business Domains)
 */
export const BrandStorySection: React.FC<{
  store: any;
  themeConfig: any;
  themeCode: FlagshipThemeCode;
  fallbackImage?: string;
  storyLinkHref: string;
}> = ({ store, themeConfig, themeCode, fallbackImage, storyLinkHref }) => {
  const about = themeConfig?.pages?.about || {};
  const bannerUrl = about.bannerUrl || themeConfig?.pages?.home?.heroBannerUrl || fallbackImage;
  const tagline = about.tagline || 'Crafted with care and built for everyday trust.';
  const storyP1 =
    about.storyParagraph1 ||
    `Welcome to ${store.name}. Every offering in our store is curated directly by our team to deliver authentic quality, transparent pricing, and attentive support.`;
  const values =
    Array.isArray(about.values) && about.values.length > 0
      ? about.values
      : [
          { title: 'Verified Quality', desc: 'Inspected carefully before every dispatch.' },
          { title: 'Direct Support', desc: 'Responsive assistance directly from our store team.' },
          { title: 'Reliable Delivery', desc: 'Protected packaging with pan-India tracking.' },
        ];

  return (
    <section id="story" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div
        className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-10 border border-[var(--store-border)] bg-[var(--store-surface)] store-surface ${
          themeCode === 'organic_natural'
            ? 'rounded-[2rem]'
            : themeCode === 'bold_creative'
            ? 'rounded-2xl bg-gradient-to-r from-[#FFF5F8] via-white to-[#EEF2FF] shadow-xs'
            : themeCode === 'modern_editorial' || themeCode === 'luxury_boutique'
            ? 'rounded-none'
            : 'rounded-2xl'
        }`}
      >
        <div className="lg:col-span-6 space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--theme-accent)] block">
            Our Story • {store.name}
          </span>
          <h2 className="text-2xl sm:text-4xl font-theme-heading font-bold leading-tight">
            {tagline}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--store-text-secondary)] leading-relaxed">
            {storyP1}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {values.slice(0, 3).map((v: any, idx: number) => (
              <div
                key={idx}
                className="p-3 rounded-xl border border-[var(--store-border)] bg-black/[0.02] space-y-1"
              >
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
                  <span className="truncate">{v.title}</span>
                </div>
                <p className="text-[11px] text-[var(--store-text-secondary)] line-clamp-2">{v.desc}</p>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <Link
              href={storyLinkHref}
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider hover:underline"
              style={{ color: 'var(--theme-primary)' }}
            >
              <span>Read Full Brand Story</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div
            className={`aspect-[4/3] w-full overflow-hidden border border-[var(--store-border)] bg-black/5 ${
              themeCode === 'organic_natural'
                ? 'rounded-3xl'
                : themeCode === 'modern_editorial' || themeCode === 'luxury_boutique'
                ? 'rounded-none'
                : 'rounded-xl'
            }`}
          >
            {bannerUrl ? (
              <SafeImage
                src={bannerUrl}
                alt={store.name}
                fallbackTitle={store.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-8 text-center">
                <span className="font-theme-heading text-2xl">{store.name}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * Customer Testimonial Slider
 */
export const CustomerTestimonialSlider: React.FC<{
  storeName: string;
  reviews?: any[];
}> = ({ storeName, reviews }) => {
  const defaultSlides = [
    {
      author: 'Verified Shopper',
      rating: 5,
      quote: `Ordered from ${storeName} and received crisp packaging, authentic quality, and quick delivery updates.`,
      tag: 'Verified Purchase',
    },
    {
      author: 'Repeat Customer',
      rating: 5,
      quote: `Clean product details, straightforward checkout, and responsive customer support directly from the store.`,
      tag: 'Repeat Buyer',
    },
    {
      author: 'Pan-India Customer',
      rating: 5,
      quote: `Exactly as pictured on the storefront — reliable quality and safe doorstep delivery.`,
      tag: 'Fast Dispatch',
    },
  ];

  const items =
    Array.isArray(reviews) && reviews.length > 0
      ? reviews.slice(0, 5).map((r: any) => ({
          author: r.customerName || 'Verified Shopper',
          rating: Number(r.rating || 5),
          quote: r.comment || r.title || `Great experience shopping at ${storeName}.`,
          tag: 'Verified Review',
        }))
      : defaultSlides;

  const [idx, setIdx] = useState(0);
  const current = items[idx % items.length];

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-[var(--store-border)] bg-[var(--store-surface)] store-surface p-6 sm:p-10 text-center space-y-5 shadow-xs relative">
        <Quote className="w-7 h-7 mx-auto opacity-35 text-[var(--theme-accent)]" />

        <div className="flex items-center justify-center gap-1">
          {Array.from({ length: current.rating }).map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
          ))}
        </div>

        <p className="text-base sm:text-xl font-theme-heading max-w-2xl mx-auto leading-relaxed">
          &ldquo;{current.quote}&rdquo;
        </p>

        <div className="text-xs text-[var(--store-text-secondary)] font-semibold uppercase tracking-widest">
          {current.author} • {current.tag}
        </div>

        {items.length > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              aria-label="Previous testimonial"
              onClick={() => setIdx((p) => (p - 1 + items.length) % items.length)}
              className="w-8 h-8 rounded-full border border-[var(--store-border)] flex items-center justify-center hover:bg-black/5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 px-2">
              {items.map((_, dotIdx) => (
                <button
                  key={dotIdx}
                  type="button"
                  aria-label={`Testimonial ${dotIdx + 1}`}
                  onClick={() => setIdx(dotIdx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    dotIdx === idx % items.length ? 'w-6 bg-[var(--theme-primary)]' : 'w-2 bg-[var(--store-border)]'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next testimonial"
              onClick={() => setIdx((p) => (p + 1) % items.length)}
              className="w-8 h-8 rounded-full border border-[var(--store-border)] flex items-center justify-center hover:bg-black/5 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

/**
 * Photographic Mid-Page Promotional Banners (Distinct Layouts per Theme)
 */
export const PromotionalSpotlightBanner: React.FC<{
  storeName: string;
  themeCode: FlagshipThemeCode;
  headline?: string;
  subtitle?: string;
  ctaHref: string;
  backgroundImage?: string;
  secondaryImage?: string;
}> = ({
  storeName,
  themeCode,
  headline,
  subtitle,
  ctaHref,
  backgroundImage,
  secondaryImage,
}) => {
  // LUXURY BOUTIQUE & MODERN EDITORIAL: Luminous soft-faded photographic campaign banner
  if ((themeCode === 'luxury_boutique' || themeCode === 'modern_editorial') && backgroundImage) {
    const isLuxury = themeCode === 'luxury_boutique';
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative min-h-[220px] sm:min-h-[280px] overflow-hidden border border-[var(--store-border)] flex items-center bg-[var(--store-surface)]">
          <SafeImage
            src={backgroundImage}
            alt={storeName}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className={`absolute inset-0 ${
              isLuxury
                ? 'bg-gradient-to-l from-[#FFF9FA]/95 via-[#FFF9FA]/75 to-transparent'
                : 'bg-gradient-to-r from-white/95 via-white/80 to-transparent'
            }`}
          />
          <div className={`relative z-10 p-6 sm:p-10 max-w-lg space-y-3 text-slate-900 ${isLuxury ? 'ml-auto text-right' : ''}`}>
            <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--theme-accent)] block">
              {storeName} Signature Edit
            </span>
            <h3 className="text-2xl sm:text-3xl font-theme-heading font-normal leading-tight">
              {headline || 'Timeless Craft, Modern Design'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {subtitle || 'Explore our signature catalog releases crafted for lasting everyday value.'}
            </p>
            <Link
              data-theme-tone="primary"
              data-theme-btn="true"
              href={ctaHref}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-[0.18em] hover:opacity-90 transition shadow-sm"
            >
              <span>Discover</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // BOLD CREATIVE & MODERN COMMERCE: Dual Split Photographic Lookbook / Offer Cards
  if ((themeCode === 'bold_creative' || themeCode === 'modern_commerce') && backgroundImage) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          <Link
            href={ctaHref}
            className="group relative min-h-[200px] sm:min-h-[240px] rounded-2xl overflow-hidden border border-[var(--store-border)] shadow-xs hover:shadow-lg flex items-end p-5 sm:p-7 transition"
          >
            <SafeImage
              src={backgroundImage}
              alt={storeName}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <div className="relative z-10 text-white space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-rose-200">
                Featured Highlight
              </span>
              <h3 className="text-lg sm:text-2xl font-theme-heading font-bold leading-snug">
                {headline || `Curated from ${storeName}`}
              </h3>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold underline underline-offset-4 pt-1">
                Explore Collection <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>

          <Link
            href={ctaHref}
            className="group relative min-h-[200px] sm:min-h-[240px] rounded-2xl overflow-hidden border border-[var(--store-border)] shadow-xs hover:shadow-lg flex items-end p-5 sm:p-7 transition"
          >
            {secondaryImage ? (
              <SafeImage
                src={secondaryImage}
                alt={`${storeName} showcase`}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            ) : (
              <div data-theme-tone="primary" className="absolute inset-0" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <div className="relative z-10 text-white space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-200">
                Catalog Favorites
              </span>
              <h3 className="text-lg sm:text-2xl font-theme-heading font-bold leading-snug">
                {subtitle || 'Popular Bestsellers & Everyday Picks'}
              </h3>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold underline underline-offset-4 pt-1">
                Browse Catalog <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        </div>
      </section>
    );
  }

  // Fallback & ORGANIC NATURAL clean rounded showcase banner
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div
        data-theme-tone="primary"
        className={`relative overflow-hidden p-7 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-md ${
          themeCode === 'bold_creative'
            ? 'border-2 border-black shadow-[8px_8px_0px_0px_var(--theme-accent)]'
            : themeCode === 'organic_natural'
            ? 'rounded-[2rem]'
            : themeCode === 'modern_editorial' || themeCode === 'luxury_boutique'
            ? 'rounded-none'
            : 'rounded-2xl'
        }`}
      >
        <div className="space-y-2 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest opacity-85">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{storeName} Spotlight</span>
          </div>
          <h3 className="text-2xl sm:text-4xl font-theme-heading font-bold tracking-tight">
            {headline || `Curated Highlights from ${storeName}`}
          </h3>
          <p className="text-xs sm:text-sm opacity-90">
            {subtitle || 'Explore our full collection, limited releases, and everyday customer favorites.'}
          </p>
        </div>

        <Link
          href={ctaHref}
          className="px-7 py-3.5 rounded-full bg-white text-slate-950 font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 shrink-0 self-start md:self-auto shadow hover:opacity-90 transition relative z-10"
        >
          <span>Shop All Items</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
};

/**
 * Radial Highlights / Benefits Diagram (Especially signature for Organic & Natural + Story Showcase)
 * Renders circular focal showcase photo flanked by 4 live merchant values/pillars.
 */
export const BenefitsRadialShowcase: React.FC<{
  store: any;
  themeConfig: any;
  themeCode: FlagshipThemeCode;
  focalImage?: string;
  secondaryImages?: string[];
}> = ({ store, themeConfig, themeCode, focalImage, secondaryImages = [] }) => {
  const about = themeConfig?.pages?.about || {};
  const rawValues: Array<{ title: string; desc: string }> =
    Array.isArray(about.values) && about.values.length > 0
      ? about.values
      : [
          { title: '100% Authentic Sourcing', desc: 'Verified origin and strict quality checks before packing.' },
          { title: 'Thoughtful Craftsmanship', desc: 'Designed and handled with care by our specialist team.' },
          { title: 'Protective Packaging', desc: 'Safe doorstep arrival across serviceable pin codes.' },
          { title: 'Direct Store Support', desc: 'Fast assistance from the merchant who knows your order.' },
        ];

  const pillars = [
    rawValues[0] || { title: 'Verified Quality', desc: 'Checked before every dispatch.' },
    rawValues[1] || { title: 'Direct Merchant Care', desc: 'Real help when you need it.' },
    rawValues[2] || { title: 'Insured Pan-India Shipping', desc: 'Tracked delivery to your door.' },
    {
      title: 'Storefront Promise',
      desc: about.missionText || `Built to deliver lasting value from ${store.name}.`,
    },
  ];

  // Organic Natural uses the circular radial botanical hub; Modern Editorial shows a crisp 5-tile visual gallery strip below
  if (themeCode === 'organic_natural') {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2.25rem] border border-[var(--store-border)] bg-[var(--store-surface)] store-surface p-6 sm:p-12 space-y-8">
          <div className="text-center space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--theme-accent)] block">
              Why Choose {store.name}
            </span>
            <h2 className="text-2xl sm:text-4xl font-theme-heading">
              Signature Benefits & Store Standards
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 space-y-5 order-2 lg:order-1">
              {pillars.slice(0, 2).map((p, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border border-[var(--store-border)] bg-black/[0.02] flex items-start gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-[var(--theme-primary)] text-[var(--theme-on-primary)] flex items-center justify-center shrink-0 text-xs font-bold">
                    0{idx + 1}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">{p.title}</h3>
                    <p className="text-xs text-[var(--store-text-secondary)] mt-0.5 leading-relaxed">
                      {p.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 flex justify-center order-1 lg:order-2">
              <div className="relative w-56 h-56 sm:w-68 sm:h-68 rounded-full border-4 border-[var(--theme-accent)] p-2 bg-white shadow-xl">
                <div className="w-full h-full rounded-full overflow-hidden bg-stone-100">
                  {focalImage ? (
                    <SafeImage src={focalImage} alt={store.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-theme-heading text-3xl opacity-50">
                      {store.name?.slice(0, 2)}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-5 order-3">
              {pillars.slice(2, 4).map((p, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border border-[var(--store-border)] bg-black/[0.02] flex items-start gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-[var(--theme-primary)] text-[var(--theme-on-primary)] flex items-center justify-center shrink-0 text-xs font-bold">
                    0{idx + 3}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">{p.title}</h3>
                    <p className="text-xs text-[var(--store-text-secondary)] mt-0.5 leading-relaxed">
                      {p.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Editorial Craft Mosaic row for Modern Editorial when merchant has multiple product visuals
  if (themeCode === 'modern_editorial' && secondaryImages.length >= 2) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--store-border)] pb-3">
          <h3 className="text-lg sm:text-xl font-theme-heading">Lookbook & Craft Highlights</h3>
          <span className="text-[11px] uppercase tracking-[0.2em] text-[var(--store-text-secondary)]">
            Curated Visuals
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {secondaryImages.slice(0, 4).map((imgUrl, idx) => (
            <div key={idx} className="aspect-square overflow-hidden border border-[var(--store-border)] bg-stone-100">
              <SafeImage
                src={imgUrl}
                alt={`${store.name} highlight ${idx + 1}`}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return null;
};
