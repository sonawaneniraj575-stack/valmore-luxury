// Mock API service for development and testing
interface MockProduct {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: 'watch' | 'perfume';
  price: number;
  originalPrice?: number;
  images: Array<{
    url: string;
    alt: string;
    isPrimary: boolean;
  }>;
  specifications: Record<string, string>;
  inventory: {
    quantity: number;
    trackInventory: boolean;
  };
  isActive: boolean;
  isLimitedEdition: boolean;
  limitedEditionDetails?: {
    totalPieces: number;
    remainingPieces: number;
    serialNumberPrefix: string;
  };
  tags: string[];
  rating?: {
    average: number;
    count: number;
  };
}

interface MockCartItem {
  _id: string;
  product: MockProduct;
  quantity: number;
  addedAt: string;
  totalPrice: number;
}

interface MockCart {
  _id: string;
  items: MockCartItem[];
  totalItems: number;
  subtotal: number;
  estimatedTax?: number;
  estimatedShipping?: number;
  estimatedTotal?: number;
  currency: string;
}

class MockApiService {
  private products: MockProduct[] = [
    {
      _id: 'watch001',
      name: 'Heritage Chronograph Elite',
      slug: 'heritage-chronograph-elite',
      description: 'A masterpiece of horological engineering, this chronograph combines Swiss precision with timeless elegance. Crafted with a 42mm rose gold case and genuine leather strap, it represents the pinnacle of luxury watchmaking.',
      category: 'watch',
      price: 125000,
      originalPrice: 150000,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop',
          alt: 'Heritage Chronograph Elite - Front View',
          isPrimary: true
        },
        {
          url: 'https://images.unsplash.com/photo-1594576662093-2a1c19d0d45b?w=800&h=800&fit=crop',
          alt: 'Heritage Chronograph Elite - Side View',
          isPrimary: false
        }
      ],
      specifications: {
        movement: 'Swiss Automatic',
        caseMaterial: 'Rose Gold',
        strapMaterial: 'Genuine Leather',
        waterResistance: '100m',
        diameter: '42mm',
        warranty: '5 Years International'
      },
      inventory: {
        quantity: 15,
        trackInventory: true
      },
      isActive: true,
      isLimitedEdition: true,
      limitedEditionDetails: {
        totalPieces: 50,
        remainingPieces: 15,
        serialNumberPrefix: 'HCE'
      },
      tags: ['luxury', 'chronograph', 'swiss', 'limited'],
      rating: {
        average: 4.8,
        count: 124
      }
    },
    {
      _id: 'perfume001',
      name: 'Midnight Essence Parfum',
      slug: 'midnight-essence-parfum',
      description: 'An intoxicating blend of rare oud, bergamot, and white amber. This sophisticated fragrance captures the mystery of midnight with its deep, complex notes that evolve beautifully throughout the day.',
      category: 'perfume',
      price: 45000,
      originalPrice: 55000,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=800&h=800&fit=crop',
          alt: 'Midnight Essence Parfum - Bottle',
          isPrimary: true
        }
      ],
      specifications: {
        volume: '100ml',
        concentration: 'Parfum (20-30%)',
        topNotes: 'Bergamot, Pink Pepper',
        middleNotes: 'Rose, Jasmine, Oud',
        baseNotes: 'White Amber, Sandalwood, Musk',
        longevity: '8-12 hours'
      },
      inventory: {
        quantity: 25,
        trackInventory: true
      },
      isActive: true,
      isLimitedEdition: false,
      tags: ['luxury', 'oud', 'unisex', 'evening'],
      rating: {
        average: 4.7,
        count: 89
      }
    },
    {
      _id: 'watch002',
      name: 'Royal Collection Timepiece',
      slug: 'royal-collection-timepiece',
      description: 'The epitome of luxury watchmaking. This extraordinary timepiece features a platinum case, diamond-set bezel, and moon phase complication. A true collector\'s piece.',
      category: 'watch',
      price: 850000,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=800&fit=crop',
          alt: 'Royal Collection Timepiece',
          isPrimary: true
        }
      ],
      specifications: {
        movement: 'Swiss Manufacture',
        caseMaterial: 'Platinum',
        bezel: 'Diamond Set',
        complication: 'Moon Phase',
        diameter: '40mm',
        crystals: '120 Diamonds'
      },
      inventory: {
        quantity: 3,
        trackInventory: true
      },
      isActive: true,
      isLimitedEdition: true,
      limitedEditionDetails: {
        totalPieces: 10,
        remainingPieces: 3,
        serialNumberPrefix: 'RCT'
      },
      tags: ['luxury', 'platinum', 'diamonds', 'exclusive'],
      rating: {
        average: 5.0,
        count: 12
      }
    },
    {
      _id: 'perfume002',
      name: 'Velvet Rose Elixir',
      slug: 'velvet-rose-elixir',
      description: 'A romantic composition celebrating the queen of flowers. Bulgarian rose petals dance with precious woods and vanilla, creating an unforgettable feminine fragrance.',
      category: 'perfume',
      price: 38000,
      images: [
        {
          url: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59db9?w=800&h=800&fit=crop',
          alt: 'Velvet Rose Elixir - Bottle',
          isPrimary: true
        }
      ],
      specifications: {
        volume: '75ml',
        concentration: 'Eau de Parfum (15-20%)',
        topNotes: 'Bulgarian Rose, Bergamot',
        middleNotes: 'Peony, Jasmine',
        baseNotes: 'Sandalwood, Vanilla, Musk',
        longevity: '6-8 hours'
      },
      inventory: {
        quantity: 40,
        trackInventory: true
      },
      isActive: true,
      isLimitedEdition: false,
      tags: ['luxury', 'rose', 'feminine', 'romantic'],
      rating: {
        average: 4.6,
        count: 203
      }
    }
  ];

  // Cart state management using localStorage
  private getCart(): MockCart | null {
    const cartData = localStorage.getItem('valmore_mock_cart');
    if (cartData) {
      return JSON.parse(cartData);
    }
    return null;
  }

  private saveCart(cart: MockCart): void {
    localStorage.setItem('valmore_mock_cart', JSON.stringify(cart));
  }

  private createEmptyCart(): MockCart {
    return {
      _id: 'cart_' + Date.now(),
      items: [],
      totalItems: 0,
      subtotal: 0,
      currency: 'INR'
    };
  }

  private calculateCartTotals(cart: MockCart): MockCart {
    cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    cart.subtotal = cart.items.reduce((sum, item) => sum + item.totalPrice, 0);
    
    // Calculate estimated tax (18% GST)
    cart.estimatedTax = Math.round(cart.subtotal * 0.18);
    
    // Calculate estimated shipping (free for orders above ₹50,000)
    cart.estimatedShipping = cart.subtotal >= 50000 ? 0 : 2000;
    
    // Calculate estimated total
    cart.estimatedTotal = cart.subtotal + cart.estimatedTax + cart.estimatedShipping;
    
    return cart;
  }

  // Simulate API delay
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Product endpoints
  async getProducts(params?: {
    category?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<MockProduct[]> {
    await this.delay(300); // Simulate API delay

    let filtered = [...this.products];

    if (params?.category && params.category !== '') {
      filtered = filtered.filter(p => p.category === params.category);
    }

    if (params?.search) {
      const searchLower = params.search.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchLower) ||
        p.description.toLowerCase().includes(searchLower) ||
        p.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }

    return filtered;
  }

  async getProductBySlug(slug: string): Promise<MockProduct | null> {
    await this.delay(200);
    return this.products.find(p => p.slug === slug) || null;
  }

  // Cart endpoints
  async getCartData(): Promise<{ cart: MockCart | null }> {
    await this.delay(200);
    const cart = this.getCart();
    return { cart };
  }

  async addToCart(productId: string, quantity: number): Promise<{ success: boolean; error?: string; message?: string }> {
    await this.delay(300);

    const product = this.products.find(p => p._id === productId);
    if (!product) {
      return { success: false, error: 'Product not found' };
    }

    // Check inventory
    if (product.inventory.trackInventory && quantity > product.inventory.quantity) {
      return { 
        success: false, 
        error: 'Insufficient inventory',
        message: `Only ${product.inventory.quantity} items available`
      };
    }

    let cart = this.getCart() || this.createEmptyCart();

    // Check if item already exists
    const existingItemIndex = cart.items.findIndex(item => item.product._id === productId);

    if (existingItemIndex >= 0) {
      const existingItem = cart.items[existingItemIndex];
      const newQuantity = existingItem.quantity + quantity;

      if (product.inventory.trackInventory && newQuantity > product.inventory.quantity) {
        return { 
          success: false, 
          error: 'Insufficient inventory',
          message: `Only ${product.inventory.quantity} items available, you already have ${existingItem.quantity} in cart`
        };
      }

      existingItem.quantity = newQuantity;
      existingItem.totalPrice = product.price * newQuantity;
    } else {
      const newItem: MockCartItem = {
        _id: 'item_' + Date.now(),
        product,
        quantity,
        addedAt: new Date().toISOString(),
        totalPrice: product.price * quantity
      };
      cart.items.push(newItem);
    }

    cart = this.calculateCartTotals(cart);
    this.saveCart(cart);

    return { success: true, message: 'Item added to cart successfully' };
  }

  async updateCartItem(productId: string, quantity: number): Promise<{ success: boolean; error?: string; message?: string }> {
    await this.delay(250);

    const cart = this.getCart();
    if (!cart) {
      return { success: false, error: 'Cart not found' };
    }

    if (quantity === 0) {
      cart.items = cart.items.filter(item => item.product._id !== productId);
    } else {
      const item = cart.items.find(item => item.product._id === productId);
      if (item) {
        // Check inventory
        if (item.product.inventory.trackInventory && quantity > item.product.inventory.quantity) {
          return { 
            success: false, 
            error: 'Insufficient inventory',
            message: `Only ${item.product.inventory.quantity} items available`
          };
        }

        item.quantity = quantity;
        item.totalPrice = item.product.price * quantity;
      }
    }

    const updatedCart = this.calculateCartTotals(cart);
    this.saveCart(updatedCart);

    return { 
      success: true, 
      message: quantity === 0 ? 'Item removed from cart' : 'Cart updated successfully' 
    };
  }

  async removeFromCart(productId: string): Promise<{ success: boolean; error?: string; message?: string }> {
    await this.delay(200);

    const cart = this.getCart();
    if (!cart) {
      return { success: false, error: 'Cart not found' };
    }

    cart.items = cart.items.filter(item => item.product._id !== productId);
    const updatedCart = this.calculateCartTotals(cart);
    this.saveCart(updatedCart);

    return { success: true, message: 'Item removed from cart' };
  }

  async clearCart(): Promise<{ success: boolean; error?: string; message?: string }> {
    await this.delay(200);
    localStorage.removeItem('valmore_mock_cart');
    return { success: true, message: 'Cart cleared successfully' };
  }
}

export const mockApiService = new MockApiService();