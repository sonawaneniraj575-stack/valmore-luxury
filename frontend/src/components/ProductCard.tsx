import { useState } from 'react';
import { Product } from '@/types/product';
import { useCart } from '@/contexts/CartContext';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  onClick?: (product: Product) => void;
  className?: string;
}

export default function ProductCard({ product, onClick, className }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { addToCart } = useCart();

  const primaryImage = product.images.find((img) => img.isPrimary) || product.images[0];
  const secondaryImage = product.images[1];

  const isOutOfStock = product.inventory.trackInventory && product.inventory.quantity === 0;
  const isLowStock =
    product.inventory.trackInventory &&
    product.inventory.quantity <= product.inventory.lowStockThreshold &&
    product.inventory.quantity > 0;

  const fallbackImg =
    product.category === 'perfume' ? '/images/perfume-editorial.jpg' : '/images/watch-editorial.jpg';

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isOutOfStock) {
      addToCart(product._id, 1);
    }
  };

  const handleCardClick = () => {
    if (onClick) {
      onClick(product);
    } else {
      window.location.href = `/product/${product.slug}`;
    }
  };

  return (
    <article
      className={cn(
        'group relative cursor-pointer flex flex-col bg-transparent',
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleCardClick}
      data-cursor="VIEW"
    >
      {/* Sharp Museum Frame */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#EAE3D5] border border-[#1B1917]/8">
        <img
          src={primaryImage?.url || fallbackImg}
          alt={primaryImage?.alt || product.name}
          onError={(e) => {
            if (e.currentTarget.src !== window.location.origin + fallbackImg) {
              e.currentTarget.src = fallbackImg;
            }
          }}
          className={cn(
            'absolute inset-0 w-full h-full object-cover transition-all duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform opacity-100',
            isHovered && secondaryImage
              ? 'opacity-0 scale-105'
              : isHovered
              ? 'scale-[1.045]'
              : 'scale-100'
          )}
        />

        {secondaryImage && (
          <img
            src={secondaryImage.url}
            alt={secondaryImage.alt}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className={cn(
              'absolute inset-0 w-full h-full object-cover transition-all duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
              isHovered ? 'opacity-100 scale-[1.04]' : 'opacity-0 scale-100'
            )}
          />
        )}

        {/* Restraint Corner Edition Label */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {product.isLimitedEdition && (
            <span className="bg-[#141311]/90 text-[#C5A880] editorial-micro px-3 py-1.5">
              Limited Edition
            </span>
          )}
          {isOutOfStock && (
            <span className="bg-[#FAF8F5]/95 text-[#7A1C1C] editorial-micro px-3 py-1.5 border border-[#7A1C1C]/25">
              Archive · Sold Out
            </span>
          )}
        </div>

        {/* Gentle bottom hover acquire reveal */}
        <div
          className={cn(
            'absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#141311]/75 via-[#141311]/30 to-transparent flex items-end justify-between transition-opacity duration-500',
            isHovered ? 'opacity-100' : 'opacity-0'
          )}
        >
          <span className="editorial-micro text-[#FAF8F5]/85">
            {product.isLimitedEdition && product.limitedEditionDetails
              ? `${product.limitedEditionDetails.remainingPieces} of ${product.limitedEditionDetails.totalPieces} remaining`
              : isLowStock
              ? 'Last Pieces Available'
              : 'View Details'}
          </span>
          {!isOutOfStock && (
            <button
              type="button"
              onClick={handleAddToCart}
              className="hairline-link text-[#FAF8F5] hover:text-[#C5A880]"
            >
              <span>Add to Bag</span>
            </button>
          )}
        </div>
      </div>

      {/* Minimal Caption Below Frame */}
      <div className="pt-5 pb-2 border-b border-[#1B1917]/12 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="editorial-micro text-[#8F7248] mb-1.5">
            {product.category === 'watch' ? 'Timepiece' : 'Parfum'}
            {product.subcategory ? ` · ${product.subcategory}` : ''}
          </p>
          <h3 className="font-serif text-xl lg:text-2xl font-light text-[#1B1917] group-hover:italic transition-all duration-500 truncate">
            {product.name}
          </h3>
          {product.shortDescription && (
            <p className="text-[12px] font-light text-[#5C554C] mt-1.5 line-clamp-1">
              {product.shortDescription}
            </p>
          )}
        </div>

        <div className="text-right shrink-0">
          <p className="font-serif text-lg font-light text-[#1B1917] tabular-nums">
            ${(product?.price || 0).toLocaleString()}
          </p>
          {product.originalPrice && (
            <p className="text-[11px] text-[#8C8378] line-through tabular-nums">
              ${product.originalPrice.toLocaleString()}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
