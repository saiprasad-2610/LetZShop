import React, { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  ShieldCheck, 
  Lock, 
  UserCheck, 
  Database, 
  RefreshCw, 
  Phone, 
  Mail, 
  MapPin, 
  ArrowLeft,
  FileText,
  AlertCircle
} from 'lucide-react';
import { useCart } from '../../../context/CartContext';
import { ThemeWrapper } from '../../../components/ThemeWrapper';
import { StoreHeader } from '../../../components/StoreHeader';
import { StoreFooter } from '../../../components/StoreFooter';
import { normalizeBrandText } from '@simply/types';
import { LEGAL_ENTITY_CONFIG } from '@simply/config';

export default function StorePrivacyPolicyPage() {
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
      console.error('Failed to load store privacy policy', err);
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
        <title>{`Privacy Policy — ${storeName} (DPDPA 2023 Compliant)`}</title>
        <meta
          name="description"
          content={`Customer Privacy Policy and personal data protection charter for ${storeName}, powered by LetZShop.`}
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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Digital Personal Data Protection Act (DPDPA, 2023) Protected</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Customer Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            This Privacy Policy explains how <strong>{storeName}</strong> (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects, protects, and uses 
            your personal data when you shop on this digital storefront, hosted on the <strong>LetZShop SaaS Platform</strong>.
          </p>
        </div>

        {/* Body Content */}
        <div className="space-y-8 text-sm leading-relaxed text-slate-700 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          
          {/* At a Glance Box */}
          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-4 sm:p-5">
            <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider block mb-2">
              Privacy at a Glance
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-emerald-950">
              <div className="p-2.5 bg-white/80 rounded-lg border border-emerald-100">
                <strong>No Data Selling:</strong> Your contact details are never rented or sold to advertisers.
              </div>
              <div className="p-2.5 bg-white/80 rounded-lg border border-emerald-100">
                <strong>Secure Payments:</strong> 100% tokenized payments via RBI-licensed gateways. No raw card storage.
              </div>
              <div className="p-2.5 bg-white/80 rounded-lg border border-emerald-100">
                <strong>Full Data Control:</strong> Request data export or account erasure at any time.
              </div>
            </div>
          </div>

          {/* Section 1 */}
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-blue-600" />
              1. Data Fiduciary & Data Processor Roles
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Under the <strong>Digital Personal Data Protection Act, 2023 (DPDP Act, 2023)</strong>:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
              <li><strong>{storeName}</strong> is the primary <strong>Data Fiduciary</strong> responsible for determining the purpose of collecting your personal data to fulfill product orders.</li>
              <li><strong>LetZShop</strong> (operated by <strong>{LEGAL_ENTITY_CONFIG.companyLegalName}</strong>, {LEGAL_ENTITY_CONFIG.registeredAddress}) acts as the cloud technology <strong>Data Processor</strong> providing multi-tenant database hosting, automated tax invoicing, and encrypted messaging infrastructure.</li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="space-y-2 pt-4 border-t border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-blue-600" />
              2. What Personal Data We Collect & Why
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              We collect strictly necessary customer information to process and deliver your order:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                <span className="font-bold text-slate-900 block">Contact & Delivery Information</span>
                <span className="text-slate-600">Your full name, delivery address (city, state, PIN code), and mobile phone number for courier dispatch and delivery OTP confirmation.</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                <span className="font-bold text-slate-900 block">Order & Invoicing History</span>
                <span className="text-slate-600">Items purchased, timestamps, digital order receipts, and tax calculations required under Central/State GST regulations.</span>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section className="space-y-2 pt-4 border-t border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Lock className="w-4 h-4 text-blue-600" />
              3. Payment Security & Zero Card Storage
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              All electronic payments (UPI, credit/debit cards, Netbanking) are processed through RBI-authorized payment aggregators (such as <strong>Razorpay</strong>). 
              In compliance with Reserve Bank of India (RBI) Tokenization directives, <strong>we NEVER store your credit card numbers, CVVs, or bank passwords</strong>.
            </p>
          </section>

          {/* Section 4: DPDPA Rights */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              4. Your Rights Under the DPDP Act, 2023
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              As a customer, you have statutory rights guaranteed under Indian law:
            </p>
            <div className="space-y-2 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <strong className="text-slate-900">Right to Access:</strong> You may request a complete summary of your personal data processed on this storefront.
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <strong className="text-slate-900">Right to Correction & Erasure:</strong> You may request the correction of inaccurate data or the erasure of your personal data. 
                Our platform includes a specialized <em>Anonymization Protocol</em> that scrubs your phone number, name, and address while preserving mandatory tax totals required under the GST Act.
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <strong className="text-slate-900">Right of Grievance Redressal:</strong> You may submit complaints regarding data privacy directly to the store contact below.
              </div>
            </div>
          </section>

          {/* Section 5: Store Contact */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-600" />
              5. Store Contact & Privacy Inquiries
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              To exercise your privacy rights or request data erasure for orders placed with <strong>{storeName}</strong>, please contact:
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
                  <span>Phone: <strong className="font-mono">{supportPhone}</strong></span>
                </p>
              )}
              {businessAddress && (
                <p className="flex items-center gap-2 text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Address: {businessAddress}</span>
                </p>
              )}
              <div className="pt-2 text-[11px] text-slate-500 border-t border-slate-200">
                <span>Platform Cloud Infrastructure Provider: <strong>{LEGAL_ENTITY_CONFIG.companyLegalName}</strong> (LetZShop SaaS, {LEGAL_ENTITY_CONFIG.registeredAddress}).</span>
              </div>
            </div>
          </section>

        </div>
      </main>

      <StoreFooter store={store} themeConfig={storeData?.themeConfig} />
    </ThemeWrapper>
  );
}
