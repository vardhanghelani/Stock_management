import mongoose, { Document, Schema } from 'mongoose';

export interface ISupplier extends Document {
  _id: string;
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  paymentTerms?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SupplierSchema = new Schema<ISupplier>({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  contactPerson: {
    type: String,
    trim: true,
    maxlength: 100
  },
  phone: {
    type: String,
    trim: true,
    maxlength: 20
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    maxlength: 100
  },
  address: {
    type: String,
    trim: true,
    maxlength: 200
  },
  city: {
    type: String,
    trim: true,
    maxlength: 50
  },
  state: {
    type: String,
    trim: true,
    maxlength: 50
  },
  zipCode: {
    type: String,
    trim: true,
    maxlength: 20
  },
  country: {
    type: String,
    trim: true,
    maxlength: 50
  },
  paymentTerms: {
    type: String,
    trim: true,
    maxlength: 100
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for better performance
SupplierSchema.index({ name: 1 });
SupplierSchema.index({ email: 1 });

export const Supplier = mongoose.model<ISupplier>('Supplier', SupplierSchema);
