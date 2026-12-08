import React, { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  Scale, 
  Package, 
  Truck, 
  RefreshCw, 
  AlertCircle, 
  Phone, 
  Mail, 
  MapPin, 
  ArrowLeft,
  FileText,
  ShieldCheck
} from 'lucide-react';
import { useCart } from '../../../context/CartContext';
import { ThemeWrapper } from '../../../components/ThemeWrapper';
import { StoreHeader } from '../../../components/StoreHeader';
import { StoreFooter } from '../../../components/StoreFooter';
import { normalizeBrandText } from '@simply/types';
import { LEGAL_ENTITY_CONFIG } from '@simply/config';

export default function StoreTermsPage() {
  const router = useRouter();
  const { slug, preview, previewSecret } = router.query;
  const { setStoreId, api } = useCart();

  const [loading, setLoading] = useState(true);
  const [storeData, setStoreData] = useState<any | null>(null);
  const loadRevision = useRef(0);

  useEffect(() => {
    if (!slug) return;
    const effectiveSecret =
      (typeof previewSecret === 'string' && previewSecret.trim() ? previewSecret.trim() : undefined) ||
      (typeof preview === 'string' && preview !== 'true' && preview.trim() ? preview.trim() : undefined) ||
      (typeof window !== 'undefined' ? sessionStorage.getItem('simply_merchant_preview_secret') || undefined : undefined);

    loadStorefront(String(slug), effectiveSecret);
  }, [slug, preview, previewSecret]);

  const loadStorefront = async (storeSlug: string, secret?: string) => {
    const revision = ++loadRevision.current;
    setLoading(true);
    try {
      const res = await api.stores.getPublicStorefront(storeSlug, secret);
      if (revision !== loadRevision.current) return;
      setStoreData({ ...res, themeConfig: normalizeBrandText(res.themeConfig) });
      if (res.store?.id) {
        setStoreId(res.store.id);
      }
    } catch (err: any) {
      console.error('Failed to load store terms', err);
    } finally {
      if (revision === loadRevision.current) setLoading(false);
    }
  };

  const store = storeData?.store || {};
  const storeName = store.name || 'Store';
  const supportPhone = store.supportPhone || '';
  const supportEmail = store.supportEmail || '';
  const businessAddress = store.businessAddress || '';

  return (
    <ThemeWrapper themeConfig={storeData?.themeConfig}>
      <Head>
        <title>{`Terms of Service — ${storeName}`}</title>
        <meta
          name="description"
          content={`Terms of service, purchasing conditions, shipping and cancellation policy for ${storeName}, powered by LetZShop.`}
        />
      </Head>

      <StoreHeader store={store} themeConfig={storeData?.themeConfig} />

      <main className="min-h-screen max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Back Link */}
        <div>
          <Link
            href={`/store/${slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Store</span>
          </Link>
        </div>

        {/* Title Header */}
        <div className="space-y-3 pb-6 border-b border-slate-200">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-xs font-bold">
            <Scale className="w-4 h-4 text-blue-600" />
            <span>Store Purchase & Service Agreement</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Terms of Service & Conditions of Sale
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            These Terms govern your purchase of goods from <strong>{storeName}</strong> through this independent storefront, 
            hosted on the <strong>LetZShop SaaS Platform</strong>.
          </p>
        </div>

        {/* Body Content */}
        <div className="space-y-8 text-sm leading-relaxed text-slate-700 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          
          {/* At a Glance Box */}
          <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-4 sm:p-5">
            <span className="text-xs font-bold text-blue-900 uppercase tracking-wider block mb-2">
              Purchase Terms at a Glance
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-blue-950">
              <div className="p-2.5 bg-white/80 rounded-lg border border-blue-100">
                <strong>Authentic Products:</strong> All goods sold are genuine and dispatched directly by {storeName}.
              </div>
              <div className="p-2.5 bg-white/80 rounded-lg border border-blue-100">
                <strong>Transparent Pricing:</strong> No hidden checkout charges or deceptive drip pricing.
              </div>
              <div className="p-2.5 bg-white/80 rounded-lg border border-blue-100">
                <strong>Customer Support:</strong> Direct contact with the store for delivery updates and return inquiries.
              </div>
            </div>
          </div>

          {/* Section 1 */}
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Scale className="w-4 h-4 text-blue-600" />
              1. Direct Contract with Merchant
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              When you purchase goods on this storefront, the contract of sale is strictly between you (the &ldquo;Buyer&rdquo;) and 
              <strong> {storeName}</strong> (the &ldquo;Seller&rdquo;). <strong>LetZShop</strong> provides the cloud technology platform 
              as an Intermediary under Section 79 of the Information Technology Act, 2000, and is not a party to the product sale.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-2 pt-4 border-t border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Package className="w-4 h-4 text-blue-600" />
              2. Products, Pricing & Authentic Goods
            </h2>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
              <li><strong>Pricing & Taxes:</strong> All product prices displayed on the store are in Indian Rupees (INR) and are inclusive of applicable GST unless explicitly stated otherwise.</li>
              <li><strong>Product Authenticity:</strong> {storeName} guarantees that all products listed on this storefront are authentic, genuine, and comply with all applicable quality and labeling standards.</li>
              <li><strong>Stock Availability:</strong> Products are subject to inventory availability. If an ordered item is discovered to be out of stock, we will inform you promptly and initiate a full refund.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-2 pt-4 border-t border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Truck className="w-4 h-4 text-blue-600" />
              3. Order Fulfillment & Doorstep Delivery
            </h2>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
              <li><strong>Order Confirmation:</strong> You will receive an immediate digital order receipt upon successful checkout with a unique order number.</li>
              <li><strong>Dispatch & Delivery Timeframes:</strong> Orders are typically processed and dispatched within 1 to 3 business days. Estimated delivery across India varies between 3 to 7 business days depending on location.</li>
              <li><strong>Delivery Address:</strong> It is the buyer&apos;s responsibility to ensure that the provided postal address, landmark, and PIN code are accurate and complete.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="space-y-2 pt-4 border-t border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-blue-600" />
              4. Cancellations, Returns & Refunds Policy
            </h2>
            <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
              <p>
                <strong>Cancellations:</strong> You may request cancellation of an order before it has been dispatched by contacting customer support with your order number.
              </p>
              <p>
                <strong>Damaged or Incorrect Items:</strong> If you receive an item that is damaged in transit, defective, or different from what you ordered, please contact us within 48 hours of delivery with photographic evidence.
              </p>
              <p>
                <strong>Refund Processing:</strong> Approved refunds are credited back to the original payment source (UPI / Bank Account) via our payment gateway within 5 to 7 business days.
              </p>
            </div>
          </section>

          {/* Section 5: Merchant Details */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-600" />
              5. Merchant Customer Support & Disclosures
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              In accordance with the <strong>Consumer Protection (E-Commerce) Rules, 2020</strong>, the merchant&apos;s contact details are published below:
            </p>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
              <p className="font-bold text-slate-900">{storeName}</p>
              {supportEmail && (
                <p className="flex items-center gap-2 text-slate-600">
                  <Mail className="w-3.5 h-3.5 text-blue-600" />
                  <span>Email: <strong>{supportEmail}</strong></span>
                </p>
              )}
              {supportPhone && (
                <p className="flex items-center gap-2 text-slate-600">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Customer Support: <strong className="font-mono">{supportPhone}</strong></span>
                </p>
              )}
              {businessAddress && (
                <p className="flex items-center gap-2 text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Business Address: {businessAddress}</span>
                </p>
              )}
              <div className="pt-2 text-[11px] text-slate-500 border-t border-slate-200">
                <span>Platform Software Provider: <strong>{LEGAL_ENTITY_CONFIG.companyLegalName}</strong> (LetZShop SaaS, {LEGAL_ENTITY_CONFIG.registeredAddress}).</span>
              </div>
            </div>
          </section>

        </div>
      </main>

      <StoreFooter store={store} themeConfig={storeData?.themeConfig} />
    </ThemeWrapper>
  );
}
