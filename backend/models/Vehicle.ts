import mongoose, { Schema, Document } from 'mongoose';

export interface IVehicle {
  ownerId?: string;
  ownerName: string;
  licensePlate: string;
  vehicleType: 'Sedan' | 'SUV' | 'Hatchback' | 'Coupe' | 'Truck' | 'Convertible' | 'EV';
  make: string;
  model: string;
  variant?: string;
  fuelType: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid' | 'CNG';
  transmission: 'Automatic' | 'Manual' | 'Dual-Clutch';
  year: number;
  color?: string;
  engineNumber?: string;
  vin: string;
  insuranceProvider?: string;
  insuranceExpiry?: string;
  mileage: number;
  status: 'Active Fleet' | 'In Workshop' | 'Scheduled';
  vehicleImage?: string;
  lastServiceDate?: string;
  nextServiceDue?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type IVehicleDocument = IVehicle & Document;

const VehicleSchema = new Schema<any>(
  {
    ownerId: { type: String },
    ownerName: { type: String, required: true },
    licensePlate: { type: String, required: true, unique: true, uppercase: true, trim: true },
    vehicleType: {
      type: String,
      enum: ['Sedan', 'SUV', 'Hatchback', 'Coupe', 'Truck', 'Convertible', 'EV'],
      default: 'Sedan',
    },
    make: { type: String, required: true },
    model: { type: String, required: true },
    variant: { type: String, default: '' },
    fuelType: {
      type: String,
      enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'],
      default: 'Petrol',
    },
    transmission: {
      type: String,
      enum: ['Automatic', 'Manual', 'Dual-Clutch'],
      default: 'Automatic',
    },
    year: { type: Number, required: true },
    color: { type: String, default: '' },
    engineNumber: { type: String, default: '' },
    vin: { type: String, required: true, unique: true, uppercase: true, trim: true },
    insuranceProvider: { type: String, default: '' },
    insuranceExpiry: { type: String, default: '' },
    mileage: { type: Number, required: true, default: 0 },
    status: {
      type: String,
      enum: ['Active Fleet', 'In Workshop', 'Scheduled'],
      default: 'Active Fleet',
    },
    vehicleImage: { type: String, default: '' },
    lastServiceDate: { type: String, default: () => new Date().toISOString().split('T')[0] },
    nextServiceDue: { type: String, default: '' },
  },
  { timestamps: true }
);

export const VehicleModel =
  mongoose.models.Vehicle || mongoose.model<IVehicleDocument>('Vehicle', VehicleSchema);
