import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Product } from './src/models/Product';
import { User } from './src/models/User';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/valmore-ecommerce';

async function seedDatabase() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Create admin user for createdBy/updatedBy fields
    let adminUser = await User.findOne({ email: 'admin@valmore.com' });
    if (!adminUser) {
      adminUser = await User.create({
        email: 'admin@valmore.com',
        password: 'Admin123!',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin'
      });
      console.log('👤 Created admin user');
    }

    await Product.deleteMany({});
    console.log('🗑️  Cleared existing products');

    const sampleProducts = [
      {
        name: 'Heritage Swiss Chronograph',
        slug: 'heritage-swiss-chronograph',
        description: 'A masterpiece of Swiss horological tradition with hand-wound mechanical movement.',
        shortDescription: 'Elegant Swiss chronograph with 18k rose gold case',
        category: 'watch',
        subcategory: 'chronograph',
        price: 15999,
        originalPrice: 18999,
        currency: 'USD',
        sku: 'VLM-CHR-001',
        images: [
          { url: '/images/watch-editorial.jpg', alt: 'Heritage Swiss Chronograph', isPrimary: true },
          { url: '/images/craft-horology.jpg', alt: 'Heritage timepiece archive detail', isPrimary: false }
        ],
        specifications: [
          { key: 'Movement', value: 'Swiss Manual Wind' },
          { key: 'Case Material', value: '18k Rose Gold' },
          { key: 'Case Diameter', value: '42mm' },
          { key: 'Water Resistance', value: '50m' },
          { key: 'Crystal', value: 'Sapphire' }
        ],
        inventory: { quantity: 5, trackInventory: true, lowStockThreshold: 2 },
        isActive: true,
        isLimitedEdition: true,
        limitedEditionDetails: { totalPieces: 100, remainingPieces: 15 },
        tags: ['luxury', 'swiss', 'chronograph', 'gold'],
        materials: ['18k Rose Gold', 'Sapphire Crystal', 'Italian Leather'],
        createdBy: adminUser._id,
        updatedBy: adminUser._id
      },
      {
        name: 'Classic Dress Watch',
        slug: 'classic-dress-watch',
        description: 'Timeless elegance meets modern precision in this exquisite dress watch.',
        shortDescription: 'Ultra-thin dress watch with minimalist design',
        category: 'watch',
        subcategory: 'dress',
        price: 8999,
        currency: 'USD',
        sku: 'VLM-DRS-002',
        images: [
          { url: '/images/craft-horology.jpg', alt: 'Classic Dress Watch', isPrimary: true },
          { url: '/images/watch-editorial.jpg', alt: 'Classic Dress Watch on travertine', isPrimary: false }
        ],
        specifications: [
          { key: 'Movement', value: 'Swiss Quartz' },
          { key: 'Case Material', value: 'Stainless Steel' },
          { key: 'Case Diameter', value: '38mm' },
          { key: 'Water Resistance', value: '30m' }
        ],
        inventory: { quantity: 12, trackInventory: true, lowStockThreshold: 3 },
        isActive: true,
        isLimitedEdition: false,
        tags: ['dress', 'formal', 'steel', 'quartz'],
        materials: ['Stainless Steel', 'Sapphire Crystal', 'Crocodile Leather'],
        createdBy: adminUser._id,
        updatedBy: adminUser._id
      },
      {
        name: 'Midnight Essence',
        slug: 'midnight-essence',
        description: 'A captivating fragrance with rich notes of bergamot, rose, and sandalwood.',
        shortDescription: 'Mysterious fragrance with bergamot, rose, and sandalwood',
        category: 'perfume',
        subcategory: 'eau-de-parfum',
        price: 299,
        currency: 'USD',
        sku: 'VLM-PRF-001',
        images: [
          { url: '/images/craft-perfumery.jpg', alt: 'Midnight Essence', isPrimary: true },
          { url: '/images/perfume-editorial.jpg', alt: 'Midnight Essence crystal flacon', isPrimary: false }
        ],
        specifications: [
          { key: 'Concentration', value: 'Eau de Parfum' },
          { key: 'Volume', value: '100ml' },
          { key: 'Top Notes', value: 'Bergamot, Lemon, Pink Pepper' },
          { key: 'Heart Notes', value: 'Rose, Jasmine, Lily' },
          { key: 'Base Notes', value: 'Sandalwood, Vanilla, Musk' }
        ],
        inventory: { quantity: 25, trackInventory: true, lowStockThreshold: 5 },
        isActive: true,
        isLimitedEdition: false,
        tags: ['floral', 'woody', 'evening', 'luxury'],
        materials: ['Natural Essences', 'Alcohol', 'Premium Glass'],
        createdBy: adminUser._id,
        updatedBy: adminUser._id
      },
      {
        name: 'Royal Oud Collection',
        slug: 'royal-oud-collection',
        description: 'An opulent fragrance featuring the finest aged oud from the Middle East.',
        shortDescription: 'Luxurious oud fragrance with traditional craftsmanship',
        category: 'perfume',
        subcategory: 'oud',
        price: 899,
        originalPrice: 1199,
        currency: 'USD',
        sku: 'VLM-OUD-001',
        images: [
          { url: '/images/perfume-editorial.jpg', alt: 'Royal Oud Collection', isPrimary: true },
          { url: '/images/craft-perfumery.jpg', alt: 'Royal Oud apothecary vessel', isPrimary: false }
        ],
        specifications: [
          { key: 'Concentration', value: 'Parfum' },
          { key: 'Volume', value: '50ml' },
          { key: 'Top Notes', value: 'Rose, Saffron' },
          { key: 'Heart Notes', value: 'Aged Oud, Amber' },
          { key: 'Base Notes', value: 'Musk, Sandalwood' }
        ],
        inventory: { quantity: 8, trackInventory: true, lowStockThreshold: 2 },
        isActive: true,
        isLimitedEdition: true,
        limitedEditionDetails: { totalPieces: 50, remainingPieces: 8 },
        tags: ['oud', 'luxury', 'premium', 'oriental'],
        materials: ['Aged Oud', 'Rose Oil', 'Saffron', 'Crystal Bottle'],
        createdBy: adminUser._id,
        updatedBy: adminUser._id
      }
    ];

    await Product.insertMany(sampleProducts);
    console.log(`✅ Successfully seeded ${sampleProducts.length} products!`);
    console.log('👤 Admin user created: admin@valmore.com / Admin123!');
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seedDatabase();