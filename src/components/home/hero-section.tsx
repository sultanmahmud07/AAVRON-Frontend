"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

interface HeroSlide {
  id: string;
  eyebrow: string;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  image: string;
  imageAlt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-1",
    eyebrow: "WEAR YOUR IDENTITY  •  PREMIUM ESSENTIALS",
    headline: "STREETWEAR COLLECTION",
    subtitle: "220+ GSM DROP SHOULDER TEES & EVERYDAY STAPLES",
    ctaLabel: "SHOP NOW",
    ctaHref: "/products",
    secondaryLabel: "DROP SHOULDER",
    secondaryHref: "/categories/drop-shoulder",
    image: "/images/banners/banner-1.png",
    imageAlt: "ARVYNO Streetwear & Drop Shoulder Collection",
  },
  {
    id: "slide-2",
    eyebrow: "STAY WARM  •  STAY STYLISH",
    headline: "WINTER HOODIES",
    subtitle: "HEAVYWEIGHT 350+ GSM BRUSHED COTTON FLEECE",
    ctaLabel: "SHOP NOW",
    ctaHref: "/categories/hoodies",
    secondaryLabel: "BAGGY PANTS",
    secondaryHref: "/categories/baggy-pants",
    image: "/images/banners/banner-2.png",
    imageAlt: "ARVYNO Heavyweight Winter Hoodie Collection",
  },
  {
    id: "slide-3",
    eyebrow: "NEW SEASONAL DROP  •  FACTORY DIRECT QC",
    headline: "SIGNATURE ARCHIVE",
    subtitle: "ARTISANAL ACID WASH & INTERLOCK BAGGY FITS",
    ctaLabel: "SHOP NOW",
    ctaHref: "/categories/new-arrivals",
    secondaryLabel: "ACID WASH",
    secondaryHref: "/categories/acid-wash",
    image: "/images/banners/banner-3.png",
    imageAlt: "ARVYNO Signature Seasonal Collection",
  },
];

const AUTO_SLIDE_DURATION = 5500;

export function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(nextSlide, AUTO_SLIDE_DURATION);
    return () => clearInterval(timer);
  }, [nextSlide]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 50) nextSlide();
    else if (distance < -50) prevSlide();
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const activeSlide = HERO_SLIDES[currentSlide];

  return (
    <section
      aria-label="Featured Collections Banner"
      className="relative w-full h-[380px] sm:h-[460px] lg:h-[520px] xl:h-[560px] overflow-hidden bg-[#1e0405] select-none group"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Full-Width Background Slides */}
      {HERO_SLIDES.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
            index === currentSlide
              ? "opacity-100 z-0"
              : "opacity-0 z-0 pointer-events-none"
          }`}
        >
          <Image
            src={slide.image}
            alt={slide.imageAlt}
            fill
            priority={index === 0}
            sizes="100vw"
            className="object-cover object-right sm:object-[75%_center] lg:object-center"
          />
          {/* Left-focused dark gradient scrim so left typography stays crisp */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/15 sm:from-black/75 sm:via-black/35 sm:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
        </div>
      ))}

      {/* Editorial Centered-Left Content */}
      <div className="relative z-10 max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center">
        <div className="max-w-xl sm:max-w-2xl space-y-4 sm:space-y-5 text-left">
          {/* Flanked Eyebrow Tagline matching reference banner style */}
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block w-10 h-px bg-white/60" />
            <p className="text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-white/95">
              {activeSlide.eyebrow}
            </p>
            <span className="hidden sm:inline-block w-10 h-px bg-white/60" />
          </div>

          {/* Bold Condensed Uppercase Headline */}
          <h1
            key={activeSlide.id + "-headline"}
            className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold italic uppercase tracking-wide text-white leading-[1.03] drop-shadow-md animate-fade-in"
          >
            {activeSlide.headline}
          </h1>

          {/* Subtitle */}
          <p
            key={activeSlide.id + "-sub"}
            className="text-xs sm:text-sm font-medium tracking-[0.18em] uppercase text-white/90 animate-fade-in"
          >
            {activeSlide.subtitle}
          </p>

          {/* Outlined Pill CTA matching Reference Hero ("SHOP NOW ->") */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={activeSlide.ctaHref}
              className="inline-flex items-center gap-2 px-7 py-2.5 sm:py-3 rounded-full border border-white/85 bg-black/30 hover:bg-white text-white hover:text-[#3b0305] backdrop-blur-xs text-xs sm:text-sm font-semibold uppercase tracking-widest transition-all shadow-md"
            >
              <span>{activeSlide.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href={activeSlide.secondaryHref}
              className="inline-flex items-center gap-2 px-6 py-2.5 sm:py-3 rounded-full bg-[#3b0305]/90 hover:bg-[#52080b] border border-white/25 text-white text-xs sm:text-sm font-semibold uppercase tracking-wider transition-all shadow-md"
            >
              <span>{activeSlide.secondaryLabel}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Left / Right Subtle Arrow Controls */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous banner slide"
        className="hidden sm:flex absolute left-3 lg:left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/35 hover:bg-[#3b0305] text-white border border-white/25 items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next banner slide"
        className="hidden sm:flex absolute right-3 lg:right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/35 hover:bg-[#3b0305] text-white border border-white/25 items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Bottom Center Pagination Dots matching Reference */}
      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {HERO_SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => setCurrentSlide(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`rounded-full transition-all cursor-pointer ${
              idx === currentSlide
                ? "w-6 h-2 bg-white shadow-sm"
                : "w-2 h-2 bg-white/50 hover:bg-white/80"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
