import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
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
  images: {
    url: string;
    alt: string;
    isPrimary: boolean;
  }[];
  specifications: {
    key: string;
    value: string;
    category?: string;
  }[];
  inventory: {
    quantity: number;
    lowStockThreshold: number;
    trackInventory: boolean;
  };
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
    weight?: number;
    unit: string;
  };
  isActive: boolean;
  isLimitedEdition: boolean;
  limitedEditionDetails?: {
    totalPieces: number;
    remainingPieces: number;
    serialNumberRange?: string;
  };
  tags: string[];
  seoMetadata?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
  craftingStory?: string;
  heritage?: string;
  materials: string[];
  care?: string[];
  warranty?: {
    duration: number;
    unit: 'months' | 'years';
    details: string;
  };
  ratings?: {
    averageRating: number;
    totalReviews: number;
  };
  createdAt: Date;
  updatedAt: Date;
  createdBy: mongoose.Types.ObjectId;
  updatedBy: mongoose.Types.ObjectId;
}

const productSchema: Schema<IProduct> = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [200, 'Product name cannot exceed 200 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: [500, 'Short description cannot exceed 500 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['watch', 'perfume'],
    },
    subcategory: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be positive'],
    },
    originalPrice: {
      type: Number,
      min: [0, 'Original price must be positive'],
    },
    currency: {
      type: String,
      required: true,
      default: 'USD',
      uppercase: true,
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    images: [
      {
        url: {
          type: String,
          required: true,
        },
        alt: {
          type: String,
          required: true,
        },
        isPrimary: {
          type: Boolean,
          default: false,
        },
      },
    ],
    specifications: [
      {
        key: {
          type: String,
          required: true,
        },
        value: {
          type: String,
          required: true,
        },
        category: String,
      },
    ],
    inventory: {
      quantity: {
        type: Number,
        required: true,
        min: [0, 'Quantity cannot be negative'],
      },
      lowStockThreshold: {
        type: Number,
        default: 5,
        min: [0, 'Low stock threshold cannot be negative'],
      },
      trackInventory: {
        type: Boolean,
        default: true,
      },
    },
    dimensions: {
      length: Number,
      width: Number,
      height: Number,
      weight: Number,
      unit: {
        type: String,
        enum: ['mm', 'cm', 'inches', 'g', 'oz'],
        default: 'mm',
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isLimitedEdition: {
      type: Boolean,
      default: false,
    },
    limitedEditionDetails: {
      totalPieces: Number,
      remainingPieces: Number,
      serialNumberRange: String,
    },
    tags: [
      {
        type: String,
        lowercase: true,
        trim: true,
      },
    ],
    seoMetadata: {
      title: String,
      description: String,
      keywords: [String],
    },
    craftingStory: {
      type: String,
      maxlength: [1000, 'Crafting story cannot exceed 1000 characters'],
    },
    heritage: {
      type: String,
      maxlength: [1000, 'Heritage cannot exceed 1000 characters'],
    },
    materials: [String],
    care: [String],
    warranty: {
      duration: Number,
      unit: {
        type: String,
        enum: ['months', 'years'],
      },
      details: String,
    },
    ratings: {
      averageRating: {
        type: Number,
        min: 0,
        max: 5,
        default: 0,
      },
      totalReviews: {
        type: Number,
        default: 0,
      },
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete (ret as any).__v;
        return ret;
      },
    },
  }
);

productSchema.pre('save', function (next) {
  if (this.isModified('name') || !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  next();
});

productSchema.index({ category: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ isLimitedEdition: 1 });
productSchema.index({ 'inventory.quantity': 1 });
productSchema.index({ price: 1 });
productSchema.index({ tags: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ 'ratings.averageRating': -1 });

export const Product = mongoose.model<IProduct>('Product', productSchema);