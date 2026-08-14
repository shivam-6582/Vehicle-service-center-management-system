import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomer {
  customerId: string;
  userId?: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone: string;
  gender?: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  dob?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  avatar?: string;
  status: 'Active VIP' | 'Regular Customer' | 'Pending' | 'Inactive';
  joinedDate: string;
  totalVehicles: number;
  totalSpent: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export type ICustomerDocument = ICustomer & Document;

const CustomerSchema = new Schema<ICustomerDocument>(
  {
    customerId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    gender: { type: String, enum: ['Male', 'Female', 'Other', 'Prefer not to say'], default: 'Prefer not to say' },
    dob: { type: String },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, default: 'United States' },
    postalCode: { type: String, required: true },
    avatar: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Active VIP', 'Regular Customer', 'Pending', 'Inactive'],
      default: 'Regular Customer',
    },
    joinedDate: { type: String, default: () => new Date().toISOString().split('T')[0] },
    totalVehicles: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const CustomerModel =
  mongoose.models.Customer || mongoose.model<ICustomerDocument>('Customer', CustomerSchema);
export const Customer = CustomerModel;
