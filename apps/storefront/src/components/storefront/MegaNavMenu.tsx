import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown, ArrowRight, Sparkles, Grid } from 'lucide-react';
import { SafeImage } from '../ui/SafeImage';
import { formatPaise } from '@simply/ui';
import { deriveCategoryImageMap, extractProductCoverImage, extractProductPricing } from './theme-utils';

interface MegaNavMenuProps {
  storeSlug: string;
  storeName: string;
  categories: any[];
  products: any[];
  getLink: (path: string) => string;
  label?: string;
}

export const MegaNavMenu: React.FC<MegaNavMenuProps> = ({
  storeSlug,
  storeName,
  categories,
  products,
  getLink,
  label = 'Collections',
}) => {
  const [open, setOpen] = useState(false);
  const closeTimeoutRef = useRef<number | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

  if (!categories || categories.length === 0) {
    return (
      <Link
        href={getLink(`/store/${storeSlug}/products`)}
        className="hover:text-[var(--store-text-primary)] transition"
      >
        {label}
      </Link>
    );
  }

  const catImages = deriveCategoryImageMap(categories, products);
  const spotlightProduct = products?.[0];
  const spotlightCover = spotlightProduct ? extractProductCoverImage(spotlightProduct) : undefined;
  const spotlightPricing = spotlightProduct ? extractProductPricing(spotlightProduct) : null;

  const handleMouseEnter = () => {
    if (closeTimeoutRef.current) window.clearTimeout(closeTimeoutRef.current);
    setOpen(true);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = window.setTimeout(() => setOpen(false), 160);
  };

  return (
    <div
      ref={wrapperRef}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 hover:text-[var(--store-text-primary)] transition cursor-pointer"
      >
        <span>{label}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className="fixed left-1/2 -translate-x-1/2 top-[calc(100%+4px)] w-[min(92vw,760px)] z-50 bg-[var(--store-surface)] store-surface border border-[var(--store-border)] rounded-2xl shadow-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-5 animate-fadeInDown"
          style={{ position: 'absolute', top: 'calc(100% + 10px)' }}
        >
          {/* Left Categories Grid */}
          <div className={spotlightProduct ? 'md:col-span-8 space-y-3' : 'md:col-span-12 space-y-3'}>
            <div className="flex items-center justify-between border-b border-[var(--store-border)] pb-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--store-text-secondary)] flex items-center gap-1.5">
                <Grid className="w-3.5 h-3.5" />
                <span>Browse by Category</span>
              </span>
              <Link
                href={getLink(`/store/${storeSlug}/products`)}
                onClick={() => setOpen(false)}
                className="text-[11px] font-bold flex items-center gap-1 hover:underline"
                style={{ color: 'var(--theme-accent)' }}
              >
                <span>View Full Catalog</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
              {categories.slice(0, 10).map((cat: any) => (
                <Link
                  key={cat.id}
                  href={getLink(`/store/${storeSlug}/products?category=${encodeURIComponent(cat.id)}`)}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 p-2 rounded-xl border border-transparent hover:border-[var(--store-border)] hover:bg-black/5 transition group"
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-black/5 shrink-0 border border-[var(--store-border)] flex items-center justify-center">
                    {catImages[cat.id] ? (
                      <SafeImage
                        src={catImages[cat.id]}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                      />
                    ) : (
                      <span className="text-xs font-bold text-[var(--store-text-secondary)]">
                        {cat.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold block truncate text-[var(--store-text-primary)]">
                      {cat.name}
                    </span>
                    <span className="text-[10px] text-[var(--store-text-secondary)] block">
                      {cat.visibleProductCount ?? cat._count?.products ?? 0} items
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Right Spotlight Featured Product */}
          {spotlightProduct && (
            <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-[var(--store-border)] pt-3 md:pt-0 md:pl-4 flex flex-col justify-between">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[var(--store-text-secondary)]">
                  <Sparkles className="w-3 h-3" style={{ color: 'var(--theme-accent)' }} />
                  <span>Featured Pick</span>
                </span>
                <Link
                  href={getLink(`/store/${storeSlug}/product/${spotlightProduct.id}`)}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl overflow-hidden border border-[var(--store-border)] group bg-black/5"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <SafeImage
                      src={spotlightCover}
                      alt={spotlightProduct.name || storeName}
                      fallbackTitle={spotlightProduct.name || storeName}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  </div>
                  <div className="p-2.5 bg-[var(--store-surface)]">
                    <p className="text-xs font-bold line-clamp-1 text-[var(--store-text-primary)]">
                      {spotlightProduct.name || spotlightProduct.title}
                    </p>
                    {spotlightPricing && !spotlightPricing.isEnquiryOnly && (
                      <p className="text-xs font-mono font-bold mt-0.5" style={{ color: 'var(--theme-accent)' }}>
                        {formatPaise(spotlightPricing.pricePaise)}
                      </p>
                    )}
                  </div>
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
