import mongoose, { Document, Schema } from 'mongoose';

export interface ISaleItem {
  productId: string;
  qty: number;
  price: number;
  discount?: number;
  total: number;
}

export interface ISale extends Document {
  _id: string;
  saleNumber: string;
  date: Date;
  items: ISaleItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discount: number;
  total: number;
  customer?: string;
  customerPhone?: string;
  customerEmail?: string;
  paymentMethod: 'cash' | 'card' | 'upi' | 'credit';
  status: 'completed' | 'refunded' | 'cancelled';
  notes?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const SaleItemSchema = new Schema<ISaleItem>({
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
  price: {
    type: Number,
    required: true,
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
  }
}, { _id: false });

const SaleSchema = new Schema<ISale>({
  saleNumber: {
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
  items: [SaleItemSchema],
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
  customer: {
    type: String,
    trim: true,
    maxlength: 100
  },
  customerPhone: {
    type: String,
    trim: true,
    maxlength: 20
  },
  customerEmail: {
    type: String,
    trim: true,
    lowercase: true,
    maxlength: 100
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'upi', 'credit'],
    default: 'cash'
  },
  status: {
    type: String,
    enum: ['completed', 'refunded', 'cancelled'],
    default: 'completed'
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

// Indexes for better performance (saleNumber already has unique index from schema)
SaleSchema.index({ date: -1 });
SaleSchema.index({ customer: 1 });
SaleSchema.index({ status: 1 });

export const Sale = mongoose.model<ISale>('Sale', SaleSchema);
