import React, { useState, useEffect } from 'react';
import {
  Package,
  Plus,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Edit2,
  Trash2,
  Boxes,
  DollarSign,
  Tag,
  Warehouse,
  ShieldCheck,
  X,
  Building,
  Image as ImageIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { ImageUploader } from '../components/ui/ImageUploader';
import { inventoryService } from '../services/inventoryService';
import { InventoryItem } from '../types';

export const Inventory: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const [vendorFilter, setVendorFilter] = useState('All');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form State
  const [partName, setPartName] = useState('');
  const [partNumber, setPartNumber] = useState('');
  const [category, setCategory] = useState('Braking Systems');
  const [brand, setBrand] = useState('');
  const [vendor, setVendor] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('100');
  const [sellingPrice, setSellingPrice] = useState('150');
  const [availableQuantity, setAvailableQuantity] = useState('15');
  const [minimumQuantity, setMinimumQuantity] = useState('5');
  const [location, setLocation] = useState('Shelf A-01');
  const [warranty, setWarranty] = useState('12 Months Warranty');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const res = await inventoryService.getAll();
      if (res.items) {
        setItems(res.items);
      }
    } catch (err) {
      console.error('Failed to load inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setPartName('');
    setPartNumber(`SKU-${Math.floor(1000 + Math.random() * 9000)}`);
    setCategory('Braking Systems');
    setBrand('Brembo');
    setVendor('OEM Direct Logistics');
    setPurchasePrice('80');
    setSellingPrice('130');
    setAvailableQuantity('10');
    setMinimumQuantity('5');
    setLocation('Rack B-03');
    setWarranty('12 Months Warranty');
    setDescription('');
    setImage('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setPartName(item.partName);
    setPartNumber(item.partNumber);
    setCategory(item.category);
    setBrand(item.brand);
    setVendor(item.vendor);
    setPurchasePrice(String(item.purchasePrice));
    setSellingPrice(String(item.sellingPrice));
    setAvailableQuantity(String(item.availableQuantity));
    setMinimumQuantity(String(item.minimumQuantity));
    setLocation(item.location || 'Shelf A-01');
    setWarranty(item.warranty || '12 Months Warranty');
    setDescription(item.description || '');
    setImage(item.image || '');
    setIsModalOpen(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload: Partial<InventoryItem> = {
      partName,
      partNumber: partNumber.toUpperCase(),
      category,
      brand,
      vendor,
      purchasePrice: Number(purchasePrice) || 0,
      sellingPrice: Number(sellingPrice) || 0,
      availableQuantity: Number(availableQuantity) || 0,
      minimumQuantity: Number(minimumQuantity) || 0,
      location,
      warranty,
      description,
      image,
    };

    try {
      if (editingItem && (editingItem._id || editingItem.id)) {
        const id = editingItem._id || editingItem.id!;
        const res = await inventoryService.update(id, payload);
        if (res.success) {
          showToast('Spare part updated successfully!');
          fetchInventory();
          setIsModalOpen(false);
        } else {
          alert(res.message || 'Failed to update item');
        }
      } else {
        const res = await inventoryService.create(payload);
        if (res.success) {
          showToast('New spare part added to ERP inventory!');
          fetchInventory();
          setIsModalOpen(false);
        } else {
          alert(res.message || 'Failed to create item');
        }
      }
    } catch (err: any) {
      alert(err.message || 'Server error saving spare part');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      const res = await inventoryService.delete(id);
      if (res.success) {
        showToast('Spare part removed from inventory.');
        fetchInventory();
        setDeleteConfirmId(null);
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  // Filter & Search Logic
  const categoriesList = Array.from(new Set(items.map((i) => i.category)));
  const vendorsList = Array.from(new Set(items.map((i) => i.vendor)));

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.partName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.partNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.vendor.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    const matchesVendor = vendorFilter === 'All' || item.vendor === vendorFilter;

    let matchesStock = true;
    if (stockFilter === 'Low Stock') matchesStock = item.availableQuantity <= item.minimumQuantity && item.availableQuantity > 0;
    if (stockFilter === 'Out of Stock') matchesStock = item.availableQuantity === 0;
    if (stockFilter === 'In Stock') matchesStock = item.availableQuantity > item.minimumQuantity;

    return matchesSearch && matchesCategory && matchesVendor && matchesStock;
  });

  // KPI calculations
  const totalParts = items.length;
  const totalAssetValue = items.reduce((acc, i) => acc + i.sellingPrice * i.availableQuantity, 0);
  const lowStockCount = items.filter((i) => i.availableQuantity <= i.minimumQuantity).length;
  const outOfStockCount = items.filter((i) => i.availableQuantity === 0).length;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-lg font-bold text-xs flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4" /> {toastMessage}
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-purple-600/10 text-purple-600 dark:bg-purple-950 dark:text-purple-400 border border-purple-500/20">
              Module Phase 5
            </span>
            <span className="text-xs text-slate-400">• Commercial ERP Inventory Engine</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-1">
            Spare Parts & Stock Inventory
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time stock level tracking, automated reorder thresholds, vendor catalogs, and pricing controls
          </p>
        </div>

        {isAdmin && (
          <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenAddModal}>
            Add New Spare Part
          </Button>
        )}
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total SKUs</p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">{totalParts}</p>
            </div>
            <div className="p-3 bg-blue-600/10 text-blue-600 rounded-xl">
              <Boxes className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Asset Valuation</p>
              <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                ₹{totalAssetValue.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="p-3 bg-emerald-600/10 text-emerald-600 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Low Stock Warnings</p>
              <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">{lowStockCount}</p>
            </div>
            <div className="p-3 bg-amber-600/10 text-amber-600 rounded-xl">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Out Of Stock</p>
              <p className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">{outOfStockCount}</p>
            </div>
            <div className="p-3 bg-rose-600/10 text-rose-600 rounded-xl">
              <Warehouse className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Control Bar: Search & Filters */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by Part Name, Part Number/SKU, Brand, or Vendor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <button
            onClick={fetchInventory}
            className="p-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-blue-600 flex items-center gap-1.5 shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        {/* Filter Selectors Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200"
            >
              <option value="All">All Categories</option>
              {categoriesList.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Stock Status</label>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200"
            >
              <option value="All">All Stock Statuses</option>
              <option value="In Stock">Healthy Stock</option>
              <option value="Low Stock">Low Stock Alert</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Vendor / Supplier</label>
            <select
              value={vendorFilter}
              onChange={(e) => setVendorFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200"
            >
              <option value="All">All Vendors</option>
              {vendorsList.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3">Part & SKU</th>
                <th className="p-3">Category & Brand</th>
                <th className="p-3">Vendor</th>
                <th className="p-3 text-right">Cost Price</th>
                <th className="p-3 text-right">Sell Price</th>
                <th className="p-3 text-center">Available Stock</th>
                <th className="p-3">Storage Location</th>
                {isAdmin && <th className="p-3 text-center">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredItems.map((item) => {
                const id = item._id || item.id!;
                const isLowStock = item.availableQuantity <= item.minimumQuantity;
                const isOutOfStock = item.availableQuantity === 0;

                return (
                  <tr key={id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.partName}
                            className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-slate-800 shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                            <Package className="w-4 h-4 text-slate-400" />
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-slate-900 dark:text-slate-100">{item.partName}</p>
                          <span className="font-mono text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase">
                            {item.partNumber}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="p-3">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{item.category}</p>
                      <span className="text-[11px] text-slate-400">{item.brand}</span>
                    </td>

                    <td className="p-3 text-slate-600 dark:text-slate-400">{item.vendor}</td>

                    <td className="p-3 text-right font-mono text-slate-500">₹{item.purchasePrice}</td>

                    <td className="p-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      ₹{item.sellingPrice}
                    </td>

                    <td className="p-3 text-center">
                      <div className="inline-flex flex-col items-center">
                        <span
                          className={`font-mono font-extrabold text-sm ${
                            isOutOfStock
                              ? 'text-rose-600 dark:text-rose-400'
                              : isLowStock
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {item.availableQuantity} units
                        </span>
                        {isOutOfStock ? (
                          <Badge variant="danger">Out of Stock</Badge>
                        ) : isLowStock ? (
                          <Badge variant="warning">Low Stock (&le;{item.minimumQuantity})</Badge>
                        ) : (
                          <span className="text-[9px] text-slate-400 font-bold">Min: {item.minimumQuantity}</span>
                        )}
                      </div>
                    </td>

                    <td className="p-3 font-mono text-[11px] text-slate-500">
                      <Warehouse className="w-3 h-3 inline mr-1 text-slate-400" />
                      {item.location}
                    </td>

                    {isAdmin && (
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenEditModal(item)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="Edit Spare Part"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="Delete Spare Part"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}

              {filteredItems.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 italic">
                    No spare parts matching inventory search filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Spare Part Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Boxes className="w-5 h-5 text-blue-600" />
                {editingItem ? 'Edit Spare Part Details' : 'Add New Spare Part to Inventory'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                    Part Name *
                  </label>
                  <Input
                    required
                    value={partName}
                    onChange={(e) => setPartName(e.target.value)}
                    placeholder="e.g. Brembo Ceramic Brake Pads"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                    Part Number / SKU *
                  </label>
                  <Input
                    required
                    value={partNumber}
                    onChange={(e) => setPartNumber(e.target.value)}
                    placeholder="BRK-TES-301"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                  >
                    <option value="Braking Systems">Braking Systems</option>
                    <option value="Fluids & Lubricants">Fluids & Lubricants</option>
                    <option value="Ignition Systems">Ignition Systems</option>
                    <option value="Filters">Filters</option>
                    <option value="Tires & Wheels">Tires & Wheels</option>
                    <option value="Batteries & Electrical">Batteries & Electrical</option>
                    <option value="Suspension & Steering">Suspension & Steering</option>
                    <option value="Engine Parts">Engine Parts</option>
                    <option value="Transmission">Transmission</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                    Brand *
                  </label>
                  <Input required value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. Brembo" />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                    Vendor / Supplier *
                  </label>
                  <Input
                    required
                    value={vendor}
                    onChange={(e) => setVendor(e.target.value)}
                    placeholder="e.g. Brembo North America"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                    Storage Location
                  </label>
                  <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Rack A-04" />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                    Purchase Cost (₹) *
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                    Selling Price (₹) *
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                    Available Stock Quantity *
                  </label>
                  <Input
                    type="number"
                    min="0"
                    required
                    value={availableQuantity}
                    onChange={(e) => setAvailableQuantity(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                    Minimum Alert Quantity *
                  </label>
                  <Input
                    type="number"
                    min="1"
                    required
                    value={minimumQuantity}
                    onChange={(e) => setMinimumQuantity(e.target.value)}
                  />
                </div>
              </div>

              <ImageUploader
                value={image}
                onChange={(img) => setImage(img)}
                label="Spare Part Image (JPG, PNG, WEBP, Max 2MB)"
              />

              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                  Description & Specifications
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Additional specs, compatibility notes..."
                  className="w-full p-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <Button variant="outline" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : editingItem ? 'Update Spare Part' : 'Add to Inventory'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 space-y-4 shadow-xl text-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Delete Spare Part?</h3>
            <p className="text-xs text-slate-500">
              Are you sure you want to remove this spare part from the inventory catalog? This action cannot be undone.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button variant="outline" size="sm" onClick={() => setDeleteConfirmId(null)}>
                Cancel
              </Button>
              <Button variant="danger" size="sm" onClick={() => handleDeleteItem(deleteConfirmId)}>
                Confirm Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
