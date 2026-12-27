import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ShoppingBag, User, Package, LogOut, Shield, X } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { CartSheet } from './CartSheet';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { LUXURY_EASE } from './luxury/MotionPrimitives';

const MENU_ITEMS = [
  { label: 'Timepieces', subtitle: 'Haute Horlogerie · Geneva', to: '/watches', image: '/images/watch-editorial.png' },
  { label: 'Perfumery', subtitle: 'Rare Extraits · Paris', to: '/perfumes', image: '/images/perfume-editorial.png' },
  { label: 'The Archive', subtitle: 'Complete Collection', to: '/products', image: '/images/hero-editorial.png' },
  { label: 'Heritage', subtitle: 'Our Maison Since 1890', to: '/heritage', image: '/images/craft-horology.png' },
  { label: 'Private Salon', subtitle: 'Appointments & Inquiries', to: '/contact', image: '/images/atelier-salon.png' },
];

interface NavigationProps {
  /** Force light text over dark cinematic hero while unscrolled */
  overlayDark?: boolean;
}

export default function Navigation({ overlayDark = false }: NavigationProps) {
  const { cart } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState(0);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const cartItemCount = cart?.totalItems || 0;
  const isHeroRoute = overlayDark || location.pathname === '/' || location.pathname === '/heritage';
  const useLightText = isHeroRoute && !isScrolled && !isMenuOpen;

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 56);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-700',
          isScrolled
            ? 'bg-[#FAF8F5]/85 backdrop-blur-md border-b border-[#1B1917]/10 text-[#1B1917]'
            : useLightText
            ? 'bg-gradient-to-b from-[#141311]/55 via-[#141311]/18 to-transparent text-[#FAF8F5] border-b border-[#FAF8F5]/10'
            : 'bg-[#FAF8F5]/90 backdrop-blur-md border-b border-[#1B1917]/10 text-[#1B1917]'
        )}
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
          <div className="grid grid-cols-3 items-center h-20 md:h-[88px]">
            {/* Left Navigation */}
            <div className="flex items-center gap-7 lg:gap-9">
              <button
                type="button"
                onClick={() => setIsMenuOpen(true)}
                aria-label="Open menu"
                className="group flex items-center gap-3 editorial-label py-2 cursor-pointer"
              >
                <span className="flex flex-col gap-[5px] w-6">
                  <span className="block h-px w-full bg-current transition-transform duration-500 origin-left group-hover:scale-x-75" />
                  <span className="block h-px w-4 bg-current transition-all duration-500 group-hover:w-full" />
                </span>
                <span className="hidden sm:inline">Menu</span>
              </button>

              <nav className="hidden lg:flex items-center gap-8">
                <Link
                  to="/watches"
                  className={cn(
                    'editorial-label relative py-1 transition-opacity duration-300',
                    isActive('/watches') ? 'opacity-100' : 'opacity-75 hover:opacity-100'
                  )}
                >
                  Watches
                  {isActive('/watches') && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-px bg-[#C5A880]" />
                  )}
                </Link>
                <Link
                  to="/perfumes"
                  className={cn(
                    'editorial-label relative py-1 transition-opacity duration-300',
                    isActive('/perfumes') ? 'opacity-100' : 'opacity-75 hover:opacity-100'
                  )}
                >
                  Perfumes
                  {isActive('/perfumes') && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-px bg-[#C5A880]" />
                  )}
                </Link>
              </nav>
            </div>

            {/* Centered Brand Wordmark */}
            <div className="flex justify-center">
              <Link
                to="/"
                className="flex flex-col items-center group"
                aria-label="VALMORÉ Home"
              >
                <span className="font-serif text-[22px] sm:text-[26px] md:text-[30px] tracking-[0.26em] font-light leading-none pl-[0.26em]">
                  VALMORÉ
                </span>
                <span
                  className={cn(
                    'hidden sm:block text-[8px] tracking-[0.38em] uppercase mt-1.5 pl-[0.38em] transition-colors duration-500',
                    useLightText ? 'text-[#C5A880]/90' : 'text-[#8F7248]'
                  )}
                >
                  Genève · Paris
                </span>
              </Link>
            </div>

            {/* Right Actions */}
            <div className="flex items-center justify-end gap-6 lg:gap-8">
              <Link
                to="/heritage"
                className={cn(
                  'hidden lg:inline-block editorial-label relative py-1 transition-opacity duration-300',
                  isActive('/heritage') ? 'opacity-100' : 'opacity-75 hover:opacity-100'
                )}
              >
                Heritage
                {isActive('/heritage') && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-px bg-[#C5A880]" />
                )}
              </Link>

              {isAuthenticated ? (
                <DropdownMenu open={isUserMenuOpen} onOpenChange={setIsUserMenuOpen}>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="flex items-center gap-2 editorial-label opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 stroke-[1.5]" />
                      <span className="hidden sm:inline">{user?.firstName}</span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-56 bg-[#FAF8F5] text-[#1B1917] border border-[#1B1917]/15 rounded-none shadow-none p-2"
                  >
                    <div className="px-3 py-2.5">
                      <p className="font-serif text-base text-[#1B1917]">
                        {user?.firstName} {user?.lastName}
                      </p>
                      <p className="text-[11px] text-[#5C554C] truncate mt-0.5">{user?.email}</p>
                    </div>
                    <DropdownMenuSeparator className="bg-[#1B1917]/10" />
                    <DropdownMenuItem asChild className="rounded-none cursor-pointer editorial-label py-2.5">
                      <Link to="/account" className="flex items-center gap-2.5">
                        <User className="w-3.5 h-3.5 stroke-[1.5]" />
                        My Account
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="rounded-none cursor-pointer editorial-label py-2.5">
                      <Link to="/account?tab=orders" className="flex items-center gap-2.5">
                        <Package className="w-3.5 h-3.5 stroke-[1.5]" />
                        Order Archive
                      </Link>
                    </DropdownMenuItem>
                    {user?.role === 'admin' && (
                      <>
                        <DropdownMenuSeparator className="bg-[#1B1917]/10" />
                        <DropdownMenuItem asChild className="rounded-none cursor-pointer editorial-label py-2.5">
                          <Link to="/admin" className="flex items-center gap-2.5">
                            <Shield className="w-3.5 h-3.5 stroke-[1.5]" />
                            Atelier Admin
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator className="bg-[#1B1917]/10" />
                    <DropdownMenuItem
                      onClick={() => {
                        logout();
                        toast.success('Successfully signed out');
                        setIsUserMenuOpen(false);
                      }}
                      className="rounded-none cursor-pointer editorial-label py-2.5 text-[#7A1C1C] focus:text-[#7A1C1C]"
                    >
                      <LogOut className="w-3.5 h-3.5 stroke-[1.5]" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link
                  to="/login"
                  className="hidden sm:inline-block editorial-label opacity-75 hover:opacity-100 transition-opacity"
                >
                  Account
                </Link>
              )}

              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="flex items-center gap-2 editorial-label opacity-85 hover:opacity-100 transition-opacity cursor-pointer"
                aria-label={`Open bag (${cartItemCount} items)`}
              >
                <ShoppingBag className="w-3.5 h-3.5 stroke-[1.5]" />
                <span className="hidden sm:inline">Bag</span>
                <span
                  className={cn(
                    'text-[10px] tracking-[0.12em] tabular-nums',
                    cartItemCount > 0 ? 'text-[#C5A880] font-medium' : 'opacity-65'
                  )}
                >
                  ({cartItemCount})
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Full-Screen Editorial Overlay Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            key="editorial-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="fixed inset-0 z-[100] bg-[#141311] text-[#FAF8F5] flex flex-col justify-between overflow-hidden"
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { clipPath: 'inset(0% 0% 100% 0%)' }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : { clipPath: 'inset(0% 0% 0% 0%)' }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { clipPath: 'inset(0% 0% 100% 0%)' }
            }
            transition={{ duration: 0.85, ease: LUXURY_EASE }}
          >
            {/* Overlay Top Bar */}
            <div className="max-w-[1440px] w-full mx-auto px-6 md:px-12 lg:px-16">
              <div className="grid grid-cols-3 items-center h-20 md:h-[88px] border-b border-[#FAF8F5]/12">
                <button
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2.5 editorial-label text-[#FAF8F5]/80 hover:text-[#FAF8F5] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[1.25]" />
                  <span>Close</span>
                </button>
                <div className="flex justify-center">
                  <span className="font-serif text-[22px] sm:text-[26px] tracking-[0.26em] font-light pl-[0.26em]">
                    VALMORÉ
                  </span>
                </div>
                <div className="flex justify-end">
                  <Link
                    to={isAuthenticated ? '/account' : '/login'}
                    onClick={() => setIsMenuOpen(false)}
                    className="editorial-label text-[#FAF8F5]/75 hover:text-[#C5A880] transition-colors"
                  >
                    {isAuthenticated ? 'My Account' : 'Sign In'}
                  </Link>
                </div>
              </div>
            </div>

            {/* Overlay Main Split Content */}
            <div className="max-w-[1440px] w-full mx-auto px-6 md:px-12 lg:px-16 py-10 md:py-16 grid lg:grid-cols-12 gap-12 items-center flex-1">
              <nav className="lg:col-span-7 flex flex-col gap-3 md:gap-5">
                {MENU_ITEMS.map((item, idx) => (
                  <div key={item.to} className="overflow-hidden">
                    <motion.div
                      initial={prefersReduced ? { opacity: 0 } : { y: '100%' }}
                      animate={prefersReduced ? { opacity: 1 } : { y: '0%' }}
                      transition={{
                        duration: 0.8,
                        delay: 0.16 + idx * 0.06,
                        ease: LUXURY_EASE,
                      }}
                    >
                      <Link
                        to={item.to}
                        onMouseEnter={() => setHoveredMenu(idx)}
                        onClick={() => setIsMenuOpen(false)}
                        className="group flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6 py-2 border-b border-[#FAF8F5]/10 hover:border-[#C5A880]/50 transition-colors duration-500"
                      >
                        <span className="text-[11px] tracking-[0.2em] text-[#C5A880]/80 tabular-nums font-sans">
                          0{idx + 1}
                        </span>
                        <span className="font-serif text-4xl sm:text-5xl md:text-6xl font-light tracking-[-0.02em] text-[#FAF8F5] group-hover:italic group-hover:text-[#C5A880] transition-all duration-500">
                          {item.label}
                        </span>
                        <span className="sm:ml-auto editorial-micro text-[#FAF8F5]/45 group-hover:text-[#FAF8F5]/80 transition-colors">
                          {item.subtitle}
                        </span>
                      </Link>
                    </motion.div>
                  </div>
                ))}
              </nav>

              {/* Editorial Preview Frame (Desktop) */}
              <div className="hidden lg:block lg:col-span-5 pl-8">
                <div className="relative aspect-[4/5] max-h-[520px] w-full ml-auto overflow-hidden bg-[#1E1B18] border border-[#FAF8F5]/10">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={MENU_ITEMS[hoveredMenu].image}
                      src={MENU_ITEMS[hoveredMenu].image}
                      alt={MENU_ITEMS[hoveredMenu].label}
                      className="w-full h-full object-cover"
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.7, ease: LUXURY_EASE }}
                    />
                  </AnimatePresence>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/70 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
                    <span className="editorial-micro text-[#FAF8F5]/85">
                      {MENU_ITEMS[hoveredMenu].subtitle}
                    </span>
                    <span className="font-serif italic text-sm text-[#C5A880]">
                      Edition 2025
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Overlay Bottom Bar */}
            <div className="max-w-[1440px] w-full mx-auto px-6 md:px-12 lg:px-16 pb-8 pt-6 border-t border-[#FAF8F5]/12 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-[#FAF8F5]/55">
              <div className="flex flex-wrap gap-8 editorial-micro">
                <span>Rue du Rhône 42, Genève</span>
                <span>Place Vendôme, Paris</span>
              </div>
              <div className="editorial-micro text-[#C5A880]/80">
                Private Client Services · Concierge
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cart Drawer */}
      <CartSheet isOpen={isCartOpen} onOpenChange={setIsCartOpen} />
    </>
  );
}
