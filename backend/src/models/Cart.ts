import mongoose, { Document, Schema } from 'mongoose';

export interface ICart extends Document {
  customer?: mongoose.Types.ObjectId;
  sessionId?: string;
  items: {
    product: mongoose.Types.ObjectId;
    quantity: number;
    addedAt: Date;
  }[];
  totalItems: number;
  subtotal: number;
  estimatedTax?: number;
  estimatedShipping?: number;
  estimatedTotal?: number;
  currency: string;
  lastUpdated: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const cartSchema: Schema<ICart> = new Schema(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    sessionId: {
      type: String,
      index: true,
    },
    items: [
      {
        product: {
          type: Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: [1, 'Quantity must be at least 1'],
          max: [10, 'Cannot add more than 10 items of the same product'],
        },
        addedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    totalItems: {
      type: Number,
      default: 0,
    },
    subtotal: {
      type: Number,
      default: 0,
    },
    estimatedTax: {
      type: Number,
      default: 0,
    },
    estimatedShipping: {
      type: Number,
      default: 0,
    },
    estimatedTotal: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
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

cartSchema.pre('save', function (next) {
  this.totalItems = this.items.reduce((total, item) => total + item.quantity, 0);
  this.lastUpdated = new Date();
  next();
});

cartSchema.index({ customer: 1 });
cartSchema.index({ lastUpdated: -1 });
cartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Cart = mongoose.model<ICart>('Cart', cartSchema);