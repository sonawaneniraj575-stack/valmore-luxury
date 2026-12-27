import React from 'react';
import { ArrowRight } from 'lucide-react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import {
  CurtainImage,
  EditorialReveal,
  HairlineDivider,
  MagneticHairlineLink,
  MaskedText,
} from '@/components/luxury/MotionPrimitives';

const MILESTONES = [
  {
    year: '1890',
    location: 'Genève',
    title: 'The First',
    titleItalic: 'Atelier',
    copy: 'Along the quiet banks of Lake Geneva, our founders established a single watchmaking bench devoted exclusively to ultra-thin manual-wind calibres—rejecting volume in favor of heirloom longevity.',
    image: '/images/craft-horology.jpg',
    aspect: 'aspect-[4/5]',
  },
  {
    year: '1925',
    location: 'Paris',
    title: 'Olfactory',
    titleItalic: 'Expansion',
    copy: 'Recognizing an intimate kinship between the fleeting nature of scent and the quiet measure of time, VALMORÉ opened its perfume chamber near Place Vendôme, working solely with natural absolutes and aged oud.',
    image: '/images/craft-perfumery.jpg',
    aspect: 'aspect-[4/5]',
  },
  {
    year: '2025',
    location: 'Genève & Paris',
    title: 'Modern',
    titleItalic: 'Permanence',
    copy: 'Today, fourth-generation artisans uphold the same slow rhythm. Every timepiece is individually regulated, and every crystal flacon is filled by hand in strictly numbered archival editions.',
    image: '/images/atelier-salon.jpg',
    aspect: 'aspect-[16/11]',
  },
];

export default function HeritagePage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1B1917] flex flex-col">
      <Navigation overlayDark />

      {/* Cinematic Dark Hero */}
      <section className="relative h-[78vh] min-h-[520px] w-full overflow-hidden bg-[#141311] text-[#FAF8F5] flex items-end">
        <img
          src="/images/atelier-salon.jpg"
          alt="VALMORÉ archival flagship salon"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/90 via-[#141311]/45 to-[#141311]/40 pointer-events-none" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 md:px-12 lg:px-16 pb-20 md:pb-24">
          <EditorialReveal immediate>
            <span className="editorial-micro text-[#C5A880] block mb-5">
              Est. 1890 · Archival Chronicle
            </span>
          </EditorialReveal>
          <MaskedText
            as="h1"
            immediate
            delay={0.12}
            className="font-serif font-light text-[clamp(3.2rem,6.8vw,6.2rem)] leading-[1.02] text-[#FAF8F5] mb-6"
            lines={[
              <span key="h1">
                Our <em className="italic text-[#EAE3D5]">Heritage</em>
              </span>,
            ]}
          />
          <EditorialReveal immediate delay={0.28}>
            <p className="text-[14px] md:text-[15px] font-light text-[#FAF8F5]/75 max-w-xl leading-[1.8]">
              Over a century of quiet discipline uniting Geneva watchmaking and Parisian haute parfumerie under a single standard of enduring beauty.
            </p>
          </EditorialReveal>
        </div>
      </section>

      {/* Asymmetrical Editorial Milestones */}
      <main className="flex-1">
        <section className="py-28 md:py-40 bg-[#FAF8F5]">
          <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16 space-y-28 md:space-y-40">
            {MILESTONES.map((item, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <div
                  key={item.year}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center"
                >
                  <div
                    className={`lg:col-span-6 ${reversed ? 'lg:order-2' : 'lg:order-1'}`}
                  >
                    <CurtainImage
                      src={item.image}
                      alt={`${item.year} — ${item.title} ${item.titleItalic}`}
                      aspectClassName={item.aspect}
                      parallax
                    />
                  </div>
                  <EditorialReveal
                    className={`lg:col-span-6 ${reversed ? 'lg:order-1 lg:pr-10' : 'lg:order-2 lg:pl-10'}`}
                  >
                    <div className="flex items-center gap-4 mb-6">
                      <span className="font-serif text-4xl font-light text-[#C5A880] tabular-nums">
                        {item.year}
                      </span>
                      <span className="h-px w-10 bg-[#C5A880]/60" />
                      <span className="editorial-micro text-[#8F7248]">{item.location}</span>
                    </div>
                    <h2 className="font-serif font-light text-4xl md:text-5xl text-[#1B1917] leading-[1.08] mb-7">
                      {item.title} <em className="italic">{item.titleItalic}</em>
                    </h2>
                    <p className="text-[15px] font-light leading-[1.9] text-[#5C554C] max-w-lg">
                      {item.copy}
                    </p>
                  </EditorialReveal>
                </div>
              );
            })}
          </div>
        </section>

        {/* Three Quiet Pillars */}
        <section className="py-28 md:py-36 bg-[#EAE3D5] border-t border-[#1B1917]/10">
          <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
            <EditorialReveal className="mb-16">
              <span className="editorial-micro text-[#8F7248] block mb-4">Guiding Principles</span>
              <h2 className="font-serif font-light text-4xl md:text-5xl text-[#1B1917]">
                Three Pillars of <em className="italic">the House</em>
              </h2>
            </EditorialReveal>
            <HairlineDivider className="mb-14" />

            <div className="grid md:grid-cols-3 gap-12 lg:gap-16">
              {[
                {
                  num: 'I',
                  title: 'Craftsmanship',
                  text: 'Every surface—seen or concealed—receives the patient touch of artisans who devote decades to a single discipline.',
                },
                {
                  num: 'II',
                  title: 'Restraint',
                  text: 'True luxury whispers. We pare away ornament until only proportion, raw material, and enduring function remain.',
                },
                {
                  num: 'III',
                  title: 'Provenance',
                  text: 'From traceable 18k gold to wild-harvested botanical absolutes, each creation carries an archival ledger of origin.',
                },
              ].map((pillar, idx) => (
                <EditorialReveal key={pillar.num} delay={idx * 0.1}>
                  <span className="font-serif italic text-3xl text-[#8F7248] block mb-5">
                    {pillar.num}.
                  </span>
                  <h3 className="font-serif text-3xl font-light text-[#1B1917] mb-4">
                    {pillar.title}
                  </h3>
                  <p className="text-[14px] font-light text-[#5C554C] leading-[1.85]">
                    {pillar.text}
                  </p>
                </EditorialReveal>
              ))}
            </div>

            <div className="mt-20 pt-12 border-t border-[#1B1917]/15 flex flex-wrap gap-10">
              <MagneticHairlineLink to="/watches" className="text-[#1B1917]">
                <span>Explore Timepieces</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.25]" />
              </MagneticHairlineLink>
              <MagneticHairlineLink to="/perfumes" className="text-[#1B1917]">
                <span>Discover Perfumery</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.25]" />
              </MagneticHairlineLink>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
