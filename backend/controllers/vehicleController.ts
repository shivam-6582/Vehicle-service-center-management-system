import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { VehicleModel, IVehicle } from '../models/Vehicle.js';

let INITIAL_VEHICLES: IVehicle[] = [
  {
    ownerId: 'c1',
    ownerName: 'David Miller',
    licensePlate: '7XYZ89',
    vehicleType: 'EV',
    make: 'Tesla',
    model: 'Model 3 Performance',
    variant: 'Dual Motor Performance',
    fuelType: 'Electric',
    transmission: 'Automatic',
    year: 2023,
    color: 'Midnight Silver Metallic',
    engineNumber: 'ENG-TSLA-9081',
    vin: '5YJ3E1EA8NF892100',
    insuranceProvider: 'Geico Fleet Insurance',
    insuranceExpiry: '2027-08-15',
    mileage: 24500,
    status: 'In Workshop',
    vehicleImage: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&q=80&w=600',
    lastServiceDate: '2026-07-25',
    nextServiceDue: '2027-01-25',
  },
  {
    ownerId: 'c2',
    ownerName: 'Sarah Jenkins',
    licensePlate: 'M3-FAST',
    vehicleType: 'Coupe',
    make: 'BMW',
    model: 'M3 Competition',
    variant: 'xDrive Competition',
    fuelType: 'Petrol',
    transmission: 'Dual-Clutch',
    year: 2021,
    color: 'Isle of Man Green',
    engineNumber: 'S58B30T0-998',
    vin: 'WBS83AY03M9B31020',
    insuranceProvider: 'State Farm Mutual',
    insuranceExpiry: '2026-11-20',
    mileage: 38200,
    status: 'In Workshop',
    vehicleImage: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=600',
    lastServiceDate: '2026-06-12',
    nextServiceDue: '2026-12-12',
  },
  {
    ownerId: 'c3',
    ownerName: 'Robert Chen',
    licensePlate: 'TRACK911',
    vehicleType: 'Coupe',
    make: 'Porsche',
    model: '911 GT3',
    variant: 'GT3 Touring',
    fuelType: 'Petrol',
    transmission: 'Manual',
    year: 2022,
    color: 'Shark Blue',
    engineNumber: 'MA275-10293',
    vin: 'WP0AC2A94NS293010',
    insuranceProvider: 'Chubb Luxury Auto',
    insuranceExpiry: '2027-03-10',
    mileage: 14800,
    status: 'Active Fleet',
    vehicleImage: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=600',
    lastServiceDate: '2026-07-24',
    nextServiceDue: '2027-01-24',
  },
  {
    ownerId: 'c4',
    ownerName: 'Emily Watson',
    licensePlate: 'AVANT6',
    vehicleType: 'Sedan',
    make: 'Audi',
    model: 'RS6 Avant',
    variant: 'V8 Twin Turbo',
    fuelType: 'Petrol',
    transmission: 'Automatic',
    year: 2020,
    color: 'Nardo Gray',
    engineNumber: 'AUDI-V8TT-88',
    vin: 'WAUZZZF28LN082190',
    insuranceProvider: 'Progressive Auto',
    insuranceExpiry: '2026-12-01',
    mileage: 52100,
    status: 'Active Fleet',
    vehicleImage: 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&q=80&w=600',
    lastServiceDate: '2026-05-18',
    nextServiceDue: '2026-11-18',
  },
];

export const getVehicles = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userRole = req.user?.role;
    const userName = req.user?.name;
    const userId = req.user?.id;

    let vehicles: any[] = [];
    let dbQueried = false;

    try {
      if (userRole === 'Customer') {
        vehicles = await (VehicleModel as any).find({
          $or: [
            { ownerId: userId },
            { ownerName: { $regex: new RegExp(`^${userName || ''}$`, 'i') } },
          ],
        }).sort({ createdAt: -1 });
      } else {
        vehicles = await (VehicleModel as any).find().sort({ createdAt: -1 });
      }
      dbQueried = true;
    } catch {
      dbQueried = false;
    }

    if (!dbQueried) {
      if (userRole === 'Customer') {
        vehicles = INITIAL_VEHICLES.filter(
          (v) => v.ownerName.toLowerCase() === (userName || '').toLowerCase()
        );
      } else {
        vehicles = INITIAL_VEHICLES;
      }
    }

    return res.status(200).json({
      success: true,
      count: vehicles.length,
      vehicles,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch vehicles.' });
  }
};

export const getVehicleById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userRole = req.user?.role;
    const userName = req.user?.name;

    let vehicle: any = null;
    try {
      vehicle = await (VehicleModel as any).findById(id);
    } catch {
      // Fallback
    }

    if (!vehicle) {
      vehicle = INITIAL_VEHICLES.find(
        (v) => v.vin === id || v.licensePlate === id || v.ownerName === id
      );
    }

    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle record not found.' });
    }

    if (userRole === 'Customer' && vehicle.ownerName.toLowerCase() !== (userName || '').toLowerCase()) {
      return res.status(403).json({ success: false, message: 'Access denied to vehicle data.' });
    }

    return res.status(200).json({ success: true, vehicle });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createVehicle = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      ownerName,
      licensePlate,
      vehicleType,
      make,
      model,
      variant,
      fuelType,
      transmission,
      year,
      color,
      engineNumber,
      vin,
      insuranceProvider,
      insuranceExpiry,
      mileage,
      vehicleImage,
      status,
    } = req.body;

    if (!licensePlate || !licensePlate.trim()) {
      return res.status(400).json({ success: false, message: 'Vehicle Number / License Plate is required.' });
    }

    if (!make || !make.trim()) {
      return res.status(400).json({ success: false, message: 'Vehicle Brand / Make is required.' });
    }

    if (!model || !model.trim()) {
      return res.status(400).json({ success: false, message: 'Vehicle Model is required.' });
    }

    const currentYear = new Date().getFullYear();
    const parsedYear = Number(year);
    if (!parsedYear || parsedYear > currentYear) {
      return res.status(400).json({
        success: false,
        message: `Manufacturing Year cannot be in the future (max ${currentYear}).`,
      });
    }

    const formattedPlate = licensePlate.trim().toUpperCase();
    const formattedVin = vin ? vin.trim().toUpperCase() : `VIN-${Date.now()}`;

    const newVehicle: IVehicle = {
      ownerName: ownerName || req.user?.name || 'Customer Owner',
      licensePlate: formattedPlate,
      vehicleType: vehicleType || 'Sedan',
      make: make.trim(),
      model: model.trim(),
      variant: variant || '',
      fuelType: fuelType || 'Petrol',
      transmission: transmission || 'Automatic',
      year: parsedYear,
      color: color || '',
      engineNumber: engineNumber || '',
      vin: formattedVin,
      insuranceProvider: insuranceProvider || 'Standard Coverage',
      insuranceExpiry: insuranceExpiry || '2027-01-01',
      mileage: Number(mileage) || 0,
      status: status || 'Active Fleet',
      vehicleImage: vehicleImage || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=600',
      lastServiceDate: new Date().toISOString().split('T')[0],
      nextServiceDue: '2027-01-25',
    };

    let created;
    try {
      created = await (VehicleModel as any).create(newVehicle);
    } catch {
      INITIAL_VEHICLES.unshift(newVehicle);
      created = newVehicle;
    }

    return res.status(201).json({
      success: true,
      message: 'Vehicle registered successfully.',
      vehicle: created,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to add vehicle.' });
  }
};

export const updateVehicle = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (updates.year) {
      const currentYear = new Date().getFullYear();
      if (Number(updates.year) > currentYear) {
        return res.status(400).json({
          success: false,
          message: `Manufacturing Year cannot be greater than ${currentYear}.`,
        });
      }
    }

    if (updates.licensePlate) {
      updates.licensePlate = updates.licensePlate.trim().toUpperCase();
    }

    let updated: any = null;
    try {
      updated = await (VehicleModel as any).findByIdAndUpdate(id, updates, { new: true });
    } catch {
      // Fallback
    }

    if (!updated) {
      const idx = INITIAL_VEHICLES.findIndex(
        (v) => v.vin === id || v.licensePlate === id || v.ownerName === id
      );
      if (idx !== -1) {
        INITIAL_VEHICLES[idx] = { ...INITIAL_VEHICLES[idx], ...updates };
        updated = INITIAL_VEHICLES[idx];
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Vehicle record updated successfully.',
      vehicle: updated,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteVehicle = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    try {
      await (VehicleModel as any).findByIdAndDelete(id);
    } catch {
      // Fallback
    }

    INITIAL_VEHICLES = INITIAL_VEHICLES.filter(
      (v) => v.vin !== id && v.licensePlate !== id && v.ownerName !== id
    );

    return res.status(200).json({
      success: true,
      message: 'Vehicle deleted successfully.',
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
