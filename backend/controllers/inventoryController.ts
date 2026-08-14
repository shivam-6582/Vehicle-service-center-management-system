import { Request, Response } from 'express';
import { Inventory } from '../models/Inventory.js';

// Default mock inventory if DB is empty or during seeding
const MOCK_INVENTORY = [
  {
    partName: 'Brembo Ceramic Front Brake Pads (Tesla Model 3)',
    partNumber: 'BRK-TES-301',
    category: 'Braking Systems',
    brand: 'Brembo',
    vendor: 'Brembo North America',
    purchasePrice: 110,
    sellingPrice: 180,
    availableQuantity: 14,
    minimumQuantity: 5,
    location: 'Rack A-04',
    warranty: '12 Months Warranty',
    description: 'High performance ceramic brake pads engineered for EV regenerative braking.',
    image: 'https://images.unsplash.com/photo-1600706432523-9914c4669866?auto=format&fit=crop&q=80&w=400',
  },
  {
    partName: 'Castrol EDGE 5W-30 Full Synthetic Oil (5QT)',
    partNumber: 'OIL-SYN-5W30',
    category: 'Fluids & Lubricants',
    brand: 'Castrol',
    vendor: 'Castrol Direct Logistics',
    purchasePrice: 22,
    sellingPrice: 38,
    availableQuantity: 42,
    minimumQuantity: 10,
    location: 'Fluid Storage 02',
    warranty: 'Manufacturer Standard',
    description: 'Advanced full synthetic motor oil providing extreme thermic stability.',
    image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&q=80&w=400',
  },
  {
    partName: 'NGK Laser Iridium Spark Plugs Set',
    partNumber: 'SPK-NGK-9412',
    category: 'Ignition Systems',
    brand: 'NGK',
    vendor: 'NGK Spark Plugs USA',
    purchasePrice: 12,
    sellingPrice: 22,
    availableQuantity: 3,
    minimumQuantity: 12,
    location: 'Bin B-12',
    warranty: '24 Months Warranty',
    description: 'OEM grade laser iridium spark plugs for precise ignition.',
    image: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&q=80&w=400',
  },
  {
    partName: 'Mann Air & Cabin Filter Combo Set',
    partNumber: 'FLT-AUD-8012',
    category: 'Filters',
    brand: 'Mann-Filter',
    vendor: 'Mann-Filter USA',
    purchasePrice: 24,
    sellingPrice: 45,
    availableQuantity: 28,
    minimumQuantity: 8,
    location: 'Shelf C-01',
    warranty: '6 Months Warranty',
    description: 'Micro-particle HEPA filter set removing 99.9% of allergens.',
    image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&q=80&w=400',
  },
  {
    partName: 'Michelin Pilot Sport 4S (275/35/ZR19)',
    partNumber: 'TYR-MIC-PS4S',
    category: 'Tires & Wheels',
    brand: 'Michelin',
    vendor: 'Tire Rack Wholesale',
    purchasePrice: 240,
    sellingPrice: 340,
    availableQuantity: 8,
    minimumQuantity: 4,
    location: 'Tire Rack Bay 01',
    warranty: '30,000 Miles Warranty',
    description: 'Ultra high performance summer tire engineered for track and street dynamics.',
    image: 'https://images.unsplash.com/photo-1578844251758-2f71da64c96f?auto=format&fit=crop&q=80&w=400',
  },
];

let INVENTORY_STORE: any[] = [...MOCK_INVENTORY.map((item, idx) => ({ ...item, _id: `inv-${100 + idx}`, id: `inv-${100 + idx}` }))];

export const inventoryController = {
  // GET /api/v1/inventory
  async getInventoryItems(req: Request, res: Response) {
    try {
      let count = await Inventory.countDocuments();
      if (count === 0) {
        await Inventory.insertMany(MOCK_INVENTORY);
      }
      const items = await Inventory.find().sort({ createdAt: -1 });
      return res.status(200).json({ success: true, count: items.length, items });
    } catch {
      return res.status(200).json({ success: true, count: INVENTORY_STORE.length, items: INVENTORY_STORE });
    }
  },

  // GET /api/v1/inventory/:id
  async getInventoryById(req: Request, res: Response) {
    try {
      const item = await Inventory.findById(req.params.id);
      if (item) {
        return res.status(200).json({ success: true, item });
      }
    } catch {
      // Fallback
    }
    const local = INVENTORY_STORE.find((i) => i._id === req.params.id || i.id === req.params.id || i.partNumber === req.params.id);
    if (local) {
      return res.status(200).json({ success: true, item: local });
    }
    return res.status(404).json({ success: false, message: 'Spare part not found' });
  },

  // POST /api/v1/inventory
  async createInventoryItem(req: Request, res: Response) {
    const formattedPartNumber = (req.body.partNumber || `SKU-${Math.floor(1000 + Math.random() * 9000)}`).toUpperCase();

    try {
      const existing = await Inventory.findOne({ partNumber: formattedPartNumber });
      if (existing) {
        return res.status(400).json({ success: false, message: 'Part Number already exists in inventory' });
      }

      const newItem = new Inventory({
        ...req.body,
        partNumber: formattedPartNumber,
      });
      await newItem.save();
      INVENTORY_STORE.unshift(newItem.toObject());
      return res.status(201).json({ success: true, message: 'Spare part created successfully', item: newItem });
    } catch {
      const newPart = {
        _id: `inv-${Date.now()}`,
        id: `inv-${Date.now()}`,
        ...req.body,
        partNumber: formattedPartNumber,
        createdAt: new Date().toISOString(),
      };
      INVENTORY_STORE.unshift(newPart);
      return res.status(201).json({ success: true, message: 'Spare part created successfully', item: newPart });
    }
  },

  // PUT /api/v1/inventory/:id
  async updateInventoryItem(req: Request, res: Response) {
    try {
      const item = await Inventory.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (item) {
        return res.status(200).json({ success: true, message: 'Spare part updated successfully', item });
      }
    } catch {
      // Fallback
    }

    const idx = INVENTORY_STORE.findIndex((i) => i._id === req.params.id || i.id === req.params.id || i.partNumber === req.params.id);
    if (idx !== -1) {
      INVENTORY_STORE[idx] = { ...INVENTORY_STORE[idx], ...req.body };
      return res.status(200).json({ success: true, message: 'Spare part updated successfully', item: INVENTORY_STORE[idx] });
    }

    return res.status(404).json({ success: false, message: 'Spare part not found' });
  },

  // DELETE /api/v1/inventory/:id
  async deleteInventoryItem(req: Request, res: Response) {
    try {
      await Inventory.findByIdAndDelete(req.params.id);
    } catch {
      // Fallback
    }

    INVENTORY_STORE = INVENTORY_STORE.filter((i) => i._id !== req.params.id && i.id !== req.params.id && i.partNumber !== req.params.id);
    return res.status(200).json({ success: true, message: 'Spare part deleted successfully' });
  },
};
