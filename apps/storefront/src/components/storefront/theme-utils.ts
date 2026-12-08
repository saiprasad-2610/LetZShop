import { FOUNDATIONAL_THEMES, HOMEPAGE_SECTION_REGISTRY } from '@simply/ui';

export interface HeroSlideItem {
  id: string;
  imageUrl: string;
  title?: string;
  subtitle?: string;
  badge?: string;
}

export interface ResolvedHomeSection {
  id: string;
  sectionType: string;
  title?: string;
  isEnabled: boolean;
  sortOrder: number;
}

export function extractProductImages(product: any): string[] {
  const urls: string[] = [];
  const pushUrl = (raw?: string | null) => {
    const clean = typeof raw === 'string' ? raw.trim() : '';
    if (clean && !urls.includes(clean)) urls.push(clean);
  };

  if (Array.isArray(product?.media)) {
    const sorted = [...product.media].sort((a, b) => (a.isPrimary ? -1 : b.isPrimary ? 1 : (a.sortOrder ?? 0) - (b.sortOrder ?? 0)));
    sorted.forEach((m: any) => {
      pushUrl(m?.publicUrl || m?.url || (m?.storageKey ? `/media/file/${m.storageKey}` : ''));
    });
  }
  if (Array.isArray(product?.images)) {
    product.images.forEach((img: any) => pushUrl(typeof img === 'string' ? img : img?.url || img?.publicUrl));
  }
  return urls;
}

export function extractProductCoverImage(product: any): string | undefined {
  return extractProductImages(product)[0];
}

export function extractProductPricing(product: any) {
  const primaryVariant = product?.variants?.[0];
  const pricePaise = Number(product?.basePricePaise ?? primaryVariant?.pricePaise ?? product?.pricePaise ?? 0);
  const comparePaiseRaw = product?.compareAtPricePaise ?? primaryVariant?.compareAtPricePaise;
  const comparePaise = typeof comparePaiseRaw === 'number' && comparePaiseRaw > pricePaise ? comparePaiseRaw : null;
  const discountPercent = comparePaise && pricePaise > 0 ? Math.round(((comparePaise - pricePaise) / comparePaise) * 100) : 0;

  const isEnquiryOnly = product?.mode === 'ENQUIRY_ONLY' || product?.productType === 'ENQUIRY_ONLY';
  const isSellAndEnquiry = product?.mode === 'SELL_AND_ENQUIRY' || product?.productType === 'SELL_AND_ENQUIRY';
  const allowsEnquiry = isEnquiryOnly || isSellAndEnquiry;

  const rawStock = primaryVariant?.inventory?.availableQuantity ?? primaryVariant?.inventory?.stockOnHand ?? primaryVariant?.stock;
  const isOutOfStock = rawStock !== undefined && Number(rawStock) <= 0;

  return {
    primaryVariant,
    pricePaise,
    comparePaise,
    discountPercent,
    isEnquiryOnly,
    allowsEnquiry,
    isOutOfStock,
  };
}

/**
 * Derives 2-4 hero slides dynamically from merchant-uploaded heroSlides, heroBannerUrl,
 * store branding banner, and top product photography. Never hardcodes off-brand product categories.
 */
export function deriveHeroSlides(
  homeConfig: any,
  store: any,
  products: any[]
): HeroSlideItem[] {
  const slides: HeroSlideItem[] = [];
  const seen = new Set<string>();

  const addSlide = (url?: string | null, meta?: { title?: string; subtitle?: string; badge?: string }) => {
    const clean = typeof url === 'string' ? url.trim() : '';
    if (!clean || seen.has(clean) || slides.length >= 4) return;
    seen.add(clean);
    slides.push({
      id: `slide-${slides.length + 1}`,
      imageUrl: clean,
      title: meta?.title,
      subtitle: meta?.subtitle,
      badge: meta?.badge,
    });
  };

  if (Array.isArray(homeConfig?.heroSlides)) {
    for (const s of homeConfig.heroSlides) {
      if (typeof s === 'string') {
        addSlide(s);
      } else if (s && typeof s.imageUrl === 'string') {
        addSlide(s.imageUrl, { title: s.title, subtitle: s.subtitle, badge: s.badge });
      }
    }
  }

  const primaryBanner = homeConfig?.heroBannerUrl || store?.branding?.bannerUrl || store?.bannerUrl;
  addSlide(primaryBanner, {
    title: homeConfig?.heroTitle || store?.name,
    subtitle: homeConfig?.heroSubtitle,
    badge: homeConfig?.heroBadge,
  });

  for (const prod of products || []) {
    if (slides.length >= 4) break;
    const imgs = extractProductImages(prod);
    if (imgs[0]) {
      addSlide(imgs[0], {
        title: prod.name || prod.title,
        subtitle: prod.category?.name ? `Featured in ${prod.category.name}` : undefined,
      });
    }
  }

  return slides;
}

/**
 * Builds a categoryId -> representative image URL map from the store's own products.
 */
export function deriveCategoryImageMap(categories: any[], products: any[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const cat of categories || []) {
    if (cat?.imageUrl) {
      map[cat.id] = cat.imageUrl;
      continue;
    }
    const matchingProd = (products || []).find((p) => p.categoryId === cat.id && extractProductCoverImage(p));
    const img = matchingProd ? extractProductCoverImage(matchingProd) : undefined;
    if (img) map[cat.id] = img;
  }
  return map;
}

export function resolveThemeHomeSections(
  themeCode: string,
  themeConfig: any
): ResolvedHomeSection[] {
  const archetype = FOUNDATIONAL_THEMES[themeCode] || FOUNDATIONAL_THEMES.modern_editorial;
  const defaultOrder = archetype?.defaultSectionOrder || HOMEPAGE_SECTION_REGISTRY.map((s) => s.id);
  const configured = Array.isArray(themeConfig?.homeSections) ? themeConfig.homeSections : null;

  if (configured && configured.length > 0) {
    const validIds = new Set(HOMEPAGE_SECTION_REGISTRY.map((s) => s.id));
    const filtered = configured
      .filter((s: any) => s && validIds.has(s.sectionType))
      .sort((a: any, b: any) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

    // Append any theme-required default sections not yet present in saved list
    const existingTypes = new Set(filtered.map((s: any) => s.sectionType));
    defaultOrder.forEach((secId, idx) => {
      if (!existingTypes.has(secId) && validIds.has(secId)) {
        filtered.push({
          id: secId,
          sectionType: secId,
          isEnabled: true,
          sortOrder: filtered.length + idx,
        });
      }
    });

    return filtered;
  }

  return defaultOrder.map((secId, idx) => ({
    id: secId,
    sectionType: secId,
    isEnabled: true,
    sortOrder: idx,
  }));
}

const RECENT_STORAGE_PREFIX = 'letzshop_recent_v1_';

export function recordRecentlyViewedProduct(slug: string, productId: string): void {
  if (typeof window === 'undefined' || !slug || !productId) return;
  try {
    const key = `${RECENT_STORAGE_PREFIX}${slug}`;
    const raw = window.localStorage.getItem(key);
    const prev: string[] = raw ? JSON.parse(raw) : [];
    const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 8);
    window.localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function getRecentlyViewedProducts(slug: string, allProducts: any[]): any[] {
  if (typeof window === 'undefined' || !slug || !Array.isArray(allProducts)) return [];
  try {
    const key = `${RECENT_STORAGE_PREFIX}${slug}`;
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const ids: string[] = JSON.parse(raw);
    const byId = new Map(allProducts.map((p) => [p.id, p]));
    return ids.map((id) => byId.get(id)).filter(Boolean);
  } catch {
    return [];
  }
}
