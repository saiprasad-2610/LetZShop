import { getPublicStoreUrl } from '@simply/types';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ShoppingBag, Search, Menu, X, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { getWordmark, isFlagshipTheme } from '@simply/ui';
import { useStorefrontI18n, StorefrontLanguageSelect } from '@simply/i18n';
import { logWhatsappEnquiry } from '../utils/enquiry';
import { AnnouncementMarquee } from './AnnouncementMarquee';
import { MobileCart } from './MobileCart';
import { MegaNavMenu } from './storefront/MegaNavMenu';

interface StoreHeaderProps {
  store: any;
  themeConfig?: any;
  categories?: any[];
  products?: any[];
}

export const StoreHeader: React.FC<StoreHeaderProps> = ({ store, themeConfig, categories = [], products = [] }) => {
  const router = useRouter();
  const { itemCount } = useCart();
  const { t } = useStorefrontI18n();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const themeCode = themeConfig?.themeId || 'atelier';
  const announcement = themeConfig?.announcement;
  const wordmark = getWordmark(store.name || 'Store');
  const slug = store.slug;
  const logoSize = Number(themeConfig?.logoSize) || Number(store?.branding?.logoSize) || 40;
  const storeNameSize = Number(themeConfig?.storeNameSize) || Number(store?.branding?.storeNameSize) || 18;

  const getQueryPath = (path: string) => {
    const params = new URLSearchParams();
    if (
      router.query.preview === 'true' ||
      (typeof window !== 'undefined' && sessionStorage.getItem('simply_merchant_preview') === 'true')
    ) {
      params.set('preview', 'true');
    }
    const secret =
      (typeof router.query.previewSecret === 'string' && router.query.previewSecret.trim() ? router.query.previewSecret.trim() : undefined) ||
      (typeof router.query.preview === 'string' && router.query.preview !== 'true' && router.query.preview.trim() ? router.query.preview.trim() : undefined) ||
      (typeof window !== 'undefined' ? sessionStorage.getItem('simply_merchant_preview_secret') || undefined : undefined);
    if (secret) params.set('previewSecret', secret);
    if (router.query.embedded === 'true') params.set('embedded', 'true');
    const qs = params.toString();
    return qs ? `${path}?${qs}` : path;
  };

  // Resolve theme announcement styling & content
  const isAnnouncementEnabled = announcement ? announcement.enabled !== false : true;
  const isFloating = Boolean(announcement?.floating);

  const getThemeAnnouncementDefault = () => {
    switch (themeCode) {
      case 'foundry':
        return 'GSTIN REGISTERED • ISO 9001:2015 COMPLIANT • DIRECT FACTORY SUPPLY';
      case 'pulse':
        return '⚡ LIMITED DROP ONLINE NOW • FREE PAN-INDIA EXPRESS SHIPPING OVER ₹999 • 100% AUTHENTIC';
      case 'harvest':
        return '🌿 Pure & Handcrafted Daily • No Artificial Preservatives • Fresh Dispatch Within 24 Hours';
      case 'habitat':
        return 'Artisanal Living & Contemporary Furnishings • Pan-India White-Glove Logistics';
      case 'atelier':
        return 'Haute Joaillerie & Timeless Craftsmanship • Hallmarked 100% Certified';
      case 'horizon':
        return 'ENTERPRISE HERITAGE & INNOVATION • ISO CERTIFIED • PAN-INDIA & GLOBAL LOGISTICS';
      case 'canvas':
        return 'CINEMATIC FLAGSHIP RELEASE • DIRECT ARCHIVE DISPATCH • 100% VERIFIED AUTHENTIC';
      case 'modern_editorial':
        return 'SEASONAL EDIT NOW LIVE • CURATED COLLECTIONS • COMPLIMENTARY INSURED SHIPPING';
      case 'modern_commerce':
        return '⚡ FLASH DEALS ACTIVE • EXPRESS PAN-INDIA DISPATCH • 100% AUTHENTIC CATALOG';
      case 'luxury_boutique':
        return 'PRIVATE MAISON ARCHIVE • SIGNATURE ARTISANAL EDITIONS • INSURED COURIER';
      case 'organic_natural':
        return '🌿 PURE & MINDFULLY CRAFTED • SMALL-BATCH DISPATCH • ZERO COMPROMISE';
      case 'bold_creative':
        return 'STUDIO DROP LIVE NOW // LIMITED EDITION RELEASES // EXPRESS DISPATCH';
      default:
        return 'Complimentary pan-India insured shipping on all orders';
    }
  };

  const displayText = announcement?.text?.trim() ? announcement.text : getThemeAnnouncementDefault();

  const getThemeStripClasses = () => {
    switch (themeCode) {
      case 'foundry':
        return 'bg-slate-900 text-slate-300 text-[11px] font-mono border-b border-slate-800';
      case 'pulse':
        return 'bg-black text-pink-300 text-[11px] font-black tracking-widest border-b border-pink-500/30';
      case 'harvest':
        return 'bg-amber-100/90 text-amber-900 text-[11px] font-medium border-b border-amber-200';
      case 'habitat':
        return 'bg-stone-100 text-stone-700 text-[11px] tracking-wider uppercase font-serif border-b border-stone-200';
      case 'atelier':
        return 'bg-stone-900 text-amber-200/90 text-[10px] tracking-[0.2em] uppercase font-medium border-b border-amber-900/30';
      case 'horizon':
        return 'bg-slate-950 text-sky-300 text-[11px] font-mono tracking-wider border-b border-slate-800';
      case 'canvas':
        return 'bg-black text-amber-300 text-[11px] font-medium tracking-widest uppercase border-b border-amber-900/40';
      case 'modern_editorial':
        return 'bg-[#141414] text-[#F7F5F2] text-[10px] tracking-[0.22em] uppercase font-medium border-b border-stone-800';
      case 'modern_commerce':
        return 'bg-slate-950 text-sky-300 text-[11px] font-semibold tracking-wide border-b border-slate-800';
      case 'luxury_boutique':
        return 'bg-[#1C1815] text-[#E6CFA3] text-[10px] tracking-[0.25em] uppercase font-serif border-b border-amber-900/30';
      case 'organic_natural':
        return 'bg-[#1B4332] text-[#EDF5EB] text-[11px] font-medium tracking-wide border-b border-emerald-900';
      case 'bold_creative':
        return 'bg-[#FF4D00] text-black text-[11px] font-black uppercase tracking-widest border-b-2 border-black';
      default:
        return 'bg-slate-900 text-slate-100 text-xs border-b border-slate-800';
    }
  };


  const resolvedHeaderStyle =
    themeConfig?.headerStyle ||
    (themeCode === 'atelier'
      ? 'minimal-center'
      : themeCode === 'local'
      ? 'quick-search-bar'
      : 'sticky-action');

  const renderBrandWordmark = () => (
    <Link href={getQueryPath(getPublicStoreUrl(String(slug)))} className="flex min-w-0 max-w-full items-center gap-2.5 sm:gap-3 group sm:shrink-0">
      {(themeConfig?.branding?.logoUrl || store?.branding?.logoUrl || store?.logoUrl) ? (
        <img
          src={themeConfig?.branding?.logoUrl || store?.branding?.logoUrl || store?.logoUrl}
          alt={store.name}
          style={{
            width: `${logoSize}px`,
            height: `${logoSize}px`,
            maxHeight: `${logoSize}px`,
            maxWidth: `${logoSize}px`,
          }}
          className="rounded-full object-contain p-0.5 bg-[var(--store-surface)] store-surface border border-gray-200/80 shadow-xs group-hover:scale-105 transition-all shrink-0"
        />
      ) : (
        <span
          style={{
            width: `${logoSize}px`,
            height: `${logoSize}px`,
            fontSize: `${Math.max(10, Math.round(logoSize * 0.4))}px`,
            backgroundColor: 'var(--theme-primary, #111827)', color: 'var(--theme-on-primary)',
          }}
          className={`rounded-lg flex items-center justify-center font-black text-white shadow-xs shrink-0 group-hover:scale-105 transition-all ${
            themeCode === 'atelier' ? 'rounded-none border border-amber-500/50' :
            themeCode === 'pulse' ? 'rounded-none transform -skew-x-6' :
            themeCode === 'foundry' ? 'rounded-sm font-mono' :
            themeCode === 'horizon' ? 'rounded-lg bg-blue-600' :
            themeCode === 'canvas' ? 'rounded-lg bg-slate-900 text-white' : 'rounded-lg'
          }`}
        >
          {wordmark.monogram}
        </span>
      )}

      <div className="flex min-w-0 flex-col text-left">
        <span data-store-name="true"
          style={{
            fontSize: `${storeNameSize}px`,
            color: 'var(--store-text-primary)',
            lineHeight: '1.2',
          }}
          className={`truncate sm:overflow-visible font-bold tracking-tight transition-all ${
            themeCode === 'atelier' ? 'font-serif tracking-wide text-[var(--store-text-primary)] group-hover:text-amber-800' :
            themeCode === 'pulse' ? 'font-black uppercase tracking-tight text-[var(--store-text-primary)] group-hover:text-pink-600' :
            themeCode === 'harvest' ? 'font-serif font-bold tracking-tight text-[var(--store-text-primary)] group-hover:text-emerald-800' :
            themeCode === 'foundry' ? 'font-mono uppercase font-bold tracking-wider text-[var(--store-text-primary)] group-hover:text-sky-600' :
            themeCode === 'habitat' ? 'font-serif tracking-wide font-medium text-[var(--store-text-primary)] group-hover:text-[var(--store-text-primary)]' :
            themeCode === 'canvas' ? 'font-sans font-black uppercase text-[var(--store-text-primary)] group-hover:text-amber-600' :
            themeCode === 'horizon' ? 'font-sans font-bold text-[var(--store-text-primary)] group-hover:text-blue-600' :
            'font-bold text-[var(--store-text-primary)] group-hover:text-blue-700'
          }`}
        >
          {store.name}
        </span>
        <span className="text-[10px] text-[var(--store-text-secondary)] font-mono tracking-wider uppercase -mt-0.5 hidden xs:inline">
          {themeCode === 'harvest' ? 'Pure & Artisanal' :
           themeCode === 'atelier' ? 'Haute Maison' :
           themeCode === 'pulse' ? 'Verified Drop' :
           themeCode === 'foundry' ? 'Direct OEM Supply' :
           themeCode === 'habitat' ? 'Sanctuary Living' :
           themeCode === 'horizon' ? 'Enterprise & Heritage' :
           themeCode === 'canvas' ? 'Cinematic Flagship' :
           themeCode === 'modern_editorial' ? 'Editorial Edit' :
           themeCode === 'modern_commerce' ? 'Express Catalog' :
           themeCode === 'luxury_boutique' ? 'Luxury Boutique' :
           themeCode === 'organic_natural' ? 'Botanical & Pure' :
           themeCode === 'bold_creative' ? 'Creative Studio' : 'Official Store'}
        </span>
      </div>
    </Link>
  );

  const renderNavLinks = (extraClass = '') => (
    <nav className={`items-center gap-6 text-sm font-medium ${
      themeCode === 'atelier' || themeCode === 'modern_editorial' || themeCode === 'luxury_boutique'
        ? 'uppercase text-xs tracking-widest text-[var(--store-text-secondary)]' :
      themeCode === 'foundry' ? 'font-mono text-xs uppercase tracking-wider text-[var(--store-text-primary)]' :
      themeCode === 'pulse' || themeCode === 'bold_creative'
        ? 'font-black uppercase text-xs tracking-wider text-[var(--store-text-primary)]' : 'text-[var(--store-text-secondary)]'
    } ${extraClass}`}>
      <Link href={getQueryPath(getPublicStoreUrl(String(slug)))} className="hover:text-[var(--store-text-primary)] transition">
        {t('storefront.home')}
      </Link>
      {isFlagshipTheme(themeCode) && categories.length > 0 ? (
        <MegaNavMenu
          storeSlug={String(slug)}
          storeName={store.name || 'Store'}
          categories={categories}
          products={products}
          getLink={getQueryPath}
          label={t('storefront.products')}
        />
      ) : (
        <Link href={getQueryPath(`/store/${slug}/products`)} className="hover:text-[var(--store-text-primary)] transition">
          {t('storefront.products')}
        </Link>
      )}
      <Link href={getQueryPath(`/store/${slug}/about`)} className="hover:text-[var(--store-text-primary)] transition">
        {t('storefront.aboutUs')}
      </Link>
    </nav>
  );

  const renderActions = (showSearchIcon = true) => (
    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
      <StorefrontLanguageSelect />
      {showSearchIcon && (
        <Link
          href={getQueryPath(`/store/${slug}/search`)}
          className="p-2 text-[var(--store-text-secondary)] hover:text-[var(--store-text-primary)] hover:bg-[var(--store-surface)] rounded-lg transition"
          title="Search Products"
          aria-label="Search Catalog"
        >
          <Search className="w-5 h-5" />
        </Link>
      )}

      {/* Foundry Specific Quick RFQ Button */}
      {themeCode === 'foundry' && (() => {
        const isSaiRam = (store?.name || '').toLowerCase().includes('sairam') || (store?.slug || '').toLowerCase().includes('sairam');
        const rawWa = (store?.whatsappNumber || store?.supportPhone || '').replace(/[^0-9]/g, '');
        const cleanWa = !isSaiRam && rawWa.includes('9822012345') ? '' : rawWa;
        if (!cleanWa) return null;
        const waNum = cleanWa.startsWith('91') ? cleanWa : `91${cleanWa}`;
        return (
          <a
            href={`https://wa.me/${waNum}?text=Hi%20${encodeURIComponent(store.name)}%2C%20please%20send%20catalog%20and%20quotation`}
            target="_blank"
            rel="noreferrer"
            onClick={() => {
              if (store?.id) {
                logWhatsappEnquiry({
                  storeId: store.id,
                  customerName: 'WhatsApp Buyer',
                  message: `Catalog & quotation enquiry for ${store.name}`,
                });
              }
            }}
            data-theme-btn="true"
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-sky-700 hover:bg-sky-800 text-white font-mono text-xs font-semibold shadow-sm transition"
          >
            <span>Instant RFQ</span>
          </a>
        );
      })()}

      <Link data-theme-tone="primary"
        href={getQueryPath(`/store/${slug}/cart`)}
        data-theme-btn="true"
        className="relative hidden md:flex items-center gap-1.5 px-3 py-2 text-white font-medium text-xs shadow-sm transition hover:opacity-90 store-btn"
        style={{ backgroundColor: 'var(--theme-primary, #111827)', color: 'var(--theme-on-primary)' }}
        aria-label={`Shopping Cart with ${itemCount} items`}
      >
        <ShoppingBag className="w-4 h-4" />
        <span className="hidden sm:inline">
          {themeCode === 'foundry' ? t('navigation.orders') : t('storefront.cart')}
        </span>
        {itemCount > 0 && (
          <span
            className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold text-white ${
              themeCode === 'pulse' ? 'animate-bounce' : ''
            }`}
            style={{ backgroundColor: 'var(--theme-accent, #D97706)', color: 'var(--theme-on-accent)' }}
          >
            {itemCount}
          </span>
        )}
      </Link>
    </div>
  );

  return (
    <>
    <header data-storefront-header className={`sticky top-0 z-40 bg-[var(--store-surface)] store-surface backdrop-blur-md border-b transition shadow-sm ${
      themeCode === 'foundry' ? 'border-slate-300' :
      themeCode === 'pulse' ? 'border-slate-800' :
      themeCode === 'harvest' ? 'border-amber-200' :
      themeCode === 'habitat' ? 'border-stone-200' :
      themeCode === 'atelier' ? 'border-stone-200' :
      themeCode === 'horizon' ? 'border-slate-200' :
      themeCode === 'canvas' ? 'border-slate-200' : 'border-gray-200'
    }`}>
      {/* 1. Universal Top Announcement Bar with Theme Styling & Floating Marquee */}
      {isAnnouncementEnabled && (
        <div
          className={`${getThemeStripClasses()} py-1.5 px-4 overflow-hidden select-none`}
          style={{ borderRadius: 'var(--theme-announcement-radius, 0)' }}
        >
          {isFloating ? (
            <AnnouncementMarquee text={displayText} />
          ) : (
            <div className="max-w-7xl mx-auto flex items-center justify-center text-center truncate">
              <span>{displayText}</span>
            </div>
          )}
        </div>
      )}

      {/* Main Header Container: Distinct Layouts for Header Styles */}
      {resolvedHeaderStyle === 'minimal-center' ? (
        /* Minimal Centered Layout: Nav Left, Centered Brand Logo, Actions Right */
        <div
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2 sm:gap-4 transition-all"
          style={{ minHeight: `${Math.max(64, logoSize + 16)}px` }}
        >
          {/* Left: Mobile Menu (<sm) or Desktop Nav (>=sm) */}
          <div className="flex items-center gap-4 sm:flex-1">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="sm:hidden p-2 text-[var(--store-text-secondary)] hover:text-[var(--store-text-primary)]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            {renderNavLinks('hidden sm:flex')}
          </div>

          {/* Center: Brand Logo & Highlighted Store Name */}
          <div className="flex min-w-0 flex-1 sm:flex-none items-center justify-center sm:shrink-0">
            {renderBrandWordmark()}
          </div>

          {/* Right: Actions */}
          <div className="flex items-center justify-end gap-2 sm:gap-3 sm:flex-1">
            {renderActions(true)}
          </div>
        </div>
      ) : resolvedHeaderStyle === 'quick-search-bar' ? (
        /* Quick Search Bar Layout: Brand Left, Inline Search in Center, Nav/Actions Right */
        <div
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3 sm:gap-4 transition-all"
          style={{ minHeight: `${Math.max(64, logoSize + 16)}px` }}
        >
          {/* Left: Mobile Menu + Brand Logo */}
          <div className="flex min-w-0 flex-1 sm:flex-none items-center gap-2.5 sm:gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="sm:hidden p-2 text-[var(--store-text-secondary)] hover:text-[var(--store-text-primary)]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            {renderBrandWordmark()}
          </div>

          {/* Middle: Prominent Inline Search Bar */}
          <div className="hidden sm:flex flex-1 max-w-md mx-2 lg:mx-4">
            <Link
              href={getQueryPath(`/store/${slug}/search`)}
              className="w-full flex items-center gap-2 bg-[var(--store-surface)] hover:bg-[var(--store-surface)] border border-gray-300 rounded-full px-3.5 py-1.5 text-xs text-[var(--store-text-secondary)] transition shadow-2xs"
            >
              <Search className="w-4 h-4 text-[var(--store-text-secondary)] shrink-0" />
              <span className="truncate">Search products, categories, daily essentials...</span>
            </Link>
          </div>

          {/* Right: Desktop Nav + Action Icons */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {renderNavLinks('hidden lg:flex text-xs uppercase tracking-wider')}
            {renderActions(false)}
          </div>
        </div>
      ) : (
        /* Sticky Action Layout (Default): Brand Left, Desktop Nav Center, Actions Right */
        <div
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2 sm:gap-4 transition-all"
          style={{ minHeight: `${Math.max(64, logoSize + 16)}px` }}
        >
          <div className="flex min-w-0 flex-1 sm:flex-none items-center gap-2.5 sm:gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="sm:hidden p-2 text-[var(--store-text-secondary)] hover:text-[var(--store-text-primary)]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            {renderBrandWordmark()}
          </div>

          {renderNavLinks('hidden sm:flex')}

          {renderActions(true)}
        </div>
      )}

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-gray-100 bg-[var(--store-surface)] store-surface px-4 py-4 space-y-3 shadow-lg">
          {themeCode === 'local' && (
            <div className="mb-3">
              <Link
                href={`/store/${slug}/search`}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center gap-2 bg-[var(--store-surface)] border border-gray-200 rounded-lg px-3 py-2 text-xs text-[var(--store-text-secondary)]"
              >
                <Search className="w-4 h-4 text-[var(--store-text-secondary)]" />
                <span>Search provisions & catalog...</span>
              </Link>
            </div>
          )}

          <Link
            href={getQueryPath(getPublicStoreUrl(String(slug)))}
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-semibold text-[var(--store-text-primary)] py-1"
          >
            {t('storefront.home')}
          </Link>
          <Link
            href={getQueryPath(`/store/${slug}/products`)}
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-semibold text-[var(--store-text-primary)] py-1"
          >
            {t('storefront.products')}
          </Link>
          <Link
            href={getQueryPath(`/store/${slug}/about`)}
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-semibold text-[var(--store-text-primary)] py-1"
          >
            {t('storefront.aboutUs')}
          </Link>
          <Link
            href={getQueryPath(`/store/${slug}/cart`)}
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-semibold text-[var(--store-text-primary)] py-1"
          >
            {t('storefront.cart')} ({itemCount})
          </Link>
          {themeCode === 'foundry' && (() => {
            const isSaiRam = (store?.name || '').toLowerCase().includes('sairam') || (store?.slug || '').toLowerCase().includes('sairam');
            const rawWa = (store?.whatsappNumber || store?.supportPhone || '').replace(/[^0-9]/g, '');
            const cleanWa = !isSaiRam && rawWa.includes('9822012345') ? '' : rawWa;
            if (!cleanWa) return null;
            const waNum = cleanWa.startsWith('91') ? cleanWa : `91${cleanWa}`;
            return (
              <a
                href={`https://wa.me/${waNum}?text=RFQ%20Inquiry%20for%20${encodeURIComponent(store.name)}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  if (store?.id) {
                    logWhatsappEnquiry({
                      storeId: store.id,
                      customerName: 'WhatsApp Buyer',
                      message: `B2B RFQ quotation enquiry for ${store.name}`,
                    });
                  }
                }}
                className="block text-sm font-bold text-sky-700 py-1 font-mono"
              >
                📞 Request B2B Quotation (WhatsApp)
              </a>
            );
          })()}
        </div>
      )}
    </header>
    <MobileCart slug={slug} />
    </>
  );
};
