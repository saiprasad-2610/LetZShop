import React, { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { 
  Scale, 
  ShieldCheck, 
  CreditCard, 
  Package, 
  Truck, 
  AlertTriangle, 
  Building, 
  Mail, 
  Phone, 
  MapPin, 
  CheckCircle2,
  ChevronRight,
  Sparkles,
  FileText,
  Ban
} from 'lucide-react';
import { LetZshopLogo } from '../components/landing/LetZshopLogo';
import { LandingFooter } from '../components/landing/LandingFooter';
import { LandingLocaleProvider } from '@simply/i18n';
import { LEGAL_ENTITY_CONFIG } from '@simply/config';
import { getSellerUrl } from '../utils/config';

function TermsAndConditionsInner() {
  const [activeSection, setActiveSection] = useState('summary');
  const sellerUrl = getSellerUrl();

  const sections = [
    { id: 'summary', title: 'At a Glance (Quick Summary)' },
    { id: 'intermediary', title: '1. Platform Intermediary Status' },
    { id: 'subscriptions', title: '2. Subscriptions, Fees & GST' },
    { id: 'fair-trade', title: '3. Consumer Protection & Dark Patterns' },
    { id: 'orders-shipping', title: '4. Orders, Fulfillment & Refunds' },
    { id: 'prohibited-content', title: '5. Prohibited Goods & 36h Takedown' },
    { id: 'liability', title: '6. Warranties & Liability Limits' },
    { id: 'grievance', title: '7. Grievance Officer & Legal Law' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      <Head>
        <title>Terms of Service — LetZShop SaaS Platform</title>
        <meta name="description" content="Clear, transparent terms of service for LetZShop SaaS platform in compliance with Indian IT Act 2000 and Consumer Protection Rules." />
      </Head>

      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <LetZshopLogo iconOnly size="sm" />
            <span className="font-extrabold text-lg tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
              LetZ<span className="text-blue-600">Shop</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/privacy"
              className="text-xs sm:text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors px-3 py-1.5"
            >
              Privacy Policy
            </Link>
            <a
              href={`${sellerUrl}/login`}
              className="text-xs sm:text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all shadow-sm"
            >
              Merchant Sign In
            </a>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="bg-gradient-to-b from-blue-50/80 via-white to-slate-50 border-b border-slate-200/80 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-semibold uppercase tracking-wider mb-4">
            <Scale className="w-4 h-4 text-blue-600" />
            Indian IT Act, 2000 & Consumer Protection Compliant
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Terms of Service
          </h1>
          <p className="mt-3 text-base text-slate-600 max-w-2xl mx-auto">
            These terms govern your use of the LetZShop SaaS platform. Written in plain language to clearly define merchant responsibilities, customer protections, and platform rules.
          </p>
          <p className="mt-2 text-xs text-slate-400 font-mono">
            Last Updated: November 2026 • Governed by Indian Law
          </p>
        </div>
      </section>

      {/* Main Content Layout */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Quick Sticky Navigation (Desktop) */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-24">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 px-2">
                Quick Navigation
              </h2>
              <nav className="space-y-1">
                {sections.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    onClick={() => setActiveSection(sec.id)}
                    className={`flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                      activeSection === sec.id
                        ? 'bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span>{sec.title}</span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                  </a>
                ))}
              </nav>

              <div className="mt-6 pt-5 border-t border-slate-100 px-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                  Merchant Support & Inquiries
                </span>
                <p className="text-xs text-slate-600 mb-2">Questions regarding billing or platform terms?</p>
                <a
                  href="#grievance"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline"
                >
                  <Mail className="w-3.5 h-3.5" /> Contact Legal Officer
                </a>
              </div>
            </div>
          </aside>

          {/* Policy Content */}
          <div className="lg:col-span-8 space-y-8">

            {/* At a Glance / Key Takeaways Box */}
            <section id="summary" className="bg-gradient-to-br from-slate-900 to-blue-950 rounded-2xl text-white p-6 sm:p-8 shadow-md">
              <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider mb-2">
                <Sparkles className="w-4 h-4 text-amber-300" /> At A Glance
              </div>
              <h2 className="text-2xl font-black tracking-tight mb-2">Key Terms in 30 Seconds</h2>
              <p className="text-sm text-slate-300 mb-6">
                Clear rules and responsibilities ensuring trust between LetZShop, independent merchants, and consumers:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 font-bold text-white mb-1">
                    <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                    Technology Intermediary
                  </div>
                  <p className="text-slate-300">
                    LetZShop provides the ecommerce software. The merchant is the independent seller of record for goods sold.
                  </p>
                </div>

                <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 font-bold text-white mb-1">
                    <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                    Zero Dark Patterns
                  </div>
                  <p className="text-slate-300">
                    Merchants may not employ false urgency, hidden charges, or deceptive subscription checkouts.
                  </p>
                </div>

                <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 font-bold text-white mb-1">
                    <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                    Transparent Subscriptions
                  </div>
                  <p className="text-slate-300">
                    SaaS plans are billed clearly with GST invoices. Upgrade, downgrade, or cancel anytime from your settings.
                  </p>
                </div>

                <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 font-bold text-white mb-1">
                    <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                    36h Statutory Takedown
                  </div>
                  <p className="text-slate-300">
                    Illegal, counterfeit, or harmful goods are promptly removed within 36 hours under IT Rules 2021.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 1: Platform Intermediary Status */}
            <section id="intermediary" className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">1. Platform Intermediary Status</h3>
                  <span className="text-xs text-slate-500">Section 79 of the Information Technology Act, 2000</span>
                </div>
              </div>

              <div className="text-sm text-slate-600 space-y-3 leading-relaxed">
                <p>
                  LetZShop (<strong>{LEGAL_ENTITY_CONFIG.companyLegalName}</strong>) operates purely as a <strong>technology platform provider</strong> and intermediary:
                </p>

                <div className="space-y-2 text-xs">
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span><strong>Independent Merchant Contract:</strong> Every purchase completed on an individual merchant storefront forms a direct bilateral sales contract strictly between the buyer and the merchant.</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span><strong>Safe Harbor Protection:</strong> Under Section 79 of the IT Act, 2000, LetZShop does not initiate transmissions, select recipients, or modify merchant catalogue data.</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Subscriptions, Fees & GST */}
            <section id="subscriptions" className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">2. Subscriptions, Fees & GST</h3>
                  <span className="text-xs text-slate-500">Pricing tiers, feature access, and automated invoicing</span>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-slate-600">
                <p>Merchant subscriptions are governed by simple, predictable rules:</p>

                <ul className="list-disc pl-5 space-y-1.5 text-xs">
                  <li><strong>Feature Availability:</strong> Access to premium capabilities (such as bulk product import, custom domains, or analytics) is enabled strictly in accordance with your subscribed plan.</li>
                  <li><strong>GST Invoicing:</strong> All subscription charges are subject to statutory Indian GST (typically 18%). B2B merchants providing a valid GSTIN receive compliant tax invoices for input tax credit.</li>
                  <li><strong>Price Changes:</strong> Price revisions never impact an active billing term; adjustments apply strictly upon upcoming renewal cycles with prior email notice.</li>
                </ul>
              </div>
            </section>

            {/* Section 3: Consumer Protection & Dark Patterns */}
            <section id="fair-trade" className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">3. Consumer Protection & Dark Patterns</h3>
                  <span className="text-xs text-slate-500">Guidelines for Prevention and Regulation of Dark Patterns, 2023</span>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-slate-600">
                <div className="p-3.5 bg-amber-50/70 rounded-lg border border-amber-200/70 text-xs text-amber-900 space-y-1">
                  <strong>Fair Commerce Guarantee:</strong> Merchants must uphold honest commercial practices under the Consumer Protection (E-Commerce) Rules, 2020.
                </div>

                <p>The following practices are strictly prohibited across all storefronts:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs pt-1">
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center gap-2">
                    <Ban className="w-4 h-4 text-red-500 shrink-0" />
                    <span>No artificial countdowns or fake stock urgency</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center gap-2">
                    <Ban className="w-4 h-4 text-red-500 shrink-0" />
                    <span>No hidden checkout fees or pre-ticked add-ons</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center gap-2">
                    <Ban className="w-4 h-4 text-red-500 shrink-0" />
                    <span>No bait-and-switch or misleading pricing</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center gap-2">
                    <Ban className="w-4 h-4 text-red-500 shrink-0" />
                    <span>No disguised advertisements or forced signups</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 4: Orders, Fulfillment & Refunds */}
            <section id="orders-shipping" className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">4. Orders, Fulfillment & Refunds</h3>
                  <span className="text-xs text-slate-500">Merchant obligations to shoppers</span>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-slate-600">
                <p>Each merchant maintains full responsibility for customer fulfillment:</p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs">
                  <li><strong>Order Processing & Timelines:</strong> Merchants must publish realistic dispatch and delivery timelines and provide prompt tracking updates.</li>
                  <li><strong>Refund & Return Policies:</strong> Every store must clearly state return, replacement, and refund terms before order placement. Refunds must be processed back to the original source of payment.</li>
                  <li><strong>Customer Inquiries:</strong> Merchants are obligated to display accurate customer care contacts (email and phone) on their storefront.</li>
                </ul>
              </div>
            </section>

            {/* Section 5: Prohibited Goods & 36h Takedown */}
            <section id="prohibited-content" className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="p-2 bg-red-50 text-red-600 rounded-lg">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">5. Prohibited Goods & 36h Takedown</h3>
                  <span className="text-xs text-slate-500">Rule 3(1)(b) of the Information Technology Rules, 2021</span>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-slate-600">
                <p>Merchants must never list, promote, or sell:</p>
                <div className="p-3 bg-red-50/50 rounded-lg border border-red-100 text-xs text-red-950 space-y-1">
                  Counterfeit branded goods, weapons, explosives, narcotics, unapproved pharmaceuticals, hate speech, defamatory content, or items infringing third-party intellectual property or patents.
                </div>
                <p className="text-xs">
                  Upon receipt of actual knowledge or a government/court directive, LetZShop removes or disables access to unlawful listings within <strong>36 hours</strong> as mandated by law.
                </p>
              </div>
            </section>

            {/* Section 6: Warranties & Liability Limits */}
            <section id="liability" className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">6. Warranties & Liability Limits</h3>
                  <span className="text-xs text-slate-500">Service level expectations and legal liability caps</span>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-slate-600">
                <p>
                  The LetZShop platform is provided on an &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; basis. We maintain commercial best-effort 99.9% uptime targets.
                </p>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700">
                  <strong>Cap on Damages:</strong> To the maximum extent permitted by Indian law, LetZShop&apos;s aggregate liability for any claims arising from the SaaS service is strictly capped at the total subscription fees paid by the merchant in the <strong>three (3) months</strong> immediately preceding the claim.
                </div>
              </div>
            </section>

            {/* Section 7: Grievance Officer Box */}
            <section id="grievance" className="bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-2xl p-6 sm:p-8 shadow-md space-y-5">
              <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider">
                <Building className="w-4 h-4" /> Legal & Grievance Compliance
              </div>

              <div>
                <h3 className="text-2xl font-bold tracking-tight">7. Grievance Officer & Governing Law</h3>
                <p className="text-xs text-slate-300 mt-1">
                  Designated in compliance with Section 5(9) of Consumer Protection (E-Commerce) Rules and IT Rules 2021:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-white/10 rounded-xl border border-white/10">
                  <span className="text-slate-400 block font-medium">Designated Grievance Officer:</span>
                  <span className="font-bold text-white text-sm">{LEGAL_ENTITY_CONFIG.grievanceOfficerName}</span>
                  <span className="text-slate-300 block mt-1">{LEGAL_ENTITY_CONFIG.companyLegalName}</span>
                </div>

                <div className="p-4 bg-white/10 rounded-xl border border-white/10">
                  <span className="text-slate-400 block font-medium">Official Contact:</span>
                  <a href={`mailto:${LEGAL_ENTITY_CONFIG.grievanceEmail.startsWith('[') ? LEGAL_ENTITY_CONFIG.supportEmail : LEGAL_ENTITY_CONFIG.grievanceEmail}`} className="font-bold text-blue-300 hover:underline text-sm block">
                    {LEGAL_ENTITY_CONFIG.grievanceEmail}
                  </a>
                  <span className="text-slate-400 block mt-1">Hotline: {LEGAL_ENTITY_CONFIG.grievancePhone}</span>
                </div>

                <div className="p-4 bg-white/10 rounded-xl border border-white/10 sm:col-span-2">
                  <span className="text-slate-400 block font-medium">Physical Address for Service of Notices:</span>
                  <span className="font-semibold text-white">
                    Attn: Grievance Officer, {LEGAL_ENTITY_CONFIG.companyLegalName}, {LEGAL_ENTITY_CONFIG.registeredAddress}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-300">
                <div>
                  <strong>Acknowledgment:</strong> Within 24 hours • <strong>Disposal:</strong> Within 15 business days.
                </div>
                <div className="text-blue-300 font-semibold">
                  Governing Law: Republic of India • Courts of {LEGAL_ENTITY_CONFIG.jurisdiction}
                </div>
              </div>
            </section>

          </div>
        </div>
      </main>

      {/* Footer */}
      <LandingFooter sellerUrl={sellerUrl} />
    </div>
  );
}

export default function TermsAndConditionsPage() {
  return (
    <LandingLocaleProvider>
      <TermsAndConditionsInner />
    </LandingLocaleProvider>
  );
}
