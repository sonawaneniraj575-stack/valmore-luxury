import React from 'react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ShoppingBag, ArrowRight, Trash2 } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { CartItem } from './CartItem';
import { useNavigate } from 'react-router-dom';

interface CartSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CartSheet: React.FC<CartSheetProps> = ({ isOpen, onOpenChange }) => {
  const { cart, isLoading, clearCart } = useCart();
  const navigate = useNavigate();

  const handleClearCart = async () => {
    if (window.confirm('Clear all items from your shopping bag?')) {
      await clearCart();
    }
  };

  const handleCheckout = () => {
    onOpenChange(false);
    navigate('/checkout');
  };

  const hasItems = cart && cart.items && cart.items.length > 0;

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col h-full bg-[#FAF8F5] text-[#1B1917] border-l border-[#1B1917]/15 rounded-none p-8">
        <SheetHeader className="pb-6 border-b border-[#1B1917]/12 space-y-2 text-left">
          <SheetTitle className="font-serif text-3xl font-light tracking-[-0.01em] text-[#1B1917] flex items-baseline gap-3">
            <span>Your Bag</span>
            {cart && cart.totalItems > 0 && (
              <span className="editorial-micro text-[#8F7248]">
                ({cart.totalItems} {cart.totalItems === 1 ? 'Piece' : 'Pieces'})
              </span>
            )}
          </SheetTitle>
          <SheetDescription className="text-[12px] font-light text-[#5C554C]">
            {isLoading
              ? 'Retrieving your selection...'
              : hasItems
              ? 'Review your curated pieces prior to private checkout.'
              : 'Your shopping bag is currently empty.'}
          </SheetDescription>
        </SheetHeader>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-6 h-6 border border-[#C5A880] border-t-transparent animate-spin" />
          </div>
        ) : hasItems ? (
          <div className="flex-1 flex flex-col min-h-0 pt-5">
            <div className="flex justify-end mb-4">
              <button
                type="button"
                onClick={handleClearCart}
                className="flex items-center gap-1.5 editorial-micro text-[#8C8378] hover:text-[#7A1C1C] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear Bag</span>
              </button>
            </div>

            <ScrollArea className="flex-1 -mx-2 px-2">
              <div className="divide-y divide-[#1B1917]/10">
                {cart!.items.map((item) => (
                  <CartItem key={item._id} item={item} />
                ))}
              </div>
            </ScrollArea>

            <div className="border-t border-[#1B1917]/15 mt-6 pt-6 space-y-5">
              <div className="space-y-2.5 text-[13px] font-light">
                <div className="flex justify-between">
                  <span className="text-[#5C554C]">Subtotal</span>
                  <span className="tabular-nums">₹{cart!.subtotal.toLocaleString('en-IN')}</span>
                </div>
                {cart!.estimatedTax && (
                  <div className="flex justify-between">
                    <span className="text-[#5C554C]">Estimated Tax</span>
                    <span className="tabular-nums">₹{cart!.estimatedTax.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {cart!.estimatedShipping !== undefined && (
                  <div className="flex justify-between">
                    <span className="text-[#5C554C]">Insured Courier</span>
                    <span className="tabular-nums">
                      {cart!.estimatedShipping === 0
                        ? 'Complimentary'
                        : `₹${cart!.estimatedShipping.toLocaleString('en-IN')}`}
                    </span>
                  </div>
                )}
                <div className="h-px bg-[#1B1917]/12 my-3" />
                <div className="flex justify-between items-baseline">
                  <span className="editorial-micro text-[#1B1917]">Estimated Total</span>
                  <span className="font-serif text-2xl font-light tabular-nums">
                    ₹{(cart!.estimatedTotal || cart!.subtotal).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="w-full h-14 bg-[#141311] text-[#FAF8F5] editorial-label tracking-[0.22em] hover:bg-[#2A2520] transition-colors flex items-center justify-center gap-3 cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.25]" />
              </button>

              <p className="editorial-micro text-center text-[#8C8378]">
                Discreet Packaging · Insured Delivery
              </p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6 space-y-6">
            <ShoppingBag className="w-8 h-8 text-[#C5A880] stroke-[1]" />
            <div className="space-y-2">
              <h3 className="font-serif text-2xl font-light">An Empty Gallery</h3>
              <p className="text-[13px] font-light text-[#5C554C] max-w-xs">
                Explore our Swiss timepieces and Parisian extraits to begin your collection.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="hairline-link text-[#1B1917]"
            >
              <span>Continue Exploring</span>
            </button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};
