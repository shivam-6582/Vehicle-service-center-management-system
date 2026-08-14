import bcrypt from 'bcryptjs';
import { UserModel } from '../models/User.js';
import { CustomerModel } from '../models/Customer.js';
import { VehicleModel } from '../models/Vehicle.js';
import { BookingModel } from '../models/Booking.js';

export async function seedInitialDatabase() {
  try {
    const userCount = await (UserModel as any).countDocuments();
    if (userCount === 0) {
      console.log('[Seed] Seeding initial users...');
      const adminPassHash = await bcrypt.hash('Admin@1234', 10);
      const customerPassHash = await bcrypt.hash('Customer@1234', 10);

      await (UserModel as any).create({
        name: 'Alex Turner',
        email: 'admin@autocare.com',
        passwordHash: adminPassHash,
        role: 'Admin',
        phone: '+1 (555) 019-2834',
        department: 'Enterprise Management',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      });

      await (UserModel as any).create({
        name: 'David Miller',
        email: 'customer@autocare.com',
        passwordHash: customerPassHash,
        role: 'Customer',
        phone: '+1 (555) 015-7788',
        department: 'Registered Vehicle Owner',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      });

      console.log('[Seed] Default admin and customer accounts seeded successfully.');
    }

    const customerCount = await (CustomerModel as any).countDocuments();
    if (customerCount === 0) {
      console.log('[Seed] Seeding initial customer profiles...');
      await (CustomerModel as any).insertMany([
        {
          customerId: 'CUST-1001',
          name: 'David Miller',
          email: 'customer@autocare.com',
          phone: '+1 (555) 015-7788',
          gender: 'Male',
          dob: '1988-05-14',
          address: '742 Evergreen Terrace',
          city: 'Springfield',
          state: 'IL',
          country: 'United States',
          postalCode: '62704',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
          status: 'Active VIP',
          joinedDate: '2025-02-10',
          totalVehicles: 2,
          totalSpent: 1480,
        },
        {
          customerId: 'CUST-1002',
          name: 'Sarah Jenkins',
          email: 'sarah.j@bmwclub.org',
          phone: '+1 (555) 012-4910',
          gender: 'Female',
          dob: '1992-09-22',
          address: '100 Wilshire Blvd, Suite 400',
          city: 'Los Angeles',
          state: 'CA',
          country: 'United States',
          postalCode: '90017',
          avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=300',
          status: 'Active VIP',
          joinedDate: '2025-05-18',
          totalVehicles: 1,
          totalSpent: 2890,
        },
        {
          customerId: 'CUST-1003',
          name: 'Robert Chen',
          email: 'robert.chen@porscheracing.com',
          phone: '+1 (555) 018-3829',
          gender: 'Male',
          dob: '1985-11-03',
          address: '450 Mission Street',
          city: 'San Francisco',
          state: 'CA',
          country: 'United States',
          postalCode: '94105',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
          status: 'Active VIP',
          joinedDate: '2024-11-04',
          totalVehicles: 3,
          totalSpent: 8420,
        },
        {
          customerId: 'CUST-1004',
          name: 'Emily Watson',
          email: 'emily.w@audiperformance.net',
          phone: '+1 (555) 019-9921',
          gender: 'Female',
          dob: '1995-01-30',
          address: '88 Tech Way',
          city: 'Seattle',
          state: 'WA',
          country: 'United States',
          postalCode: '98101',
          avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300',
          status: 'Regular Customer',
          joinedDate: '2026-01-15',
          totalVehicles: 1,
          totalSpent: 920,
        },
      ]);
    }

    const vehicleCount = await (VehicleModel as any).countDocuments();
    if (vehicleCount === 0) {
      console.log('[Seed] Seeding initial vehicles...');
      await (VehicleModel as any).insertMany([
        {
          ownerId: 'CUST-1001',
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
          ownerId: 'CUST-1002',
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
          ownerId: 'CUST-1003',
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
          ownerId: 'CUST-1004',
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
      ]);
    }

    const bookingCount = await (BookingModel as any).countDocuments();
    if (bookingCount === 0) {
      console.log('[Seed] Seeding initial bookings...');
      await (BookingModel as any).insertMany([
        {
          bookingId: 'BK-9011',
          customerId: 'CUST-1001',
          customerName: 'David Miller',
          customerEmail: 'customer@autocare.com',
          customerPhone: '5550157788',
          vehicleId: 'v1',
          vehicleDetails: {
            licensePlate: '7XYZ89',
            make: 'Tesla',
            model: 'Model 3 Performance',
            year: 2023,
            vehicleType: 'EV',
          },
          serviceType: 'Brake Service',
          preferredDate: '2026-07-26',
          timeSlot: '09:00 AM - 10:30 AM',
          complaint: 'Squeaking noises coming from the front dual-piston brake calipers during high speed deceleration.',
          images: ['https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&q=80&w=600'],
          status: 'Ready For Billing',
          priority: 'High',
          estimatedCost: 320,
          estimatedCompletion: '2026-07-26 03:00 PM',
          assignedAdmin: 'Senior Tech Alex Rivera',
          timeline: [
            {
              status: 'Pending',
              description: 'Service appointment requested online by customer.',
              updatedBy: 'David Miller',
              timestamp: '2026-07-24 10:15 AM',
            },
            {
              status: 'Approved',
              description: 'Booking slot confirmed by workshop supervisor.',
              updatedBy: 'Admin Alex Rivera',
              timestamp: '2026-07-24 11:00 AM',
            },
          ],
        },
        {
          bookingId: 'BK-9012',
          customerId: 'CUST-1002',
          customerName: 'Sarah Jenkins',
          customerEmail: 'sarah.j@bmwclub.org',
          customerPhone: '5550124910',
          vehicleId: 'v2',
          vehicleDetails: {
            licensePlate: 'M3-FAST',
            make: 'BMW',
            model: 'M3 Competition',
            year: 2021,
            vehicleType: 'Coupe',
          },
          serviceType: 'Oil Change',
          preferredDate: '2026-07-26',
          timeSlot: '11:00 AM - 12:30 PM',
          complaint: 'Routine annual 10,000 miles synthetic engine oil service with micro-filter replacement.',
          images: [],
          status: 'Inspection Completed',
          priority: 'Medium',
          estimatedCost: 210,
          estimatedCompletion: '2026-07-26 02:00 PM',
          assignedAdmin: 'Service Advisor Marcus',
          timeline: [
            {
              status: 'Pending',
              description: 'Online booking submitted for synthetic oil service.',
              updatedBy: 'Sarah Jenkins',
              timestamp: '2026-07-25 08:30 AM',
            },
          ],
        },
        {
          bookingId: 'BK-9013',
          customerId: 'CUST-1003',
          customerName: 'Robert Chen',
          customerEmail: 'robert.chen@porscheracing.com',
          customerPhone: '5550183829',
          vehicleId: 'v3',
          vehicleDetails: {
            licensePlate: 'TRACK911',
            make: 'Porsche',
            model: '911 GT3',
            year: 2022,
            vehicleType: 'Coupe',
          },
          serviceType: 'Wheel Alignment',
          preferredDate: '2026-07-27',
          timeSlot: '02:00 PM - 03:30 PM',
          complaint: 'Laser 4-wheel alignment calibration needed after track day event at Laguna Seca.',
          images: [],
          status: 'Ready For Pickup',
          priority: 'Emergency',
          estimatedCost: 450,
          estimatedCompletion: '2026-07-27 05:00 PM',
          assignedAdmin: 'Unassigned',
          timeline: [
            {
              status: 'Pending',
              description: 'High-priority booking submitted by VIP member.',
              updatedBy: 'Robert Chen',
              timestamp: '2026-07-25 02:15 PM',
            },
          ],
        },
      ]);
    }
  } catch (err) {
    console.error('[Seed Error]', err);
  }
}
