import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, Shield, Truck, RotateCcw } from 'lucide-react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { Product } from '@/types/product';
import { useCart } from '@/contexts/CartContext';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import {
  CurtainImage,
  EditorialReveal,
  HairlineDivider,
  MaskedText,
} from '@/components/luxury/MotionPrimitives';
import { toast } from 'sonner';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!slug) return;
      try {
        setLoading(true);
        const response = await api.getProductBySlug(slug);
        if (response.success && response.data) {
          const productData = (response.data as any).product as Product;
          setProduct(productData);
          setError(null);
        } else {
          setError(response.error || 'Creation not found');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load creation');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  useEffect(() => {
    if (product?.images && product.images.length > 0) {
      setSelectedImageIndex(0);
    }
  }, [product]);

  const handleAddToCart = async () => {
    if (!product) return;
    try {
      setIsAddingToCart(true);
      await addToCart(product._id, quantity);
      toast.success(`${product.name} added to your bag.`);
    } catch {
      toast.error('Unable to add this piece right now.');
    } finally {
      setIsAddingToCart(false);
    }
  };

  const isOutOfStock = product?.inventory?.trackInventory && product.inventory.quantity === 0;
  const maxQty = product?.inventory?.trackInventory ? product.inventory.quantity : 10;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5]">
        <Navigation />
        <main className="pt-36 pb-24 max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
          <div className="grid lg:grid-cols-12 gap-14">
            <div className="lg:col-span-7 aspect-[4/5] bg-[#EAE3D5] animate-pulse" />
            <div className="lg:col-span-5 space-y-6 pt-6">
              <div className="h-3 w-32 bg-[#EAE3D5] animate-pulse" />
              <div className="h-12 w-3/4 bg-[#EAE3D5] animate-pulse" />
              <div className="h-6 w-28 bg-[#EAE3D5] animate-pulse" />
              <div className="h-px w-full bg-[#EAE3D5]" />
              <div className="h-24 w-full bg-[#EAE3D5] animate-pulse" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
        <Navigation />
        <main className="flex-1 pt-40 pb-28 px-6 text-center max-w-xl mx-auto">
          <span className="editorial-micro text-[#8F7248] block mb-4">Archive Notice</span>
          <h1 className="font-serif text-4xl font-light mb-5">Piece Not Found</h1>
          <p className="text-[14px] font-light text-[#5C554C] mb-10">{error}</p>
          <Link to="/products" className="hairline-link text-[#1B1917]">
            <ArrowLeft className="w-3.5 h-3.5 stroke-[1.25]" />
            <span>Return to Archive</span>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const activeImage = product.images[selectedImageIndex] || product.images[0];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1B1917] flex flex-col">
      <Navigation />

      <main className="flex-1 pt-28 md:pt-36 pb-28 max-w-[1440px] w-full mx-auto px-6 md:px-12 lg:px-16">
        {/* Minimal Breadcrumb */}
        <div className="flex items-center gap-3 editorial-micro text-[#8C8378] mb-12">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 hover:text-[#1B1917] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 stroke-[1.25]" />
            <span>Back</span>
          </button>
          <span>/</span>
          <Link
            to={product.category === 'watch' ? '/watches' : '/perfumes'}
            className="hover:text-[#1B1917] transition-colors"
          >
            {product.category === 'watch' ? 'Watches' : 'Perfumes'}
          </Link>
          <span>/</span>
          <span className="text-[#1B1917] truncate">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
          {/* Gallery Left */}
          <div className="lg:col-span-7 space-y-5">
            <CurtainImage
              src={activeImage?.url || '/images/watch-editorial.jpg'}
              alt={activeImage?.alt || product.name}
              aspectClassName="aspect-[4/5]"
              priority
              className="border border-[#1B1917]/10"
            >
              {product.isLimitedEdition && (
                <span className="absolute top-6 left-6 bg-[#141311]/90 text-[#C5A880] editorial-micro px-4 py-2">
                  Limited Edition
                </span>
              )}
            </CurtainImage>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((image, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    className={cn(
                      'aspect-square overflow-hidden bg-[#EAE3D5] border transition-colors cursor-pointer',
                      selectedImageIndex === idx
                        ? 'border-[#1B1917]'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    )}
                  >
                    <img
                      src={image.url}
                      alt={image.alt}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sticky Details Right */}
          <div className="lg:col-span-5 lg:sticky lg:top-32 space-y-8">
            <div>
              <EditorialReveal immediate>
                <span className="editorial-micro text-[#8F7248] block mb-4">
                  {product.category === 'watch' ? 'Haute Horlogerie' : 'Haute Parfumerie'}
                  {product.subcategory ? ` · ${product.subcategory}` : ''}
                </span>
              </EditorialReveal>

              <MaskedText
                as="h1"
                immediate
                delay={0.1}
                className="font-serif font-light text-4xl md:text-5xl leading-[1.08] text-[#1B1917] mb-5"
                lines={[<span key="p">{product.name}</span>]}
              />

              <div className="flex items-baseline gap-4">
                <span className="font-serif text-3xl font-light text-[#1B1917] tabular-nums">
                  ${(product.price || 0).toLocaleString()}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-[#8C8378] line-through tabular-nums">
                    ${product.originalPrice.toLocaleString()}
                  </span>
                )}
              </div>
            </div>

            <HairlineDivider />

            <p className="text-[14px] font-light leading-[1.85] text-[#5C554C]">
              {product.description}
            </p>

            {product.isLimitedEdition && product.limitedEditionDetails && (
              <div className="border-l-2 border-[#7A1C1C] bg-[#F4F0EA] px-6 py-4">
                <p className="editorial-micro text-[#7A1C1C] mb-1">Numbered Series</p>
                <p className="font-serif text-lg font-light text-[#1B1917]">
                  {product.limitedEditionDetails.remainingPieces} of{' '}
                  {product.limitedEditionDetails.totalPieces} pieces remaining in the vault
                </p>
              </div>
            )}

            {/* Quantity & Acquire CTA */}
            <div className="space-y-5 pt-2">
              <div className="flex items-center justify-between border-b border-[#1B1917]/15 pb-4">
                <span className="editorial-micro text-[#5C554C]">Quantity</span>
                <div className="flex items-center gap-6">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="p-1 text-[#1B1917] disabled:opacity-30 cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-serif text-lg tabular-nums w-6 text-center">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(maxQty, quantity + 1))}
                    disabled={quantity >= maxQty}
                    className="p-1 text-[#1B1917] disabled:opacity-30 cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock || isAddingToCart}
                className="w-full h-14 bg-[#141311] text-[#FAF8F5] editorial-label tracking-[0.22em] hover:bg-[#2A2520] transition-colors duration-500 disabled:opacity-45 cursor-pointer"
              >
                {isOutOfStock
                  ? 'Currently Unavailable'
                  : isAddingToCart
                  ? 'Adding to Bag...'
                  : 'Add to Shopping Bag'}
              </button>
            </div>

            {/* Quiet Service Guarantees */}
            <div className="grid grid-cols-3 gap-4 pt-2 border-t border-[#1B1917]/12">
              <div className="space-y-1.5 pt-4">
                <Shield className="w-4 h-4 text-[#8F7248] stroke-[1.25]" />
                <p className="editorial-micro text-[#5C554C]">Authenticated</p>
              </div>
              <div className="space-y-1.5 pt-4">
                <Truck className="w-4 h-4 text-[#8F7248] stroke-[1.25]" />
                <p className="editorial-micro text-[#5C554C]">Insured Courier</p>
              </div>
              <div className="space-y-1.5 pt-4">
                <RotateCcw className="w-4 h-4 text-[#8F7248] stroke-[1.25]" />
                <p className="editorial-micro text-[#5C554C]">30-Day Return</p>
              </div>
            </div>

            {/* Technical Specifications */}
            {product.specifications?.length > 0 && (
              <div className="pt-4">
                <span className="editorial-micro text-[#8F7248] block mb-4">
                  Specifications &amp; Provenance
                </span>
                <div className="divide-y divide-[#1B1917]/12 border-t border-b border-[#1B1917]/12">
                  {product.specifications.map((spec, idx) => (
                    <div key={idx} className="flex justify-between py-3.5 text-[13px] gap-4">
                      <span className="text-[#5C554C] font-light">{spec.key}</span>
                      <span className="text-[#1B1917] text-right">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
