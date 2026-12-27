import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Product, ProductFilters } from '@/types/product';
import ProductGrid from '@/components/ProductGrid';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { api } from '@/lib/api';
import {
  EditorialReveal,
  HairlineDivider,
  MaskedText,
} from '@/components/luxury/MotionPrimitives';

interface ProductsPageProps {
  category?: 'watch' | 'perfume';
  title?: string;
  subtitle?: string;
}

export default function ProductsPage({
  category,
  title = 'The Archive',
  subtitle = 'Discover our curated collection of Swiss-crafted mechanical timepieces and rare Parisian fragrances, composed in numbered editions.',
}: ProductsPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await api.getProducts({ category, limit: 50 });
        if (response.success && response.data) {
          const data = response.data as any;
          const productsArray = data.products || data;
          setProducts(Array.isArray(productsArray) ? productsArray : []);
          setError(null);
        } else {
          setError(response.error || 'Failed to fetch creations');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category]);

  const handleProductClick = (product: Product) => {
    navigate(`/product/${product.slug}`);
  };

  const initialFilters: ProductFilters = category ? { category } : {};
  const eyebrow =
    category === 'watch'
      ? 'Collection I · Haute Horlogerie'
      : category === 'perfume'
      ? 'Collection II · Haute Parfumerie'
      : 'Maison VALMORÉ · Complete Collection';

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1B1917] flex flex-col">
      <Navigation />

      {/* Editorial Collection Header Band */}
      <section className="pt-36 md:pt-44 pb-16 md:pb-20 bg-[#F4F0EA] border-b border-[#1B1917]/10">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-7">
              <EditorialReveal immediate>
                <span className="editorial-micro text-[#8F7248] block mb-5">
                  {eyebrow}
                </span>
              </EditorialReveal>
              <MaskedText
                as="h1"
                immediate
                delay={0.1}
                className="font-serif font-light text-[clamp(3rem,6vw,5.4rem)] leading-[1.02] text-[#1B1917]"
                lines={[<span key="t">{title}</span>]}
              />
            </div>
            <EditorialReveal immediate delay={0.2} className="lg:col-span-5">
              <p className="text-[14px] font-light text-[#5C554C] leading-[1.8] max-w-md lg:ml-auto">
                {subtitle}
              </p>
            </EditorialReveal>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 md:px-12 lg:px-16 py-16 md:py-24">
        {error ? (
          <div className="py-24 text-center border border-[#1B1917]/12 space-y-6">
            <h2 className="font-serif text-3xl font-light text-[#1B1917]">
              Unable to Retrieve Archive
            </h2>
            <p className="text-[13px] font-light text-[#5C554C]">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="hairline-link text-[#1B1917]"
            >
              <span>Attempt Again</span>
            </button>
          </div>
        ) : (
          <ProductGrid
            products={products}
            loading={loading}
            showFilters
            initialFilters={initialFilters}
            onProductClick={handleProductClick}
          />
        )}

        <HairlineDivider className="mt-24" />
      </main>

      <Footer />
    </div>
  );
}
