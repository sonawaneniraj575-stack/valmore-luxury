export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  category: 'watch' | 'perfume';
  subcategory?: string;
  price: number;
  originalPrice?: number;
  currency: string;
  sku: string;
  images: ProductImage[];
  specifications: ProductSpecification[];
  inventory: ProductInventory;
  dimensions?: ProductDimensions;
  isActive: boolean;
  isLimitedEdition: boolean;
  limitedEditionDetails?: LimitedEditionDetails;
  tags: string[];
  craftingStory?: string;
  heritage?: string;
  materials: string[];
  care?: string[];
  warranty?: ProductWarranty;
  ratings?: ProductRatings;
  createdAt: string;
  updatedAt: string;
}

export interface ProductImage {
  url: string;
  alt: string;
  isPrimary: boolean;
}

export interface ProductSpecification {
  key: string;
  value: string;
  category?: string;
}

export interface ProductInventory {
  quantity: number;
  lowStockThreshold: number;
  trackInventory: boolean;
}

export interface ProductDimensions {
  length?: number;
  width?: number;
  height?: number;
  weight?: number;
  unit: string;
}

export interface LimitedEditionDetails {
  totalPieces: number;
  remainingPieces: number;
  serialNumberRange?: string;
}

export interface ProductWarranty {
  duration: number;
  unit: 'months' | 'years';
  details: string;
}

export interface ProductRatings {
  averageRating: number;
  totalReviews: number;
}

export interface ProductFilters {
  category?: 'watch' | 'perfume' | '' | undefined;
  priceRange?: {
    min: number;
    max: number;
  };
  isLimitedEdition?: boolean;
  inStock?: boolean;
  search?: string;
  sortBy?: 'name' | 'price' | 'newest' | 'rating';
  sortOrder?: 'asc' | 'desc';
}

export interface ProductGridProps {
  products: Product[];
  loading?: boolean;
  filters?: ProductFilters;
  onFilterChange?: (filters: ProductFilters) => void;
  onProductClick?: (product: Product) => void;
}