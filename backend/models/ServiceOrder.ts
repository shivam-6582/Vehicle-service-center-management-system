import mongoose, { Schema, Document } from 'mongoose';

export interface IServiceOrder {
  orderNumber: string;
  vehicleId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  assignedMechanicId?: mongoose.Types.ObjectId;
  serviceType: string;
  description: string;
  status: 'Pending' | 'In Progress' | 'Inspection' | 'Completed' | 'Delivered';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  estimatedCost: number;
  finalCost?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export type IServiceOrderDocument = IServiceOrder & Document;

const ServiceOrderSchema = new Schema<IServiceOrderDocument>(
  {
    orderNumber: { type: String, required: true, unique: true },
    vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    assignedMechanicId: { type: Schema.Types.ObjectId, ref: 'User' },
    serviceType: { type: String, required: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Inspection', 'Completed', 'Delivered'],
      default: 'Pending',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    estimatedCost: { type: Number, required: true, default: 0 },
    finalCost: { type: Number },
  },
  { timestamps: true }
);

export const ServiceOrderModel =
  mongoose.models.ServiceOrder || mongoose.model<IServiceOrderDocument>('ServiceOrder', ServiceOrderSchema);
