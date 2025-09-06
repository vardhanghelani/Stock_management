import mongoose, { Document, Schema } from 'mongoose';

export interface IStockAdjustment extends Document {
  _id: string;
  date: Date;
  productId: string;
  qtyChange: number;
  reason: string;
  reference?: string;
  notes?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const StockAdjustmentSchema = new Schema<IStockAdjustment>({
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  qtyChange: {
    type: Number,
    required: true
  },
  reason: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  reference: {
    type: String,
    trim: true,
    maxlength: 100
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

// Indexes for better performance
StockAdjustmentSchema.index({ date: -1 });
StockAdjustmentSchema.index({ productId: 1 });
StockAdjustmentSchema.index({ reason: 1 });

export const StockAdjustment = mongoose.model<IStockAdjustment>('StockAdjustment', StockAdjustmentSchema);
