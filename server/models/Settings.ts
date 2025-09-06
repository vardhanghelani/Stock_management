import mongoose, { Document, Schema } from 'mongoose';

export interface ISettings extends Document {
  _id: string;
  currency: string;
  defaultTaxRate: number;
  companyName: string;
  companyAddress?: string;
  companyPhone?: string;
  companyEmail?: string;
  lowStockThreshold: number;
  autoGenerateBarcode: boolean;
  barcodePrefix: string;
  invoicePrefix: string;
  purchasePrefix: string;
  createdAt: Date;
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettings>({
  currency: {
    type: String,
    default: '$',
    maxlength: 10
  },
  defaultTaxRate: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  companyName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  companyAddress: {
    type: String,
    trim: true,
    maxlength: 500
  },
  companyPhone: {
    type: String,
    trim: true,
    maxlength: 20
  },
  companyEmail: {
    type: String,
    trim: true,
    lowercase: true,
    maxlength: 100
  },
  lowStockThreshold: {
    type: Number,
    default: 10,
    min: 0
  },
  autoGenerateBarcode: {
    type: Boolean,
    default: false
  },
  barcodePrefix: {
    type: String,
    default: 'SKU',
    trim: true,
    uppercase: true,
    maxlength: 10
  },
  invoicePrefix: {
    type: String,
    default: 'INV',
    trim: true,
    uppercase: true,
    maxlength: 10
  },
  purchasePrefix: {
    type: String,
    default: 'PO',
    trim: true,
    uppercase: true,
    maxlength: 10
  }
}, {
  timestamps: true
});

// Ensure only one settings document exists
SettingsSchema.index({}, { unique: true });

export const Settings = mongoose.model<ISettings>('Settings', SettingsSchema);
