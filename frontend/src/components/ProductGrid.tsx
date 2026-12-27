import { useState, useMemo } from 'react';
import { Product, ProductFilters } from '@/types/product';
import ProductCard from './ProductCard';
import ProductFiltersComponent from './ProductFilters';
import { SlidersHorizontal, X, LayoutGrid, List } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProductGridProps {
  products: Product[];
  loading?: boolean;
  title?: string;
  subtitle?: string;
  showFilters?: boolean;
  initialFilters?: ProductFilters;
  onProductClick?: (product: Product) => void;
  className?: string;
}

export default function ProductGrid({
  products = [],
  loading = false,
  title,
  subtitle,
  showFilters = true,
  initialFilters = {},
  onProductClick,
  className,
}: ProductGridProps) {
  const [filters, setFilters] = useState<ProductFilters>(initialFilters);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);

  const filteredProducts = useMemo(() => {
    let filtered = [...products];

    if (filters.category) {
      filtered = filtered.filter((p) => p.category === filters.category);
    }

    if (filters.priceRange) {
      filtered = filtered.filter(
        (p) => p.price >= filters.priceRange!.min && p.price <= filters.priceRange!.max
      );
    }

    if (filters.isLimitedEdition !== undefined) {
      filtered = filtered.filter((p) => p.isLimitedEdition === filters.isLimitedEdition);
    }

    if (filters.inStock) {
      filtered = filtered.filter(
        (p) => !p.inventory.trackInventory || p.inventory.quantity > 0
      );
    }

    if (filters.search) {
      const q = filters.search.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.shortDescription?.toLowerCase().includes(q) ||
          p.materials.some((m) => m.toLowerCase().includes(q)) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    const sortBy = filters.sortBy || 'newest';
    const sortOrder = filters.sortOrder || 'desc';

    filtered.sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case 'name':
          cmp = a.name.localeCompare(b.name);
          break;
        case 'price':
          cmp = a.price - b.price;
          break;
        case 'rating':
          cmp = (a.ratings?.averageRating || 0) - (b.ratings?.averageRating || 0);
          break;
        case 'newest':
        default:
          cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });

    return filtered;
  }, [products, filters]);

  const handleFilterChange = (newFilters: ProductFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const clearFilters = () => setFilters(initialFilters.category ? { category: initialFilters.category } : {});

  const hasActiveFilters = Object.entries(filters).some(([key, value]) => {
    if (key === 'category' && initialFilters.category === value) return false;
    if (value === undefined || value === '' || value === null) return false;
    if (typeof value === 'object' && value !== null) {
      return Object.values(value).some((v) => v !== undefined && v !== null);
    }
    return true;
  });

  if (loading) {
    return (
      <div className={cn('space-y-12', className)}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-16">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="space-y-4">
              <div className="aspect-[4/5] bg-[#EAE3D5] animate-pulse" />
              <div className="h-3 bg-[#EAE3D5] w-1/4 animate-pulse" />
              <div className="h-6 bg-[#EAE3D5] w-2/3 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-12', className)}>
      {(title || subtitle) && (
        <div className="max-w-2xl space-y-4">
          {title && (
            <h2 className="font-serif text-4xl font-light text-[#1B1917]">{title}</h2>
          )}
          {subtitle && (
            <p className="text-[14px] font-light text-[#5C554C] leading-relaxed">{subtitle}</p>
          )}
        </div>
      )}

      {showFilters && (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 py-5 border-t border-b border-[#1B1917]/15">
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => setShowFiltersPanel(!showFiltersPanel)}
              className="flex items-center gap-2.5 editorial-label text-[#1B1917] hover:text-[#8F7248] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 stroke-[1.5]" />
              <span>{showFiltersPanel ? 'Hide Filters' : 'Filter & Sort'}</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="flex items-center gap-1.5 editorial-micro text-[#7A1C1C] hover:opacity-75 transition-opacity cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}

            <span className="editorial-micro text-[#8C8378]">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'Creation' : 'Creations'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Gallery grid view"
              className={cn(
                'p-1.5 transition-colors cursor-pointer',
                viewMode === 'grid' ? 'text-[#1B1917]' : 'text-[#8C8378] hover:text-[#1B1917]'
              )}
            >
              <LayoutGrid className="w-4 h-4 stroke-[1.25]" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="Editorial list view"
              className={cn(
                'p-1.5 transition-colors cursor-pointer',
                viewMode === 'list' ? 'text-[#1B1917]' : 'text-[#8C8378] hover:text-[#1B1917]'
              )}
            >
              <List className="w-4 h-4 stroke-[1.25]" />
            </button>
          </div>
        </div>
      )}

      {showFilters && showFiltersPanel && (
        <ProductFiltersComponent
          filters={filters}
          onChange={handleFilterChange}
          products={products}
          onClose={() => setShowFiltersPanel(false)}
        />
      )}

      {filteredProducts.length > 0 ? (
        <div
          className={cn(
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 lg:gap-x-14 gap-y-16 lg:gap-y-24'
              : 'grid grid-cols-1 md:grid-cols-2 gap-12'
          )}
        >
          {filteredProducts.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onClick={onProductClick}
            />
          ))}
        </div>
      ) : (
        <div className="py-24 text-center border border-[#1B1917]/12 space-y-5">
          <h3 className="font-serif text-3xl font-light text-[#1B1917]">
            No creations match your selection
          </h3>
          <p className="text-[13px] font-light text-[#5C554C] max-w-md mx-auto">
            Refine your filters to explore the full Maison archive.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="hairline-link text-[#1B1917] mt-2"
            >
              <span>Reset Selection</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
