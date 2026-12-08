import React, { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Lock, 
  Eye, 
  Database, 
  RefreshCw, 
  HelpCircle,
  Building,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
  CheckCircle2,
  FileCheck2,
  Scale,
  Sparkles
} from 'lucide-react';
import { LetZshopLogo } from '../components/landing/LetZshopLogo';
import { LandingFooter } from '../components/landing/LandingFooter';
import { LandingLocaleProvider } from '@simply/i18n';
import { LEGAL_ENTITY_CONFIG } from '@simply/config';
import { getSellerUrl } from '../utils/config';

function PrivacyPolicyInner() {
  const [activeSection, setActiveSection] = useState('summary');
  const sellerUrl = getSellerUrl();

  const sections = [
    { id: 'summary', title: 'At a Glance (Quick Summary)' },
    { id: 'scope', title: '1. Platform Scope & DPDPA Roles' },
    { id: 'data-collection', title: '2. What We Collect & Why' },
    { id: 'no-selling', title: '3. Data Sharing & Security' },
    { id: 'principal-rights', title: '4. Your Rights (DPDPA 2023)' },
    { id: 'retention-erasure', title: '5. Retention & Anonymization' },
    { id: 'grievance', title: '6. Grievance Officer & Contact' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      <Head>
        <title>Privacy Policy — LetZShop (DPDP Act 2023 Compliant)</title>
        <meta name="description" content="Transparent, concise privacy policy for LetZShop SaaS platform in compliance with India's DPDP Act 2023." />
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
              href="/terms"
              className="text-xs sm:text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors px-3 py-1.5"
            >
              Terms of Service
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
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            DPDP Act, 2023 Compliant • Plain-English Privacy
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Privacy Policy
          </h1>
          <p className="mt-3 text-base text-slate-600 max-w-2xl mx-auto">
            We believe in total transparency. Here is a clear, human-readable breakdown of how LetZShop protects, uses, and gives you complete control over your personal data.
          </p>
          <p className="mt-2 text-xs text-slate-400 font-mono">
            Last Updated: November 2026 • Effective for all LetZShop users & merchants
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
                  Need Immediate Help?
                </span>
                <p className="text-xs text-slate-600 mb-2">Have privacy questions or need data erasure?</p>
                <a
                  href="#grievance"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline"
                >
                  <Mail className="w-3.5 h-3.5" /> Contact Grievance Officer
                </a>
              </div>
            </div>
          </aside>

          {/* Policy Content */}
          <div className="lg:col-span-8 space-y-8">

            {/* At a Glance / Key Takeaways Box */}
            <section id="summary" className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl text-white p-6 sm:p-8 shadow-md">
              <div className="flex items-center gap-2 text-blue-200 text-xs font-bold uppercase tracking-wider mb-2">
                <Sparkles className="w-4 h-4 text-amber-300" /> At A Glance
              </div>
              <h2 className="text-2xl font-black tracking-tight mb-2">The Essentials in 30 Seconds</h2>
              <p className="text-sm text-blue-100 mb-6">
                Under the Indian Digital Personal Data Protection Act, 2023, you have full ownership of your data. Here are the core promises we make to every merchant and shopper:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15">
                  <div className="flex items-center gap-2 font-bold text-white mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                    Zero Data Selling
                  </div>
                  <p className="text-blue-100">
                    We never rent, sell, or monetize your personal details or customer phone numbers to advertisers or data brokers.
                  </p>
                </div>

                <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15">
                  <div className="flex items-center gap-2 font-bold text-white mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                    Right to Erasure & Export
                  </div>
                  <p className="text-blue-100">
                    You can request data export or account erasure at any time with statutory processing within 30 days.
                  </p>
                </div>

                <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15">
                  <div className="flex items-center gap-2 font-bold text-white mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                    RBI-Compliant Payments
                  </div>
                  <p className="text-blue-100">
                    We do not store debit/credit cards or CVVs. All transactions use RBI-authorized tokenized payment gateways.
                  </p>
                </div>

                <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15">
                  <div className="flex items-center gap-2 font-bold text-white mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                    24h Grievance Acknowledgment
                  </div>
                  <p className="text-blue-100">
                    Dedicated statutory Grievance Officer in India acknowledging queries in 24 hours with DPBI escalation access.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 1: Scope & Roles */}
            <section id="scope" className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">1. Platform Scope & DPDPA Roles</h3>
                  <span className="text-xs text-slate-500">How LetZShop operates under the Digital Personal Data Protection Act, 2023</span>
                </div>
              </div>

              <div className="text-sm text-slate-600 space-y-3 leading-relaxed">
                <p>
                  LetZShop (<strong>{LEGAL_ENTITY_CONFIG.companyLegalName}</strong>) operates a multi-tenant cloud software-as-a-service (SaaS) platform enabling merchants to launch online storefronts. Under the DPDP Act 2023, two distinct roles exist:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/70 text-xs">
                    <span className="font-bold text-slate-900 block mb-1">A. Data Fiduciary (For Merchants)</span>
                    <p className="text-slate-600">
                      We act as a Data Fiduciary for <strong>merchants</strong> registering an account, collecting contact, billing, and login credentials to maintain your subscription.
                    </p>
                  </div>
                  <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/70 text-xs">
                    <span className="font-bold text-slate-900 block mb-1">B. Data Processor (For Shoppers)</span>
                    <p className="text-slate-600">
                      When buyers place orders on a merchant’s storefront, the <strong>merchant is the Data Fiduciary</strong>, and LetZShop processes orders, inventory, and invoices strictly on their behalf.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Data Collection */}
            <section id="data-collection" className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">2. What Information We Collect</h3>
                  <span className="text-xs text-slate-500">Collected strictly for operational fulfillment under clear statutory consent</span>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-slate-600">
                <p>We adhere to strict data minimization. We only collect information required to operate your store and process orders:</p>

                <div className="space-y-2">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-slate-900">Merchant Account Data:</strong> Name, mobile number, business email, store brand name, and optional GSTIN for invoicing.
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-slate-900">Customer Order Information:</strong> Buyer delivery address, contact phone, and order line items needed to ship goods and send order confirmations.
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-slate-900">Technical Diagnostics:</strong> IP address, browser type, and anonymous telemetry strictly to prevent DDoS attacks, checkout fraud, and ensure uptime.
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 3: Data Sharing & Security */}
            <section id="no-selling" className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">3. Data Sharing & Payment Security</h3>
                  <span className="text-xs text-slate-500">RBI tokenization guidelines and essential operational partners</span>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-slate-600">
                <div className="p-3.5 bg-amber-50/60 rounded-lg border border-amber-200/60 text-xs text-amber-900 space-y-1">
                  <strong>Strict Non-Disclosure Policy:</strong> We do not sell, trade, or share customer contact lists with third-party telemarketers or ad exchanges.
                </div>

                <p>Personal data is shared only with verified operational partners necessary to fulfill transactions:</p>
                <ul className="list-disc pl-5 space-y-1 text-xs">
                  <li><strong>Payment Gateways (Razorpay / Cashfree):</strong> Fully compliant with RBI Card-on-File Tokenization (CoFT). Raw card numbers and CVVs never touch our database.</li>
                  <li><strong>Logistics Providers (Shiprocket / Delhivery):</strong> Destination address and phone number for parcel dispatch and delivery updates.</li>
                  <li><strong>Transactional Communication (Twilio / Fast2SMS / Resend):</strong> To deliver OTPs, order updates, and statutory invoice PDFs.</li>
                </ul>
              </div>
            </section>

            {/* Section 4: Data Principal Rights */}
            <section id="principal-rights" className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">4. Your Rights Under DPDPA 2023</h3>
                  <span className="text-xs text-slate-500">Sections 11–14 of the Digital Personal Data Protection Act</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="font-bold text-slate-900 block mb-1">Right to Access & Summary</span>
                  <p className="text-slate-600">Request a complete summary of all personal data held and identities of partners shared with.</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="font-bold text-slate-900 block mb-1">Right to Correction & Update</span>
                  <p className="text-slate-600">Correct incomplete, outdated, or inaccurate personal information directly from your dashboard.</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="font-bold text-slate-900 block mb-1">Right to Erasure</span>
                  <p className="text-slate-600">Request complete account deletion and data scrubbing where processing is no longer required.</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="font-bold text-slate-900 block mb-1">Right to Nominate</span>
                  <p className="text-slate-600">Designate another individual to exercise your privacy rights in the event of death or incapacity.</p>
                </div>
              </div>
            </section>

            {/* Section 5: Retention & Anonymization */}
            <section id="retention-erasure" className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                  <RefreshCw className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">5. Retention & Anonymization</h3>
                  <span className="text-xs text-slate-500">Balancing statutory tax laws with customer privacy</span>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-slate-600">
                <p>
                  When you close an account or request data deletion:
                </p>
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span><strong>Customer PII Scrubbing:</strong> Customer names, email addresses, and phone numbers are permanently overwritten with cryptographic hashes.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span><strong>Statutory Tax Records:</strong> Under Section 36 of the Central Goods and Services Tax (CGST) Act, financial ledgers and invoice numbers must be retained for <strong>72 months (6 years)</strong> before full destruction.</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 6: Grievance Officer Box */}
            <section id="grievance" className="bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-2xl p-6 sm:p-8 shadow-md space-y-5">
              <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider">
                <Building className="w-4 h-4" /> Statutory Redressal Mechanism
              </div>

              <div>
                <h3 className="text-2xl font-bold tracking-tight">6. Grievance Officer & Contact</h3>
                <p className="text-xs text-slate-300 mt-1">
                  In compliance with Section 13(1) of the DPDP Act 2023 and Rule 3(2) of the Information Technology Rules 2021:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-white/10 rounded-xl border border-white/10">
                  <span className="text-slate-400 block font-medium">Designated Grievance Officer:</span>
                  <span className="font-bold text-white text-sm">{LEGAL_ENTITY_CONFIG.grievanceOfficerName}</span>
                  <span className="text-slate-300 block mt-1">{LEGAL_ENTITY_CONFIG.companyLegalName}</span>
                </div>

                <div className="p-4 bg-white/10 rounded-xl border border-white/10">
                  <span className="text-slate-400 block font-medium">Direct Grievance Email:</span>
                  <a href={`mailto:${LEGAL_ENTITY_CONFIG.grievanceEmail.startsWith('[') ? LEGAL_ENTITY_CONFIG.supportEmail : LEGAL_ENTITY_CONFIG.grievanceEmail}`} className="font-bold text-blue-300 hover:underline text-sm block">
                    {LEGAL_ENTITY_CONFIG.grievanceEmail}
                  </a>
                  <span className="text-slate-400 block mt-1">Direct Phone: {LEGAL_ENTITY_CONFIG.grievancePhone}</span>
                </div>

                <div className="p-4 bg-white/10 rounded-xl border border-white/10 sm:col-span-2">
                  <span className="text-slate-400 block font-medium">Official Postal Address for Notices:</span>
                  <span className="font-semibold text-white">
                    Attn: Grievance Redressal, {LEGAL_ENTITY_CONFIG.companyLegalName}, {LEGAL_ENTITY_CONFIG.registeredAddress}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-300">
                <div>
                  <strong>Acknowledgment:</strong> Within 24 hours • <strong>Disposal:</strong> Within 15 business days.
                </div>
                <div className="text-blue-300 font-semibold">
                  Appellate Authority: Data Protection Board of India (DPBI)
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

export default function PrivacyPolicyPage() {
  return (
    <LandingLocaleProvider>
      <PrivacyPolicyInner />
    </LandingLocaleProvider>
  );
}
