import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { X, Plus, Minus, ShoppingBag, Check, ArrowRight, MessageSquare } from 'lucide-react';
import { SafeImage } from '../ui/SafeImage';
import { formatPaise } from '@simply/ui';
import { extractProductImages, extractProductPricing } from './theme-utils';

interface ProductQuickViewModalProps {
  product: any | null;
  storeSlug: string;
  onClose: () => void;
  onAddToCart: (product: any, variant: any, quantity: number) => Promise<void>;
  getLink: (path: string) => string;
}

export const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({
  product,
  storeSlug,
  onClose,
  onAddToCart,
  getLink,
}) => {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setSelectedImageIdx(0);
    setQty(product?.minOrderQuantity ? Math.max(1, Number(product.minOrderQuantity)) : 1);
    setAdded(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const images = extractProductImages(product);
  const pricing = extractProductPricing(product);
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const activeVariant = variants[selectedVariantIdx] || pricing.primaryVariant;
  const pricePaise = Number(activeVariant?.pricePaise ?? pricing.pricePaise ?? 0);
  const comparePaise = activeVariant?.compareAtPricePaise ?? pricing.comparePaise;
  const title = product.name || product.title || 'Product';
  const stockQty = activeVariant?.inventory?.availableQuantity ?? activeVariant?.inventory?.stockOnHand;
  const outOfStock = stockQty !== undefined && Number(stockQty) <= 0;

  const handleConfirmAdd = async () => {
    setSubmitting(true);
    try {
      await onAddToCart(product, activeVariant, qty);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${title}`}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-[var(--store-surface)] store-surface border border-[var(--store-border)] rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-black/70 text-white hover:bg-black flex items-center justify-center transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Image Showcase */}
        <div className="md:col-span-6 bg-black/5 flex flex-col justify-between p-4 gap-3">
          <div className="aspect-square rounded-xl overflow-hidden bg-white flex items-center justify-center border border-[var(--store-border)]">
            <SafeImage
              src={images[selectedImageIdx]}
              alt={title}
              fallbackTitle={title}
              className="w-full h-full object-contain p-2"
            />
          </div>
          {images.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto">
              {images.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 bg-white cursor-pointer ${
                    idx === selectedImageIdx ? 'border-[var(--theme-primary)]' : 'border-transparent opacity-70'
                  }`}
                >
                  <SafeImage src={url} alt={`${title} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Purchase Controls */}
        <div className="md:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-4 overflow-y-auto">
          <div className="space-y-3">
            {product.category?.name && (
              <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--store-text-secondary)] block">
                {product.category.name}
              </span>
            )}
            <h3 className="text-xl sm:text-2xl font-theme-heading font-bold leading-snug">
              {title}
            </h3>

            {!pricing.isEnquiryOnly && (
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-bold font-mono">{formatPaise(pricePaise)}</span>
                {comparePaise && comparePaise > pricePaise && (
                  <span className="text-sm text-[var(--store-text-secondary)] line-through">
                    {formatPaise(comparePaise)}
                  </span>
                )}
              </div>
            )}

            {product.description && (
              <p className="text-xs sm:text-sm text-[var(--store-text-secondary)] leading-relaxed line-clamp-4">
                {product.description}
              </p>
            )}

            {variants.length > 1 && (
              <div className="space-y-1.5 pt-2">
                <span className="text-xs font-semibold block">Select Option</span>
                <div className="flex flex-wrap gap-2">
                  {variants.map((v: any, idx: number) => (
                    <button
                      key={v.id || idx}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        idx === selectedVariantIdx
                          ? 'border-[var(--theme-primary)] bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                          : 'border-[var(--store-border)] hover:opacity-80'
                      }`}
                    >
                      {v.title || v.name || v.sku || `Option ${idx + 1}`}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-[var(--store-border)]">
            {!pricing.isEnquiryOnly && (
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-[var(--store-border)] rounded-xl overflow-hidden">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-2.5 hover:bg-black/5 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-bold font-mono">{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => q + 1)}
                    className="p-2.5 hover:bg-black/5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  data-theme-tone="primary"
                  data-theme-btn="true"
                  disabled={submitting || outOfStock}
                  onClick={handleConfirmAdd}
                  className="flex-1 py-3 px-4 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition disabled:opacity-50 cursor-pointer"
                >
                  {outOfStock ? (
                    <span>Out of Stock</span>
                  ) : added ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>{submitting ? 'Adding...' : 'Add to Cart'}</span>
                    </>
                  )}
                </button>
              </div>
            )}

            <Link
              href={getLink(`/store/${storeSlug}/product/${product.id}`)}
              onClick={onClose}
              className="w-full py-2.5 px-4 rounded-xl border border-[var(--store-border)] text-xs font-semibold flex items-center justify-center gap-2 hover:bg-black/5 transition"
            >
              {pricing.isEnquiryOnly ? <MessageSquare className="w-3.5 h-3.5" /> : null}
              <span>{pricing.isEnquiryOnly ? 'Send Product Enquiry' : 'View Full Product Details'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
