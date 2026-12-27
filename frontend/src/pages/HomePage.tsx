import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useReducedMotion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { api } from '@/lib/api';
import { Product } from '@/types/product';
import {
  CurtainImage,
  EditorialReveal,
  HairlineDivider,
  LUXURY_EASE,
  MagneticHairlineLink,
  MaskedText,
} from '@/components/luxury/MotionPrimitives';
import { useCart } from '@/contexts/CartContext';

const CRAFT_CHAPTERS = [
  {
    id: '01',
    eyebrow: 'Chapter I — Geneva',
    title: 'Hand-Beveled',
    titleItalic: 'Architecture',
    body: 'Every bridge, wheel, and chamfered edge inside a VALMORÉ calibre is finished by hand beneath a master watchmaker’s loupe. Up to four hundred hours precede the moment a movement is cased in 18-karat rose gold.',
    meta: 'Calibre V-1890 · Manual Wind · 72h Reserve',
    image: '/images/craft-horology.jpg',
    fallback: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=1200&q=85',
  },
  {
    id: '02',
    eyebrow: 'Chapter II — Paris',
    title: 'Rare Botanical',
    titleItalic: 'Maceration',
    body: 'In our quiet atelier near Place Vendôme, wild-harvested oud resin, Calabrian bergamot, and Florentine iris rest for months in darkened glass. Each extrait is filtered slowly to preserve the quiet warmth of raw nature.',
    meta: 'Extrait de Parfum · 30% Concentration · 180-Day Aging',
    image: '/images/craft-perfumery.jpg',
    fallback: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=1200&q=85',
  },
  {
    id: '03',
    eyebrow: 'Chapter III — The Salon',
    title: 'Numbered',
    titleItalic: 'Permanence',
    body: 'True rarity resists abundance. Each VALMORÉ edition is produced in strictly numbered series, accompanied by an archival ledger entry signed by its artisan and presented in private limestone salons.',
    meta: 'Archival Provenance · Lifetime Care',
    image: '/images/atelier-salon.jpg',
    fallback: '/images/atelier-salon.jpg',
  },
];

// Asymmetric editorial layout positions for curated showcase
const SHOWCASE_LAYOUTS = [
  'md:col-span-7',
  'md:col-span-5 md:mt-24',
  'md:col-span-5 md:mt-8',
  'md:col-span-7 md:mt-28',
];

export default function HomePage() {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const prefersReduced = useReducedMotion();

  const [products, setProducts] = useState<Product[]>([]);
  const [activeChapter, setActiveChapter] = useState(0);

  const heroRef = useRef<HTMLElement | null>(null);
  const salonRef = useRef<HTMLElement | null>(null);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Hero scroll parallax
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImgY = useTransform(heroProgress, [0, 1], ['0%', '16%']);
  const heroContentY = useTransform(heroProgress, [0, 1], ['0%', '22%']);
  const heroOpacity = useTransform(heroProgress, [0, 0.85], [1, 0]);

  // Salon banner parallax
  const { scrollYProgress: salonProgress } = useScroll({
    target: salonRef,
    offset: ['start end', 'end start'],
  });
  const salonImgY = useTransform(salonProgress, [0, 1], ['-8%', '8%']);

  // Fetch curated live products from backend
  useEffect(() => {
    let mounted = true;
    const loadCurated = async () => {
      try {
        const res = await api.getProducts({ limit: 4 });
        if (!mounted || !res.success || !res.data) return;
        const data = res.data as any;
        const list = Array.isArray(data.products) ? data.products : Array.isArray(data) ? data : [];
        setProducts(list.slice(0, 4));
      } catch {
        // Keep editorial showcase graceful if API is temporarily unavailable
      }
    };
    loadCurated();
    return () => {
      mounted = false;
    };
  }, []);

  // Track sticky storytelling chapter via IntersectionObserver
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-chapter'));
            if (!Number.isNaN(idx)) setActiveChapter(idx);
          }
        });
      },
      { rootMargin: '-40% 0px -40% 0px', threshold: 0.1 }
    );

    chapterRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1B1917]">
      <Navigation overlayDark />

      {/* ------------------------------------------------------------------ */}
      {/* 1. CINEMATIC FULL-VIEWPORT HERO                                     */}
      {/* ------------------------------------------------------------------ */}
      <section
        ref={heroRef}
        className="relative h-[100svh] min-h-[680px] w-full overflow-hidden bg-[#141311] text-[#FAF8F5]"
      >
        {/* Background Media with subtle Ken Burns ambient drift + scroll parallax */}
        <motion.div
          className="absolute inset-0"
          style={prefersReduced ? undefined : { y: heroImgY }}
        >
          <motion.img
            src="/images/hero-editorial.jpg"
            alt="VALMORÉ Swiss dress watch and amber crystal perfume flacon on dark obsidian stone"
            initial={prefersReduced ? { scale: 1 } : { scale: 1.07 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.2, ease: LUXURY_EASE }}
            className="w-full h-full object-cover object-center will-change-transform"
          />
        </motion.div>

        {/* Quiet archival vignettes for effortless legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#141311]/82 via-[#141311]/38 to-[#141311]/20 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/78 via-transparent to-[#141311]/35 pointer-events-none" />

        {/* Hero Typography — Gallery-balanced over negative space */}
        <motion.div
          style={prefersReduced ? undefined : { y: heroContentY, opacity: heroOpacity }}
          className="relative z-10 h-full max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16 flex flex-col justify-center"
        >
          <div className="max-w-2xl pt-14">
            <EditorialReveal immediate delay={0.15} y={14}>
              <div className="flex items-center gap-4 mb-8">
                <span className="h-px w-10 bg-[#C5A880]" />
                <span className="editorial-micro text-[#C5A880]">
                  Est. 1890 · Genève &amp; Paris
                </span>
              </div>
            </EditorialReveal>

            <MaskedText
              as="h1"
              immediate
              delay={0.28}
              stagger={0.12}
              className="font-serif font-light text-[clamp(3.6rem,7.8vw,7.4rem)] leading-[0.98] tracking-[-0.025em] text-[#FAF8F5] mb-9"
              lines={[
                <span key="l1">Quiet</span>,
                <span key="l2">
                  <em className="italic font-light text-[#EAE3D5]">Permanence</em>
                </span>,
              ]}
            />

            <EditorialReveal immediate delay={0.58} y={16}>
              <p className="text-[14px] md:text-[15px] font-light leading-[1.85] text-[#FAF8F5]/75 max-w-md mb-12">
                Haute horlogerie shaped in Geneva. Rare extraits composed in Paris.
                Objects conceived to outlast the noise of every passing season.
              </p>
            </EditorialReveal>

            <EditorialReveal immediate delay={0.74} y={14}>
              <div className="flex flex-wrap items-center gap-10">
                <MagneticHairlineLink
                  to="/watches"
                  className="text-[#FAF8F5] hover:text-[#C5A880] transition-colors"
                >
                  <span>Explore Timepieces</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.25]" />
                </MagneticHairlineLink>

                <MagneticHairlineLink
                  to="/perfumes"
                  className="text-[#FAF8F5]/80 hover:text-[#C5A880] transition-colors"
                >
                  <span>Discover Perfumery</span>
                </MagneticHairlineLink>
              </div>
            </EditorialReveal>
          </div>
        </motion.div>

        {/* Bottom Minimal Scroll Indicator Line */}
        <div className="absolute bottom-8 left-0 right-0 z-10 max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16 flex items-end justify-between">
          <div className="hidden sm:flex items-center gap-3 editorial-micro text-[#FAF8F5]/55">
            <span>Maison Archive</span>
            <span className="h-px w-6 bg-[#FAF8F5]/25" />
            <span>No. 01 / 2025</span>
          </div>

          <div className="mx-auto sm:mx-0 flex flex-col items-center gap-3">
            <span className="editorial-micro text-[#FAF8F5]/55">Scroll</span>
            <div className="relative h-14 w-px bg-[#FAF8F5]/20 overflow-hidden">
              <motion.span
                className="absolute top-0 left-0 w-full h-1/2 bg-[#C5A880]"
                animate={
                  prefersReduced
                    ? undefined
                    : { y: ['-100%', '200%'] }
                }
                transition={{
                  duration: 2.1,
                  repeat: Infinity,
                  ease: LUXURY_EASE,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 2. MAISON MANIFESTO (Alabaster #FAF8F5)                             */}
      {/* ------------------------------------------------------------------ */}
      <section className="py-28 md:py-40 bg-[#FAF8F5]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <EditorialReveal className="lg:col-span-3 pt-2">
              <span className="editorial-micro text-[#8F7248] block mb-4">
                The Maison Philosophy
              </span>
              <div className="h-px w-12 bg-[#C5A880]" />
            </EditorialReveal>

            <div className="lg:col-span-9">
              <MaskedText
                as="h2"
                className="font-serif font-light text-[clamp(2.2rem,4.4vw,3.9rem)] leading-[1.15] tracking-[-0.02em] text-[#1B1917] mb-12 max-w-4xl"
                lines={[
                  <span key="m1">Between the quiet rhythm of a mechanical</span>,
                  <span key="m2">
                    balance wheel and the lingering warmth of <em className="italic text-[#5C554C]">aged</em>
                  </span>,
                  <span key="m3">
                    <em className="italic text-[#5C554C]">botanicals</em>, beauty requires no announcement.
                  </span>,
                ]}
              />

              <HairlineDivider className="mb-12" />

              <div className="grid sm:grid-cols-3 gap-10">
                {[
                  { num: '1890', label: 'Founded in Geneva', detail: 'Independent horological lineage preserved across four generations.' },
                  { num: '400+', label: 'Hours per Calibre', detail: 'Hand-assembled, bevelled, and regulated in quiet workshops.' },
                  { num: '30%', label: 'Extrait Concentration', detail: 'Rare natural absolutes macerated slowly in darkened crystal.' },
                ].map((stat, idx) => (
                  <EditorialReveal key={stat.num} delay={0.1 * idx}>
                    <p className="font-serif text-4xl font-light text-[#1B1917] tracking-[-0.02em] mb-2">
                      {stat.num}
                    </p>
                    <p className="editorial-micro text-[#8F7248] mb-3">{stat.label}</p>
                    <p className="text-[13px] font-light text-[#5C554C] leading-relaxed">
                      {stat.detail}
                    </p>
                  </EditorialReveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 3. ASYMMETRICAL DUAL COLLECTION SHOWCASE (Ivory #F4F0EA)            */}
      {/* ------------------------------------------------------------------ */}
      <section className="py-28 md:py-40 bg-[#F4F0EA] border-t border-b border-[#1B1917]/10">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20 md:mb-28">
            <div>
              <span className="editorial-micro text-[#8F7248] block mb-4">
                Two Disciplines · One Standard
              </span>
              <MaskedText
                as="h2"
                className="font-serif font-light text-[clamp(2.4rem,4.8vw,4.2rem)] leading-[1.06] text-[#1B1917]"
                lines={[
                  <span key="c1">
                    Signature <em className="italic">Collections</em>
                  </span>,
                ]}
              />
            </div>
            <EditorialReveal delay={0.15} className="max-w-sm">
              <p className="text-[13px] font-light leading-relaxed text-[#5C554C]">
                Each discipline is governed by restraint—honoring raw material, architectural proportion, and tactile permanence.
              </p>
            </EditorialReveal>
          </div>

          {/* Asymmetrical 12-col editorial spread */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-14 md:gap-10 lg:gap-14 items-start">
            {/* Watches — Left larger vertical plate */}
            <article
              className="group md:col-span-6 lg:col-span-7 cursor-pointer"
              onClick={() => navigate('/watches')}
            >
              <CurtainImage
                src="/images/watch-editorial.jpg"
                alt="VALMORÉ Swiss 18k rose-gold chronograph on travertine limestone"
                aspectClassName="aspect-[4/5] md:aspect-[5/6]"
                imgClassName="luxury-zoom"
                cursorLabel="EXPLORE"
                parallax
              />
              <div className="mt-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-t border-[#1B1917]/15 pt-6">
                <div>
                  <span className="editorial-micro text-[#8F7248] block mb-2">
                    Collection I · Haute Horlogerie
                  </span>
                  <h3 className="font-serif text-3xl lg:text-4xl font-light text-[#1B1917] group-hover:italic transition-all duration-500">
                    Swiss Timepieces
                  </h3>
                  <p className="text-[13px] font-light text-[#5C554C] mt-3 max-w-md leading-relaxed">
                    Manual-wind chronographs and ultra-thin dress watches cased in warm 18k rose gold and hand-finished steel.
                  </p>
                </div>
                <MagneticHairlineLink
                  to="/watches"
                  className="shrink-0 text-[#1B1917]"
                >
                  <span>View Watches</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.25]" />
                </MagneticHairlineLink>
              </div>
            </article>

            {/* Perfumes — Right offset smaller plate */}
            <article
              className="group md:col-span-6 lg:col-span-5 md:mt-28 lg:mt-40 cursor-pointer"
              onClick={() => navigate('/perfumes')}
            >
              <CurtainImage
                src="/images/perfume-editorial.jpg"
                alt="VALMORÉ Parisian amber extrait perfume flacon on travertine stone"
                aspectClassName="aspect-[3/4]"
                imgClassName="luxury-zoom"
                cursorLabel="DISCOVER"
                delay={0.14}
                parallax
              />
              <div className="mt-8 border-t border-[#1B1917]/15 pt-6">
                <span className="editorial-micro text-[#8F7248] block mb-2">
                  Collection II · Haute Parfumerie
                </span>
                <h3 className="font-serif text-3xl lg:text-4xl font-light text-[#1B1917] group-hover:italic transition-all duration-500 mb-3">
                  Parisian Fragrances
                </h3>
                <p className="text-[13px] font-light text-[#5C554C] leading-relaxed mb-6">
                  Aged oud, Florentine iris, and Calabrian bergamot sealed in faceted heavy crystal with brushed brass caps.
                </p>
                <MagneticHairlineLink
                  to="/perfumes"
                  className="text-[#1B1917]"
                >
                  <span>Discover Scents</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.25]" />
                </MagneticHairlineLink>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 4. STICKY SPLIT-SCREEN CRAFTSMANSHIP (Deep Obsidian #141311)        */}
      {/* ------------------------------------------------------------------ */}
      <section className="bg-[#141311] text-[#FAF8F5] py-28 md:py-40">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
          <div className="mb-20 md:mb-24 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#FAF8F5]/12 pb-10">
            <div>
              <span className="editorial-micro text-[#C5A880] block mb-4">
                Savoir-Faire
              </span>
              <MaskedText
                as="h2"
                className="font-serif font-light text-[clamp(2.4rem,4.6vw,4.1rem)] leading-[1.06] text-[#FAF8F5]"
                lines={[
                  <span key="s1">
                    The Art of <em className="italic text-[#EAE3D5]">Patience</em>
                  </span>,
                ]}
              />
            </div>
            <p className="editorial-micro text-[#FAF8F5]/50">
              Three Chapters of Craft
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
            {/* Pinned Visual Frame */}
            <div className="lg:col-span-6 lg:sticky lg:top-28">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#1E1B18] border border-[#FAF8F5]/12">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={CRAFT_CHAPTERS[activeChapter].id}
                    src={CRAFT_CHAPTERS[activeChapter].image}
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (img.src !== CRAFT_CHAPTERS[activeChapter].fallback) {
                        img.src = CRAFT_CHAPTERS[activeChapter].fallback;
                      }
                    }}
                    alt={`${CRAFT_CHAPTERS[activeChapter].title} ${CRAFT_CHAPTERS[activeChapter].titleItalic}`}
                    className="w-full h-full object-cover"
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, clipPath: 'inset(100% 0% 0% 0%)', scale: 1.07 }
                    }
                    animate={
                      prefersReduced
                        ? { opacity: 1 }
                        : { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }
                    }
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9, ease: LUXURY_EASE }}
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/75 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-[#FAF8F5]/80">
                  <span className="editorial-micro">{CRAFT_CHAPTERS[activeChapter].eyebrow}</span>
                  <span className="font-serif italic text-base text-[#C5A880]">
                    {CRAFT_CHAPTERS[activeChapter].id} / 03
                  </span>
                </div>
              </div>
            </div>

            {/* Scrolling Story Chapters */}
            <div className="lg:col-span-6 lg:py-16 space-y-24 lg:space-y-44">
              {CRAFT_CHAPTERS.map((chapter, idx) => {
                const isCurrent = activeChapter === idx;
                return (
                  <div
                    key={chapter.id}
                    data-chapter={idx}
                    ref={(el) => {
                      chapterRefs.current[idx] = el;
                    }}
                    onClick={() => setActiveChapter(idx)}
                    className={`transition-opacity duration-700 cursor-pointer border-l pl-8 lg:pl-12 ${
                      isCurrent
                        ? 'border-[#C5A880] opacity-100'
                        : 'border-[#FAF8F5]/15 opacity-50 hover:opacity-80'
                    }`}
                  >
                    <span className="editorial-micro text-[#C5A880] block mb-5">
                      {chapter.eyebrow}
                    </span>
                    <h3 className="font-serif text-4xl md:text-5xl font-light leading-[1.08] text-[#FAF8F5] mb-6">
                      {chapter.title}{' '}
                      <em className="italic text-[#EAE3D5]">{chapter.titleItalic}</em>
                    </h3>
                    <p className="text-[15px] font-light leading-[1.85] text-[#FAF8F5]/72 max-w-lg mb-8">
                      {chapter.body}
                    </p>
                    <p className="editorial-micro text-[#FAF8F5]/45 pt-6 border-t border-[#FAF8F5]/12 inline-block">
                      {chapter.meta}
                    </p>
                  </div>
                );
              })}

              <div className="pl-8 lg:pl-12 pt-4">
                <MagneticHairlineLink
                  to="/heritage"
                  className="text-[#FAF8F5] hover:text-[#C5A880]"
                >
                  <span>Read Our Complete Heritage</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.25]" />
                </MagneticHairlineLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 5. CURATED LOOKBOOK SHOWCASE (Warm Sand #EAE3D5)                    */}
      {/* ------------------------------------------------------------------ */}
      <section className="py-28 md:py-40 bg-[#EAE3D5]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20 md:mb-28">
            <div>
              <span className="editorial-micro text-[#8F7248] block mb-4">
                Curated Edit · Live Archive
              </span>
              <MaskedText
                as="h2"
                className="font-serif font-light text-[clamp(2.4rem,4.6vw,4.1rem)] leading-[1.06] text-[#1B1917]"
                lines={[
                  <span key="l1">
                    Objects of <em className="italic">Desire</em>
                  </span>,
                ]}
              />
            </div>
            <MagneticHairlineLink to="/products" className="text-[#1B1917]">
              <span>View Complete Archive</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.25]" />
            </MagneticHairlineLink>
          </div>

          {/* Asymmetrical staggered 12-col editorial lookbook */}
          {products.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-x-10 lg:gap-x-16 gap-y-20 items-start">
              {products.map((product, idx) => {
                const img =
                  product.images.find((i) => i.isPrimary) || product.images[0];
                const layoutClass = SHOWCASE_LAYOUTS[idx % SHOWCASE_LAYOUTS.length];
                const isWide = idx === 0 || idx === 3;

                return (
                  <article
                    key={product._id}
                    className={`group ${layoutClass}`}
                  >
                    <CurtainImage
                      src={img?.url || '/images/watch-editorial.jpg'}
                      alt={img?.alt || product.name}
                      aspectClassName={isWide ? 'aspect-[16/11]' : 'aspect-[4/5]'}
                      imgClassName="luxury-zoom"
                      cursorLabel="VIEW"
                      delay={idx * 0.08}
                      onClick={() => navigate(`/product/${product.slug}`)}
                    >
                      {product.isLimitedEdition && (
                        <span className="absolute top-5 left-5 bg-[#141311]/88 text-[#C5A880] editorial-micro px-3.5 py-2 backdrop-blur-sm">
                          Limited Edition
                        </span>
                      )}
                    </CurtainImage>

                    <div className="mt-6 pt-5 border-t border-[#1B1917]/15 flex items-start justify-between gap-6">
                      <div
                        className="cursor-pointer"
                        onClick={() => navigate(`/product/${product.slug}`)}
                      >
                        <p className="editorial-micro text-[#8F7248] mb-2">
                          {product.category === 'watch' ? 'Timepiece' : 'Parfum'}
                          {product.subcategory ? ` · ${product.subcategory}` : ''}
                        </p>
                        <h3 className="font-serif text-2xl lg:text-3xl font-light text-[#1B1917] group-hover:italic transition-all duration-500">
                          {product.name}
                        </h3>
                        <div className="mt-3 overflow-hidden max-h-10 opacity-75 md:opacity-0 md:group-hover:opacity-100 transition-all duration-500">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(product._id, 1);
                            }}
                            className="hairline-link text-[#1B1917]"
                          >
                            <span>Acquire Piece</span>
                          </button>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-serif text-xl lg:text-2xl font-light text-[#1B1917] tabular-nums">
                          ${(product.price || 0).toLocaleString()}
                        </p>
                        {product.isLimitedEdition && product.limitedEditionDetails && (
                          <p className="editorial-micro text-[#7A1C1C] mt-1.5">
                            {product.limitedEditionDetails.remainingPieces} /{' '}
                            {product.limitedEditionDetails.totalPieces} Left
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="border border-[#1B1917]/15 py-20 text-center">
              <p className="font-serif text-2xl font-light text-[#5C554C] mb-6">
                Our seasonal edit is currently being curated.
              </p>
              <Link to="/products" className="hairline-link text-[#1B1917]">
                <span>Enter The Archive</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.25]" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 6. FULL-BLEED SALON & APPOINTMENT BANNER                            */}
      {/* ------------------------------------------------------------------ */}
      <section
        ref={salonRef}
        className="relative h-[82vh] min-h-[540px] w-full overflow-hidden bg-[#141311] text-[#FAF8F5] flex items-center"
      >
        <motion.div
          className="absolute inset-0 -top-[10%] h-[120%]"
          style={prefersReduced ? undefined : { y: salonImgY }}
        >
          <img
            src="/images/atelier-salon.jpg"
            alt="VALMORÉ private flagship salon with travertine arches and alabaster plinths"
            className="w-full h-full object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-[#141311]/52 pointer-events-none" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16 text-center w-full">
          <EditorialReveal>
            <span className="editorial-micro text-[#C5A880] block mb-6">
              Genève · Paris · Private Viewings
            </span>
          </EditorialReveal>
          <MaskedText
            as="h2"
            className="font-serif font-light text-[clamp(2.8rem,6vw,5.4rem)] leading-[1.04] text-[#FAF8F5] max-w-3xl mx-auto mb-8"
            lines={[
              <span key="p1">
                Visit <em className="italic">the Salon</em>
              </span>,
            ]}
          />
          <EditorialReveal delay={0.2}>
            <p className="text-[14px] font-light text-[#FAF8F5]/80 max-w-lg mx-auto leading-relaxed mb-12">
              Experience our rarest horological calibres and bespoke fragrance consultations in quiet seclusion, strictly by appointment.
            </p>
            <MagneticHairlineLink
              to="/contact"
              className="text-[#FAF8F5] hover:text-[#C5A880]"
            >
              <span>Request Private Appointment</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.25]" />
            </MagneticHairlineLink>
          </EditorialReveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}
