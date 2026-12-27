import { useState, useEffect } from 'react';
import { X, Search } from 'lucide-react';
import { Product, ProductFilters as IProductFilters } from '@/types/product';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface ProductFiltersProps {
  filters: IProductFilters;
  onChange: (filters: IProductFilters) => void;
  products: Product[];
  onClose?: () => void;
  className?: string;
}

export default function ProductFilters({
  filters,
  onChange,
  products,
  onClose,
  className,
}: ProductFiltersProps) {
  const safePrices = products.length > 0 ? products.map((p) => p.price) : [0, 20000];
  const minPrice = Math.min(...safePrices);
  const maxPrice = Math.max(...safePrices);

  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [priceRange, setPriceRange] = useState<[number, number]>([
    filters.priceRange?.min ?? minPrice,
    filters.priceRange?.max ?? maxPrice,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm !== (filters.search || '')) {
        onChange({ ...filters, search: searchTerm });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, filters, onChange]);

  const handleSortChange = (value: string) => {
    const [sortBy, sortOrder] = value.split('-');
    onChange({
      ...filters,
      sortBy: sortBy as IProductFilters['sortBy'],
      sortOrder: sortOrder as 'asc' | 'desc',
    });
  };

  return (
    <div
      className={cn(
        'bg-[#F4F0EA] border border-[#1B1917]/12 p-8 lg:p-10',
        className
      )}
    >
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#1B1917]/12">
        <span className="editorial-micro text-[#8F7248]">Refine Archive</span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-[#5C554C] hover:text-[#1B1917] transition-colors cursor-pointer"
            aria-label="Close filters"
          >
            <X className="w-4 h-4 stroke-[1.25]" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Search */}
        <div>
          <span className="editorial-micro text-[#5C554C] block mb-3">Search</span>
          <div className="relative flex items-center border-b border-[#1B1917]/22 focus-within:border-[#1B1917] transition-colors">
            <Search className="w-3.5 h-3.5 text-[#8C8378] mr-2.5 shrink-0" />
            <input
              type="text"
              placeholder="Name, material, note..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent w-full py-2.5 text-[13px] text-[#1B1917] placeholder:text-[#8C8378] focus:outline-none"
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <span className="editorial-micro text-[#5C554C] block mb-3">Discipline</span>
          <div className="flex flex-wrap gap-5 pt-1.5">
            {[
              { label: 'All', val: '' },
              { label: 'Watches', val: 'watch' },
              { label: 'Perfumes', val: 'perfume' },
            ].map((item) => {
              const active = (filters.category || '') === item.val;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...filters,
                      category: (item.val || undefined) as 'watch' | 'perfume' | undefined,
                    })
                  }
                  className={cn(
                    'editorial-label pb-1 border-b transition-colors cursor-pointer',
                    active
                      ? 'text-[#1B1917] border-[#C5A880]'
                      : 'text-[#8C8378] border-transparent hover:text-[#1B1917]'
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Price Range */}
        <div>
          <span className="editorial-micro text-[#5C554C] block mb-4">
            Price · ${priceRange[0].toLocaleString()} — ${priceRange[1].toLocaleString()}
          </span>
          <Slider
            value={priceRange}
            onValueChange={(values) => {
              setPriceRange([values[0], values[1]]);
              onChange({ ...filters, priceRange: { min: values[0], max: values[1] } });
            }}
            min={minPrice}
            max={Math.max(maxPrice, minPrice + 100)}
            step={50}
            className="w-full"
          />
        </div>

        {/* Sort + Edition */}
        <div className="space-y-4">
          <div>
            <span className="editorial-micro text-[#5C554C] block mb-2">Order</span>
            <Select
              value={`${filters.sortBy || 'newest'}-${filters.sortOrder || 'desc'}`}
              onValueChange={handleSortChange}
            >
              <SelectTrigger className="rounded-none border-0 border-b border-[#1B1917]/22 bg-transparent px-0 shadow-none text-[13px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-none bg-[#FAF8F5] border border-[#1B1917]/15 shadow-none">
                <SelectItem value="newest-desc">Newest First</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
                <SelectItem value="name-asc">Alphabetical A–Z</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-6 pt-1">
            <div className="flex items-center gap-2">
              <Checkbox
                id="limited-only"
                checked={filters.isLimitedEdition || false}
                onCheckedChange={(checked) =>
                  onChange({ ...filters, isLimitedEdition: checked ? true : undefined })
                }
                className="rounded-none"
              />
              <Label htmlFor="limited-only" className="editorial-micro text-[#5C554C] cursor-pointer">
                Limited
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="in-stock-only"
                checked={filters.inStock || false}
                onCheckedChange={(checked) =>
                  onChange({ ...filters, inStock: checked ? true : undefined })
                }
                className="rounded-none"
              />
              <Label htmlFor="in-stock-only" className="editorial-micro text-[#5C554C] cursor-pointer">
                Available
              </Label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
