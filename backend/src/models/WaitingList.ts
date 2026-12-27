import mongoose, { Document, Schema } from 'mongoose';

export interface IWaitingList extends Document {
  product: mongoose.Types.ObjectId;
  customer: mongoose.Types.ObjectId;
  email: string;
  priority: number;
  status: 'active' | 'notified' | 'purchased' | 'cancelled';
  notificationsSent: {
    type: 'availability' | 'reminder';
    sentAt: Date;
    method: 'email' | 'sms';
  }[];
  preferences: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    maxPrice?: number;
  };
  joinedAt: Date;
  notifiedAt?: Date;
  purchasedAt?: Date;
  cancelledAt?: Date;
  source: 'website' | 'admin' | 'api';
  createdAt: Date;
  updatedAt: Date;
}

const waitingListSchema: Schema<IWaitingList> = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please enter a valid email',
      ],
    },
    priority: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      required: true,
      enum: ['active', 'notified', 'purchased', 'cancelled'],
      default: 'active',
    },
    notificationsSent: [
      {
        type: {
          type: String,
          required: true,
          enum: ['availability', 'reminder'],
        },
        sentAt: {
          type: Date,
          required: true,
        },
        method: {
          type: String,
          required: true,
          enum: ['email', 'sms'],
        },
      },
    ],
    preferences: {
      emailNotifications: {
        type: Boolean,
        default: true,
      },
      smsNotifications: {
        type: Boolean,
        default: false,
      },
      maxPrice: {
        type: Number,
        min: 0,
      },
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    notifiedAt: Date,
    purchasedAt: Date,
    cancelledAt: Date,
    source: {
      type: String,
      required: true,
      enum: ['website', 'admin', 'api'],
      default: 'website',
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

waitingListSchema.index({ product: 1, email: 1 }, { unique: true });
waitingListSchema.index({ product: 1, priority: 1, joinedAt: 1 });
waitingListSchema.index({ status: 1 });
waitingListSchema.index({ email: 1 });
waitingListSchema.index({ joinedAt: -1 });

export const WaitingList = mongoose.model<IWaitingList>('WaitingList', waitingListSchema);