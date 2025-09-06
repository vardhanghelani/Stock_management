import mongoose, { Document, Schema } from 'mongoose';

export interface IPurchaseItem {
  productId: string;
  qty: number;
  cost: number;
  batch?: string;
  expiry?: Date;
  total: number;
}

export interface IPurchase extends Document {
  _id: string;
  purchaseNumber: string;
  date: Date;
  supplierId?: string;
  items: IPurchaseItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discount: number;
  total: number;
  status: 'pending' | 'completed' | 'cancelled';
  notes?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const PurchaseItemSchema = new Schema<IPurchaseItem>({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  qty: {
    type: Number,
    required: true,
    min: 1
  },
  cost: {
    type: Number,
    required: true,
    min: 0
  },
  batch: {
    type: String,
    trim: true,
    maxlength: 50
  },
  expiry: {
    type: Date
  },
  total: {
    type: Number,
    required: true,
    min: 0
  }
}, { _id: false });

const PurchaseSchema = new Schema<IPurchase>({
  purchaseNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  supplierId: {
    type: Schema.Types.ObjectId,
    ref: 'Supplier',
    default: null
  },
  items: [PurchaseItemSchema],
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  taxRate: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  taxAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  discount: {
    type: Number,
    default: 0,
    min: 0
  },
  total: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'cancelled'],
    default: 'pending'
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 500
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Indexes for better performance (purchaseNumber already has unique index from schema)
PurchaseSchema.index({ date: -1 });
PurchaseSchema.index({ supplierId: 1 });
PurchaseSchema.index({ status: 1 });

export const Purchase = mongoose.model<IPurchase>('Purchase', PurchaseSchema);
