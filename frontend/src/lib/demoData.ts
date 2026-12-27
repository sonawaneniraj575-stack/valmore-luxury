import { Product } from '@/types/product';

export const DEMO_PRODUCTS: Product[] = [
  {
    _id: 'demo-watch-001',
    name: 'Heritage Swiss Chronograph',
    slug: 'heritage-swiss-chronograph',
    description:
      'A masterpiece of Swiss horological tradition with hand-wound mechanical movement. Every bridge is chamfered by hand in Geneva before being cased in brushed 18-karat rose gold.',
    shortDescription: 'Swiss manual-wind chronograph in 18k rose gold',
    category: 'watch',
    subcategory: 'chronograph',
    price: 15999,
    originalPrice: 18999,
    currency: 'USD',
    sku: 'VLM-CHR-001',
    images: [
      {
        url: '/images/watch-editorial.jpg',
        alt: 'Heritage Swiss Chronograph on warm travertine stone',
        isPrimary: true,
      },
      {
        url: '/images/craft-horology.jpg',
        alt: 'Heritage timepiece archive detail',
        isPrimary: false,
      },
    ],
    specifications: [
      { key: 'Movement', value: 'Calibre V-1890 Manual Wind' },
      { key: 'Case Material', value: '18k Rose Gold' },
      { key: 'Case Diameter', value: '42mm' },
      { key: 'Water Resistance', value: '50m' },
      { key: 'Crystal', value: 'Domed Sapphire' },
      { key: 'Power Reserve', value: '72 Hours' },
    ],
    inventory: { quantity: 5, trackInventory: true, lowStockThreshold: 2 },
    isActive: true,
    isLimitedEdition: true,
    limitedEditionDetails: { totalPieces: 100, remainingPieces: 15 },
    tags: ['luxury', 'swiss', 'chronograph', 'gold'],
    materials: ['18k Rose Gold', 'Sapphire Crystal', 'Alligator Leather'],
    createdAt: '2025-01-12T00:00:00.000Z',
    updatedAt: '2025-01-12T00:00:00.000Z',
  },
  {
    _id: 'demo-perfume-001',
    name: 'Royal Oud Extrait',
    slug: 'royal-oud-collection',
    description:
      'An opulent Parisian extrait uniting aged oud resin, Damascus rose, and saffron threads. Macerated for 180 days in darkened glass and sealed inside heavy faceted crystal.',
    shortDescription: 'Aged oud, saffron & Damascus rose extrait',
    category: 'perfume',
    subcategory: 'extrait',
    price: 899,
    originalPrice: 1199,
    currency: 'USD',
    sku: 'VLM-OUD-001',
    images: [
      {
        url: '/images/perfume-editorial.jpg',
        alt: 'Royal Oud Extrait crystal flacon with brushed brass cap',
        isPrimary: true,
      },
      {
        url: '/images/craft-perfumery.jpg',
        alt: 'Apothecary maceration vessel in sunlit atelier',
        isPrimary: false,
      },
    ],
    specifications: [
      { key: 'Concentration', value: 'Extrait de Parfum (30%)' },
      { key: 'Volume', value: '50ml' },
      { key: 'Top Notes', value: 'Saffron, Bergamot, Cardamom' },
      { key: 'Heart Notes', value: 'Damascus Rose, Aged Oud, Amber' },
      { key: 'Base Notes', value: 'Sandalwood, White Musk, Benzoin' },
    ],
    inventory: { quantity: 8, trackInventory: true, lowStockThreshold: 2 },
    isActive: true,
    isLimitedEdition: true,
    limitedEditionDetails: { totalPieces: 50, remainingPieces: 8 },
    tags: ['oud', 'luxury', 'extrait', 'limited'],
    materials: ['Aged Oud', 'Rose Oil', 'Saffron', 'Crystal Flacon'],
    createdAt: '2025-02-04T00:00:00.000Z',
    updatedAt: '2025-02-04T00:00:00.000Z',
  },
  {
    _id: 'demo-perfume-002',
    name: 'Atelier Iris No. 04',
    slug: 'midnight-essence',
    description:
      'Composed quietly near Place Vendôme, Atelier Iris No. 04 pairs pale Florentine iris root with Calabrian bergamot and dry cedarwood for an intimate skin-scent aura.',
    shortDescription: 'Florentine iris, bergamot & warm cedarwood',
    category: 'perfume',
    subcategory: 'eau-de-parfum',
    price: 299,
    currency: 'USD',
    sku: 'VLM-PRF-001',
    images: [
      {
        url: '/images/craft-perfumery.jpg',
        alt: 'Atelier Iris amber glass apothecary bottle',
        isPrimary: true,
      },
      {
        url: '/images/perfume-editorial.jpg',
        alt: 'Faceted crystal perfume bottle on dark stone',
        isPrimary: false,
      },
    ],
    specifications: [
      { key: 'Concentration', value: 'Eau de Parfum (22%)' },
      { key: 'Volume', value: '100ml' },
      { key: 'Top Notes', value: 'Calabrian Bergamot, Pink Pepper' },
      { key: 'Heart Notes', value: 'Florentine Iris, Neroli' },
      { key: 'Base Notes', value: 'Sandalwood, Dry Cedar, Musk' },
    ],
    inventory: { quantity: 25, trackInventory: true, lowStockThreshold: 5 },
    isActive: true,
    isLimitedEdition: false,
    tags: ['iris', 'woody', 'parisian', 'minimal'],
    materials: ['Natural Absolutes', 'Botanical Alcohol', 'Amber Glass'],
    createdAt: '2025-02-18T00:00:00.000Z',
    updatedAt: '2025-02-18T00:00:00.000Z',
  },
  {
    _id: 'demo-watch-002',
    name: 'Calibre 1890 Pocket Tribute',
    slug: 'classic-dress-watch',
    description:
      'Inspired by the earliest pocket calibres drafted in our founding Geneva workshop, featuring hand-blued indices, Roman numerals, and an archival enamel dial.',
    shortDescription: 'Enamel-dial heritage dress timepiece',
    category: 'watch',
    subcategory: 'dress',
    price: 8999,
    currency: 'USD',
    sku: 'VLM-DRS-002',
    images: [
      {
        url: '/images/craft-horology.jpg',
        alt: 'Calibre 1890 antique heritage pocket watch',
        isPrimary: true,
      },
      {
        url: '/images/watch-editorial.jpg',
        alt: 'VALMORÉ dress watch on warm travertine',
        isPrimary: false,
      },
    ],
    specifications: [
      { key: 'Movement', value: 'Hand-Wound Swiss Mechanical' },
      { key: 'Case Material', value: 'Brushed Steel & Rose Gold Crown' },
      { key: 'Dial', value: 'Grand Feu Ivory Enamel' },
      { key: 'Water Resistance', value: '30m' },
    ],
    inventory: { quantity: 12, trackInventory: true, lowStockThreshold: 3 },
    isActive: true,
    isLimitedEdition: false,
    tags: ['dress', 'heritage', 'enamel', 'mechanical'],
    materials: ['Brushed Steel', 'Enamel Dial', 'Sapphire Crystal'],
    createdAt: '2025-03-01T00:00:00.000Z',
    updatedAt: '2025-03-01T00:00:00.000Z',
  },
];

const DEMO_CART_KEY = 'valmore_demo_cart';

interface StoredDemoCartItem {
  _id: string;
  product: Product;
  quantity: number;
  addedAt: string;
  totalPrice: number;
}

function computeDemoCart(items: StoredDemoCartItem[]) {
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.totalPrice, 0);
  const estimatedTax = Math.round(subtotal * 0.12);
  const estimatedShipping = subtotal > 500 || subtotal === 0 ? 0 : 45;
  return {
    _id: 'demo-cart',
    items,
    totalItems,
    subtotal,
    estimatedTax,
    estimatedShipping,
    estimatedTotal: subtotal + estimatedTax + estimatedShipping,
    currency: 'USD',
  };
}

export function getDemoCart() {
  try {
    const raw = localStorage.getItem(DEMO_CART_KEY);
    const items: StoredDemoCartItem[] = raw ? JSON.parse(raw) : [];
    return computeDemoCart(items);
  } catch {
    return computeDemoCart([]);
  }
}

function saveDemoCart(items: StoredDemoCartItem[]) {
  try {
    localStorage.setItem(DEMO_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors in demo mode
  }
  return computeDemoCart(items);
}

export function addDemoCartItem(productId: string, quantity: number) {
  const product = DEMO_PRODUCTS.find((p) => p._id === productId);
  if (!product) return getDemoCart();

  const current = getDemoCart().items;
  const existing = current.find((i) => i.product._id === productId);
  if (existing) {
    existing.quantity = Math.min(10, existing.quantity + quantity);
    existing.totalPrice = existing.quantity * product.price;
  } else {
    current.push({
      _id: `demo-item-${productId}`,
      product,
      quantity,
      addedAt: new Date().toISOString(),
      totalPrice: product.price * quantity,
    });
  }
  return saveDemoCart(current);
}

export function updateDemoCartItem(productId: string, quantity: number) {
  let current = getDemoCart().items;
  if (quantity <= 0) {
    current = current.filter((i) => i.product._id !== productId);
  } else {
    current = current.map((i) =>
      i.product._id === productId
        ? { ...i, quantity, totalPrice: i.product.price * quantity }
        : i
    );
  }
  return saveDemoCart(current);
}

export function removeDemoCartItem(productId: string) {
  const current = getDemoCart().items.filter((i) => i.product._id !== productId);
  return saveDemoCart(current);
}

export function clearDemoCart() {
  return saveDemoCart([]);
}
