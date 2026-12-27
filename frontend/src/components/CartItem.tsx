import React, { useState } from 'react';
import { Plus, Minus, X } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

interface CartItemProps {
  item: {
    _id: string;
    product: {
      _id: string;
      name: string;
      slug: string;
      price: number;
      originalPrice?: number;
      images: Array<{
        url: string;
        alt: string;
        isPrimary: boolean;
      }>;
      inventory: {
        quantity: number;
        trackInventory: boolean;
      };
      isActive: boolean;
      isLimitedEdition: boolean;
      limitedEditionDetails?: {
        remainingPieces: number;
      };
    };
    quantity: number;
    addedAt: string;
    totalPrice: number;
  };
}

export const CartItem: React.FC<CartItemProps> = ({ item }) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const { updateCartItem, removeFromCart } = useCart();

  const primaryImage =
    item.product.images.find((img) => img.isPrimary) || item.product.images[0];
  const maxQuantity = item.product.inventory.trackInventory
    ? item.product.inventory.quantity
    : 99;

  const handleQuantityChange = async (newQuantity: number) => {
    if (newQuantity < 0) return;
    setIsUpdating(true);
    try {
      const result = await updateCartItem(item.product._id, newQuantity);
      if (!result.success && result.error) {
        toast.error(result.error);
      }
    } catch {
      toast.error('Failed to update quantity');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRemove = async () => {
    setIsUpdating(true);
    try {
      const result = await removeFromCart(item.product._id);
      if (result.success) {
        toast.success('Removed from bag');
      } else if (result.error) {
        toast.error(result.error);
      }
    } catch {
      toast.error('Failed to remove item');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="flex gap-5 py-5">
      <Link to={`/product/${item.product.slug}`} className="shrink-0">
        <div className="w-20 h-24 bg-[#EAE3D5] overflow-hidden border border-[#1B1917]/8">
          <img
            src={primaryImage?.url || '/images/watch-editorial.jpg'}
            alt={primaryImage?.alt || item.product.name}
            className="w-full h-full object-cover"
          />
        </div>
      </Link>

      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              to={`/product/${item.product.slug}`}
              className="font-serif text-lg font-light text-[#1B1917] hover:italic transition-all block truncate"
            >
              {item.product.name}
            </Link>
            {item.product.isLimitedEdition && (
              <span className="editorial-micro text-[#8F7248] block mt-0.5">
                Limited Edition
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleRemove}
            disabled={isUpdating}
            aria-label="Remove item"
            className="text-[#8C8378] hover:text-[#7A1C1C] transition-colors cursor-pointer p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center justify-between pt-3">
          <div className="flex items-center border border-[#1B1917]/18">
            <button
              type="button"
              onClick={() => handleQuantityChange(item.quantity - 1)}
              disabled={isUpdating || item.quantity <= 1}
              className="w-7 h-7 flex items-center justify-center text-[#1B1917] disabled:opacity-30 cursor-pointer"
              aria-label="Decrease"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-8 text-center text-[12px] tabular-nums">{item.quantity}</span>
            <button
              type="button"
              onClick={() => handleQuantityChange(item.quantity + 1)}
              disabled={
                isUpdating ||
                (item.product.inventory.trackInventory && item.quantity >= maxQuantity)
              }
              className="w-7 h-7 flex items-center justify-center text-[#1B1917] disabled:opacity-30 cursor-pointer"
              aria-label="Increase"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <span className="font-serif text-base font-light tabular-nums text-[#1B1917]">
            ₹{item.totalPrice.toLocaleString('en-IN')}
          </span>
        </div>
      </div>
    </div>
  );
};
