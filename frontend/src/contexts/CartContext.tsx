import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '@/lib/api';
import { useAuth } from './AuthContext';

interface CartItem {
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
}

interface Cart {
  _id: string;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  estimatedTax?: number;
  estimatedShipping?: number;
  estimatedTotal?: number;
  currency: string;
}

interface CartContextType {
  cart: Cart | null;
  isLoading: boolean;
  addToCart: (productId: string, quantity?: number) => Promise<{ success: boolean; error?: string; message?: string }>;
  updateCartItem: (productId: string, quantity: number) => Promise<{ success: boolean; error?: string; message?: string }>;
  removeFromCart: (productId: string) => Promise<{ success: boolean; error?: string; message?: string }>;
  clearCart: () => Promise<{ success: boolean; error?: string; message?: string }>;
  refreshCart: () => Promise<void>;
  getItemQuantity: (productId: string) => number;
  isInCart: (productId: string) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  const refreshCart = async () => {
    try {
      const response = await api.getCart();
      if (response.success && response.data) {
        setCart((response.data as any).cart);
      } else {
        setCart(null);
      }
    } catch (error) {
      console.error('Failed to refresh cart:', error);
    }
  };

  useEffect(() => {
    const initializeCart = async () => {
      await refreshCart();
      setIsLoading(false);
    };

    initializeCart();
  }, [isAuthenticated]);

  const addToCart = async (productId: string, quantity: number = 1) => {
    try {
      const response = await api.addToCart(productId, quantity);
      
      if (response.success) {
        await refreshCart();
        return { 
          success: true, 
          message: `Added to cart successfully` 
        };
      } else {
        return { 
          success: false, 
          error: response.error || 'Failed to add to cart',
          message: response.message 
        };
      }
    } catch (error) {
      return { 
        success: false, 
        error: 'Network error',
        message: 'Unable to add item to cart' 
      };
    }
  };

  const updateCartItem = async (productId: string, quantity: number) => {
    try {
      const response = await api.updateCartItem(productId, quantity);
      
      if (response.success) {
        await refreshCart();
        return { 
          success: true, 
          message: quantity === 0 ? 'Item removed from cart' : 'Cart updated successfully' 
        };
      } else {
        return { 
          success: false, 
          error: response.error || 'Failed to update cart',
          message: response.message 
        };
      }
    } catch (error) {
      return { 
        success: false, 
        error: 'Network error',
        message: 'Unable to update cart' 
      };
    }
  };

  const removeFromCart = async (productId: string) => {
    try {
      const response = await api.removeFromCart(productId);
      
      if (response.success) {
        await refreshCart();
        return { 
          success: true, 
          message: 'Item removed from cart' 
        };
      } else {
        return { 
          success: false, 
          error: response.error || 'Failed to remove item',
          message: response.message 
        };
      }
    } catch (error) {
      return { 
        success: false, 
        error: 'Network error',
        message: 'Unable to remove item from cart' 
      };
    }
  };

  const clearCart = async () => {
    try {
      const response = await api.clearCart();
      
      if (response.success) {
        setCart(null);
        return { 
          success: true, 
          message: 'Cart cleared successfully' 
        };
      } else {
        return { 
          success: false, 
          error: response.error || 'Failed to clear cart',
          message: response.message 
        };
      }
    } catch (error) {
      return { 
        success: false, 
        error: 'Network error',
        message: 'Unable to clear cart' 
      };
    }
  };

  const getItemQuantity = (productId: string): number => {
    if (!cart) return 0;
    const item = cart.items.find(item => item.product._id === productId);
    return item ? item.quantity : 0;
  };

  const isInCart = (productId: string): boolean => {
    if (!cart) return false;
    return cart.items.some(item => item.product._id === productId);
  };

  const value: CartContextType = {
    cart,
    isLoading,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    refreshCart,
    getItemQuantity,
    isInCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};