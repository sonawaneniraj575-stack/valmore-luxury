import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { HairlineDivider, EditorialReveal } from './luxury/MotionPrimitives';

export default function Footer() {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success('Welcome to the VALMORÉ Private Dispatch.');
    setEmail('');
  };

  return (
    <footer className="bg-[#141311] text-[#FAF8F5] pt-28 pb-14">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-12 pb-24">
          {/* Private Dispatch */}
          <EditorialReveal className="lg:col-span-5">
            <span className="editorial-micro text-[#C5A880] block mb-6">
              Private Dispatch
            </span>
            <h3 className="font-serif text-3xl md:text-4xl font-light leading-tight text-[#FAF8F5] mb-5">
              Receive letters from <em className="italic">the Maison</em>.
            </h3>
            <p className="text-sm text-[#FAF8F5]/60 leading-relaxed max-w-md mb-9 font-light">
              Discreet notices regarding numbered horological editions, seasonal Parisian extraits, and private salon viewings.
            </p>

            <form onSubmit={handleSubscribe} className="max-w-md">
              <div className="flex items-center border-b border-[#FAF8F5]/25 focus-within:border-[#C5A880] transition-colors duration-500 pb-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="YOUR EMAIL ADDRESS"
                  aria-label="Email address for private dispatch"
                  className="bg-transparent w-full text-[11px] tracking-[0.2em] uppercase text-[#FAF8F5] placeholder:text-[#FAF8F5]/35 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="ml-4 text-[#C5A880] hover:translate-x-1 transition-transform duration-500 cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4 stroke-[1.25]" />
                </button>
              </div>
            </form>
          </EditorialReveal>

          {/* Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-10 lg:pl-16">
            <EditorialReveal delay={0.08}>
              <span className="editorial-micro text-[#C5A880] block mb-6">
                Collections
              </span>
              <ul className="space-y-4">
                {[
                  { label: 'Swiss Timepieces', to: '/watches' },
                  { label: 'Parisian Perfumery', to: '/perfumes' },
                  { label: 'Full Archive', to: '/products' },
                  { label: 'Limited Editions', to: '/products' },
                ].map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm font-light text-[#FAF8F5]/65 hover:text-[#FAF8F5] transition-colors duration-300"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </EditorialReveal>

            <EditorialReveal delay={0.14}>
              <span className="editorial-micro text-[#C5A880] block mb-6">
                La Maison
              </span>
              <ul className="space-y-4">
                {[
                  { label: 'Heritage Since 1890', to: '/heritage' },
                  { label: 'Private Concierge', to: '/contact' },
                  { label: 'Client Account', to: '/account' },
                  { label: 'Terms & Conditions', to: '/terms' },
                  { label: 'Privacy Policy', to: '/privacy' },
                ].map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm font-light text-[#FAF8F5]/65 hover:text-[#FAF8F5] transition-colors duration-300"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </EditorialReveal>

            <EditorialReveal delay={0.2} className="col-span-2 sm:col-span-1">
              <span className="editorial-micro text-[#C5A880] block mb-6">
                Salons
              </span>
              <div className="space-y-6 text-sm font-light text-[#FAF8F5]/60 leading-relaxed">
                <div>
                  <p className="text-[#FAF8F5]/90 mb-1">Genève</p>
                  <p>Rue du Rhône 42<br />1204 Geneva, Switzerland</p>
                </div>
                <div>
                  <p className="text-[#FAF8F5]/90 mb-1">Paris</p>
                  <p>18 Place Vendôme<br />75001 Paris, France</p>
                </div>
              </div>
            </EditorialReveal>
          </div>
        </div>

        {/* Monumental subtle brand wordmark */}
        <HairlineDivider dark />
        <div className="py-12 md:py-16 flex items-center justify-center overflow-hidden">
          <span
            aria-hidden="true"
            className="font-serif text-[clamp(3.2rem,14vw,12rem)] leading-none font-light tracking-[0.22em] pl-[0.22em] text-[#FAF8F5]/[0.07] select-none"
          >
            VALMORÉ
          </span>
        </div>
        <HairlineDivider dark />

        {/* Bottom Legal Row */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <p className="editorial-micro text-[#FAF8F5]/45">
            © {new Date().getFullYear()} Maison VALMORÉ — All Rights Reserved
          </p>
          <p className="editorial-micro text-[#C5A880]/70">
            Haute Horlogerie &amp; Haute Parfumerie
          </p>
        </div>
      </div>
    </footer>
  );
}
