import mongoose, { Schema, Document } from 'mongoose';

export interface IInventory extends Document {
  partName: string;
  partNumber: string;
  category: string;
  brand: string;
  vendor: string;
  purchasePrice: number;
  sellingPrice: number;
  availableQuantity: number;
  minimumQuantity: number;
  location: string;
  warranty: string;
  description?: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

const InventorySchema: Schema = new Schema(
  {
    partName: { type: String, required: true, trim: true },
    partNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    category: { type: String, required: true },
    brand: { type: String, required: true },
    vendor: { type: String, required: true },
    purchasePrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    availableQuantity: { type: Number, required: true, default: 0, min: 0 },
    minimumQuantity: { type: Number, required: true, default: 5, min: 0 },
    location: { type: String, default: 'Warehouse Main Shelf' },
    warranty: { type: String, default: '12 Months Warranty' },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Inventory = mongoose.model<IInventory>('Inventory', InventorySchema);
export const InventoryModel = Inventory;
