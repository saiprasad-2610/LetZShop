import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { SafeImage } from '../ui/SafeImage';
import { HeroSlideItem } from './theme-utils';

export type HeroSliderVariant =
  | 'editorial-full'
  | 'split-deck'
  | 'luxury-fullscreen'
  | 'organic-split'
  | 'bold-overlapping';

interface HeroSliderProps {
  variant: HeroSliderVariant;
  slides: HeroSlideItem[];
  storeName: string;
  badgeText?: string;
  headline: string;
  subtitle: string;
  primaryCtaText: string;
  primaryCtaHref: string;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
  autoSlideMs?: number;
  highlightPills?: string[];
  onSlideQuickAction?: () => void;
}

export const HeroSlider: React.FC<HeroSliderProps> = ({
  variant,
  slides,
  storeName,
  badgeText,
  headline,
  subtitle,
  primaryCtaText,
  primaryCtaHref,
  secondaryCtaText,
  secondaryCtaHref,
  autoSlideMs = 5000,
  highlightPills = [],
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = slides.length;
  const safeIdx = count > 0 ? activeIdx % count : 0;
  const currentSlide = slides[safeIdx];

  useEffect(() => {
    if (count <= 1 || paused) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % count);
    }, autoSlideMs);
    return () => window.clearInterval(timer);
  }, [count, paused, autoSlideMs]);

  const goPrev = () => {
    if (count <= 1) return;
    setActiveIdx((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    if (count <= 1) return;
    setActiveIdx((prev) => (prev + 1) % count);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || count <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (diff > 40) goNext();
    else if (diff < -40) goPrev();
    touchStartX.current = null;
  };

  const renderSlideImage = (slide: HeroSlideItem, idx: number, extraClass = '') => (
    <SafeImage
      key={slide.id || idx}
      src={slide.imageUrl}
      alt={slide.title || storeName}
      fallbackTitle={storeName}
      loading={idx === 0 ? 'eager' : 'lazy'}
      className={`w-full h-full object-cover transition-all duration-700 ${extraClass}`}
    />
  );

  // ============================================================================
  // VARIANT 1: MODERN EDITORIAL (Crisp Airy Panoramic Slider + Frosted Content Card)
  // ============================================================================
  if (variant === 'editorial-full') {
    return (
      <section
        data-theme-hero="true"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full min-h-[340px] sm:min-h-[410px] lg:min-h-[460px] overflow-hidden bg-stone-100 border-b border-[var(--store-border)] flex items-center"
      >
        {slides.length > 0 ? (
          slides.map((slide, idx) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-all duration-700 ease-out ${
                idx === safeIdx ? 'opacity-100 scale-100 z-0' : 'opacity-0 scale-105 pointer-events-none'
              }`}
            >
              {renderSlideImage(slide, idx)}
            </div>
          ))
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-stone-100 via-amber-50/40 to-stone-200" />
        )}

        {/* Airy directional luminosity veil — keeps photography bright & vibrant */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/75 to-white/10 pointer-events-none z-0" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-3.5 text-slate-900">
            {badgeText && (
              <span
                data-theme-accent="true"
                className="inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] shadow-2xs"
              >
                {badgeText}
              </span>
            )}

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-theme-heading font-normal tracking-tight leading-[1.06] text-slate-950">
              {currentSlide?.title?.trim() || headline}
            </h1>

            <p className="text-xs sm:text-sm text-slate-700 max-w-lg leading-relaxed">
              {currentSlide?.subtitle?.trim() || subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                data-theme-tone="primary"
                data-theme-btn="true"
                href={primaryCtaHref}
                className="px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center gap-2 shadow-md hover:opacity-90 transition"
              >
                <span>{primaryCtaText}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              {secondaryCtaText && secondaryCtaHref && (
                <Link
                  href={secondaryCtaHref}
                  className="px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] border border-slate-900/25 bg-white/80 hover:bg-white text-slate-900 transition"
                >
                  {secondaryCtaText}
                </Link>
              )}
            </div>
          </div>

          {count > 1 && (
            <div className="lg:col-span-6 flex lg:justify-end items-end gap-2 self-end">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={goPrev}
                className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow flex items-center justify-center transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5 bg-white/85 backdrop-blur-sm px-3 py-1.5 rounded-full shadow">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Go to slide ${idx + 1}`}
                    onClick={() => setActiveIdx(idx)}
                    className={`h-1.5 transition-all rounded-full cursor-pointer ${
                      idx === safeIdx ? 'w-6 bg-slate-900' : 'w-2 bg-slate-300 hover:bg-slate-500'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label="Next slide"
                onClick={goNext}
                className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow flex items-center justify-center transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  // ============================================================================
  // VARIANT 2: MODERN COMMERCE (Split-Screen Promo Left + Auto Carousel Right)
  // ============================================================================
  if (variant === 'split-deck') {
    return (
      <section
        data-theme-hero="true"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative border-b border-[var(--store-border)] overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left Promotional Panel */}
          <div className="lg:col-span-6 space-y-5 text-left">
            {badgeText && (
              <div
                data-theme-accent="true"
                className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold shadow-xs"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{badgeText}</span>
              </div>
            )}

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-theme-heading font-extrabold tracking-tight leading-[1.08]">
              {headline}
            </h1>

            <p className="text-sm sm:text-base text-[var(--store-text-secondary)] max-w-xl leading-relaxed">
              {subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                data-theme-tone="primary"
                data-theme-btn="true"
                href={primaryCtaHref}
                className="px-7 py-3.5 text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-md hover:opacity-95 transition"
              >
                <span>{primaryCtaText}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              {secondaryCtaText && secondaryCtaHref && (
                <Link
                  data-theme-tone="secondary"
                  data-theme-btn="true"
                  href={secondaryCtaHref}
                  className="px-6 py-3.5 text-xs sm:text-sm font-semibold border border-[var(--store-border)] hover:opacity-90 transition"
                >
                  {secondaryCtaText}
                </Link>
              )}
            </div>

            {highlightPills.length > 0 && (
              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[var(--store-border)]">
                {highlightPills.slice(0, 3).map((pill, i) => (
                  <div key={i} className="bg-[var(--store-surface)] store-surface border border-[var(--store-border)] rounded-xl p-2.5 text-center shadow-2xs">
                    <span className="text-[11px] font-bold block leading-snug">{pill}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Dynamic Auto-Sliding Showcase Deck */}
          <div className="lg:col-span-6 relative">
            <div className="relative aspect-[4/3] sm:aspect-[16/11] w-full rounded-2xl overflow-hidden border border-[var(--store-border)] bg-[var(--store-surface)] shadow-xl">
              {slides.length > 0 ? (
                slides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className={`absolute inset-0 transition-all duration-500 ${
                      idx === safeIdx ? 'opacity-100 translate-x-0 z-10' : 'opacity-0 translate-x-4 pointer-events-none z-0'
                    }`}
                  >
                    {renderSlideImage(slide, idx)}
                    {slide.title && (
                      <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-slate-950/75 backdrop-blur-md text-white flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-xs font-bold block truncate">{slide.title}</span>
                          {slide.subtitle && (
                            <span className="text-[10px] text-slate-300 block truncate">{slide.subtitle}</span>
                          )}
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/15 shrink-0">
                          {idx + 1}/{count}
                        </span>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8 text-center">
                  <span className="text-2xl font-bold">{storeName}</span>
                </div>
              )}

              {count > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous banner"
                    onClick={goPrev}
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 text-slate-900 shadow-md flex items-center justify-center hover:scale-105 transition cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next banner"
                    onClick={goNext}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 text-slate-900 shadow-md flex items-center justify-center hover:scale-105 transition cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {count > 1 && (
              <div className="flex items-center justify-center gap-2 mt-3">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setActiveIdx(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === safeIdx ? 'w-7 bg-[var(--theme-primary)]' : 'w-2 bg-[var(--store-border)]'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // ============================================================================
  // VARIANT 3: LUXURY BOUTIQUE (Luminous Pearl-Blush Wide Editorial Maison Hero)
  // ============================================================================
  if (variant === 'luxury-fullscreen') {
    return (
      <section
        data-theme-hero="true"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full min-h-[340px] sm:min-h-[410px] lg:min-h-[450px] flex items-center overflow-hidden bg-[#FCF5F6] border-b border-[var(--store-border)]"
      >
        {slides.length > 0 ? (
          slides.map((slide, idx) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-700 ${
                idx === safeIdx ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
              }`}
            >
              {renderSlideImage(slide, idx)}
            </div>
          ))
        ) : (
          <div className="absolute inset-0 bg-gradient-to-r from-rose-50 via-[#FCF5F6] to-amber-50/40" />
        )}
        {/* Delicate pearl-blush veil preserving rich photography */}
        <div className="absolute inset-0 bg-gradient-to-l from-[#FFF9FA]/95 via-[#FFF9FA]/75 to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 py-10 sm:py-14 flex justify-end">
          <div className="max-w-lg text-right space-y-3.5 text-[#2D161E]">
            {badgeText && (
              <span
                data-theme-accent="true"
                className="inline-block px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.26em] shadow-2xs"
              >
                {badgeText}
              </span>
            )}

            <h1 className="text-3xl sm:text-5xl font-theme-heading font-normal tracking-wide leading-[1.1] text-[#2D161E]">
              {currentSlide?.title?.trim() || headline}
            </h1>

            <p className="text-xs sm:text-sm text-[#5C454C] leading-relaxed">
              {currentSlide?.subtitle?.trim() || subtitle}
            </p>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              {secondaryCtaText && secondaryCtaHref && (
                <Link
                  href={secondaryCtaHref}
                  className="px-5 py-2.5 text-xs uppercase tracking-[0.18em] font-medium border border-[#4A1D2C]/25 bg-white/80 hover:bg-white text-[#2D161E] transition"
                >
                  {secondaryCtaText}
                </Link>
              )}
              <a
                data-theme-tone="primary"
                data-theme-btn="true"
                href={primaryCtaHref}
                className="px-7 py-2.5 text-xs uppercase tracking-[0.2em] font-semibold inline-flex items-center gap-2 shadow-md transition hover:opacity-90"
              >
                <span>{primaryCtaText}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ============================================================================
  // VARIANT 4: ORGANIC & NATURAL (Contained Botanical Split Banner Showcase)
  // ============================================================================
  if (variant === 'organic-split') {
    const cover = currentSlide?.imageUrl;
    return (
      <section data-theme-hero="true" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative rounded-[2rem] overflow-hidden border border-[var(--store-border)] bg-[#EBF0E6] min-h-[320px] sm:min-h-[380px] grid grid-cols-1 lg:grid-cols-12 items-center shadow-xs"
        >
          <div className="lg:col-span-6 p-6 sm:p-10 space-y-4 z-10 order-2 lg:order-1">
            {badgeText && (
              <span
                data-theme-accent="true"
                className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider shadow-2xs"
              >
                {badgeText}
              </span>
            )}

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-theme-heading font-normal tracking-tight leading-[1.1] text-[#1E2F1E]">
              {currentSlide?.title?.trim() || headline}
            </h1>

            <p className="text-xs sm:text-sm text-[#435243] max-w-lg leading-relaxed">
              {currentSlide?.subtitle?.trim() || subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                data-theme-tone="primary"
                data-theme-btn="true"
                href={primaryCtaHref}
                className="px-6 py-3 rounded-full text-xs font-bold inline-flex items-center gap-2 shadow hover:opacity-95 transition"
              >
                <span>{primaryCtaText}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              {secondaryCtaText && secondaryCtaHref && (
                <Link
                  href={secondaryCtaHref}
                  className="px-5 py-3 rounded-full text-xs font-semibold border border-[#3F5237]/25 bg-white/80 hover:bg-white text-[#1E2F1E] transition"
                >
                  {secondaryCtaText}
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 h-56 sm:h-72 lg:h-full relative order-1 lg:order-2 overflow-hidden">
            {cover ? (
              <SafeImage
                src={cover}
                alt={storeName}
                fallbackTitle={storeName}
                loading="eager"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-emerald-900/15 flex items-center justify-center font-theme-heading text-2xl text-emerald-950/50">
                {storeName}
              </div>
            )}
            <div className="hidden lg:block absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#EBF0E6] to-transparent" />
          </div>
        </div>
      </section>
    );
  }

  // ============================================================================
  // VARIANT 5: BOLD CREATIVE / PASTEL STUDIO (Airy Full-Width Pastel Carousel + Tagline Strip)
  // ============================================================================
  return (
    <section
      data-theme-hero="true"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative overflow-hidden border-b border-[var(--store-border)]"
    >
      <div className="relative w-full min-h-[320px] sm:min-h-[390px] lg:min-h-[430px] bg-gradient-to-r from-[#FDF2F8] via-[#F8FAFC] to-[#EEF2FF] flex items-center">
        {slides.length > 0 ? (
          slides.map((slide, idx) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-700 ${
                idx === safeIdx ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none z-0'
              }`}
            >
              {renderSlideImage(slide, idx)}
            </div>
          ))
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFF5F8]/95 via-[#FFF5F8]/75 to-white/15 pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-3.5">
            {badgeText && (
              <span
                data-theme-accent="true"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-2xs"
              >
                {badgeText}
              </span>
            )}

            <h1 className="text-3xl sm:text-5xl font-theme-heading font-extrabold tracking-tight leading-[1.08] text-slate-950">
              {currentSlide?.title?.trim() || headline}
            </h1>

            <p className="text-xs sm:text-sm text-slate-700 max-w-md leading-relaxed">
              {currentSlide?.subtitle?.trim() || subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                data-theme-tone="primary"
                data-theme-btn="true"
                href={primaryCtaHref}
                className="px-7 py-3 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 shadow-md hover:opacity-95 transition"
              >
                <span>{primaryCtaText}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              {secondaryCtaText && secondaryCtaHref && (
                <Link
                  href={secondaryCtaHref}
                  className="px-5 py-3 rounded-full text-xs font-semibold border border-slate-300 bg-white/85 hover:bg-white text-slate-900 transition"
                >
                  {secondaryCtaText}
                </Link>
              )}
            </div>
          </div>
        </div>

        {count > 1 && (
          <div className="absolute bottom-4 right-5 z-20 flex items-center gap-1.5 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow border border-black/5">
            <button
              type="button"
              aria-label="Previous banner"
              onClick={goPrev}
              className="p-0.5 text-slate-700 hover:text-slate-950 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono font-bold px-1 text-slate-800">
              {safeIdx + 1}/{count}
            </span>
            <button
              type="button"
              aria-label="Next banner"
              onClick={goNext}
              className="p-0.5 text-slate-700 hover:text-slate-950 cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Centered Editorial Studio Tagline Strip (Template #5 aesthetic) */}
      <div className="bg-[var(--store-surface)] store-surface py-3 px-4 text-center border-t border-[var(--store-border)]">
        <p className="text-xs sm:text-sm font-theme-heading italic tracking-wide text-[var(--store-text-primary)]">
          Crafted with distinction — curated offerings by <span className="font-semibold not-italic">{storeName}</span>
        </p>
      </div>
    </section>
  );
};
