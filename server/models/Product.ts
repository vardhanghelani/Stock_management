import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
  _id: string;
  name: string;
  sku: string;
  barcode?: string;
  description?: string;
  categoryId?: string;
  supplierId?: string;
  unit: 'pcs' | 'kg' | 'ltr' | 'box' | 'g' | 'ml' | 'm' | 'cm';
  costPrice: number;
  sellPrice: number;
  stock: number;
  minStock?: number;
  maxStock?: number;
  reorderLevel?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  sku: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true,
    maxlength: 50
  },
  barcode: {
    type: String,
    trim: true,
    maxlength: 50
  },
  description: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  categoryId: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  supplierId: {
    type: Schema.Types.ObjectId,
    ref: 'Supplier',
    default: null
  },
  unit: {
    type: String,
    enum: ['pcs', 'kg', 'ltr', 'box', 'g', 'ml', 'm', 'cm'],
    default: 'pcs'
  },
  costPrice: {
    type: Number,
    required: true,
    min: 0
  },
  sellPrice: {
    type: Number,
    required: true,
    min: 0
  },
  stock: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  },
  minStock: {
    type: Number,
    default: 0,
    min: 0
  },
  maxStock: {
    type: Number,
    min: 0
  },
  reorderLevel: {
    type: Number,
    min: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better performance (sku already has unique index from schema)
ProductSchema.index({ name: 1 });
ProductSchema.index({ categoryId: 1 });
ProductSchema.index({ supplierId: 1 });
ProductSchema.index({ stock: 1 });

export const Product = mongoose.model<IProduct>('Product', ProductSchema);
