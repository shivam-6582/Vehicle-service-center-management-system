import React, { useState, useEffect } from 'react';
import {
  Car,
  Plus,
  Search as SearchIcon,
  Shield,
  Wrench,
  Calendar,
  FileText,
  Grid,
  List,
  Eye,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  Gauge,
  Clock,
  Sparkles,
  Info,
  DollarSign,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { ImageUploader } from '../components/ui/ImageUploader';
import { VehicleRecord } from '../types';
import { ApiClient } from '../services/api';

const INITIAL_VEHICLES: VehicleRecord[] = [
  {
    id: '1',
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
    id: '2',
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
    id: '3',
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
    id: '4',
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

export const Vehicles: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [vehicles, setVehicles] = useState<VehicleRecord[]>(INITIAL_VEHICLES);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Search & Filters
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [fuelFilter, setFuelFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Modals state
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<VehicleRecord | null>(null);
  const [viewingVehicle, setViewingVehicle] = useState<VehicleRecord | null>(null);
  const [deletingVehicle, setDeletingVehicle] = useState<VehicleRecord | null>(null);

  // Form states
  const [make, setMake] = useState('Toyota');
  const [model, setModel] = useState('Camry');
  const [variant, setVariant] = useState('XSE V6');
  const [year, setYear] = useState('2023');
  const [plate, setPlate] = useState('CAM-2023');
  const [vin, setVin] = useState('4T1B11HK5NW902341');
  const [owner, setOwner] = useState(user?.name || 'David Miller');
  const [vehicleType, setVehicleType] = useState<'Sedan' | 'SUV' | 'Hatchback' | 'Coupe' | 'Truck' | 'Convertible' | 'EV'>('Sedan');
  const [fuelType, setFuelType] = useState<'Petrol' | 'Diesel' | 'Electric' | 'Hybrid' | 'CNG'>('Petrol');
  const [transmission, setTransmission] = useState<'Automatic' | 'Manual' | 'Dual-Clutch'>('Automatic');
  const [color, setColor] = useState('Celestial Silver');
  const [engineNumber, setEngineNumber] = useState('ENG-TOY-2GR');
  const [insuranceProvider, setInsuranceProvider] = useState('Geico Insurance');
  const [insuranceExpiry, setInsuranceExpiry] = useState('2027-06-30');
  const [mileage, setMileage] = useState('22000');
  const [vehicleImage, setVehicleImage] = useState('');
  const [status, setStatus] = useState<'Active Fleet' | 'In Workshop' | 'Scheduled'>('Active Fleet');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      const res = await ApiClient.get<{ success: boolean; vehicles: VehicleRecord[] }>('/vehicles');
      if (res && Array.isArray(res.vehicles)) {
        setVehicles(res.vehicles);
      }
    } catch {
      // Fallback to initial
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleOpenAdd = () => {
    setEditingVehicle(null);
    setMake('Toyota');
    setModel('Camry');
    setVariant('XSE V6');
    setYear('2023');
    setPlate('');
    setVin('');
    setOwner(user?.name || 'David Miller');
    setVehicleType('Sedan');
    setFuelType('Petrol');
    setTransmission('Automatic');
    setColor('Silver');
    setEngineNumber('');
    setInsuranceProvider('Geico Fleet');
    setInsuranceExpiry('2027-06-30');
    setMileage('15000');
    setVehicleImage('');
    setStatus('Active Fleet');
    setFormError(null);
    setShowAddEditModal(true);
  };

  const handleOpenEdit = (v: VehicleRecord) => {
    setEditingVehicle(v);
    setMake(v.make);
    setModel(v.model);
    setVariant(v.variant || '');
    setYear(String(v.year));
    setPlate(v.licensePlate);
    setVin(v.vin);
    setOwner(v.ownerName);
    setVehicleType(v.vehicleType);
    setFuelType(v.fuelType);
    setTransmission(v.transmission);
    setColor(v.color || '');
    setEngineNumber(v.engineNumber || '');
    setInsuranceProvider(v.insuranceProvider || '');
    setInsuranceExpiry(v.insuranceExpiry || '');
    setMileage(String(v.mileage));
    setVehicleImage(v.vehicleImage || '');
    setStatus(v.status);
    setFormError(null);
    setShowAddEditModal(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!plate || !plate.trim()) {
      setFormError('Vehicle Number / License Plate is required.');
      return;
    }

    if (!make || !make.trim()) {
      setFormError('Vehicle Brand / Make is required.');
      return;
    }

    if (!model || !model.trim()) {
      setFormError('Vehicle Model is required.');
      return;
    }

    const currentYear = new Date().getFullYear();
    const parsedYear = Number(year);
    if (!parsedYear || parsedYear > currentYear) {
      setFormError(`Manufacturing year cannot be in the future (max ${currentYear}).`);
      return;
    }

    const payload = {
      ownerName: owner || user?.name || 'Customer Owner',
      licensePlate: plate.trim().toUpperCase(),
      vehicleType,
      make: make.trim(),
      model: model.trim(),
      variant: variant.trim(),
      fuelType,
      transmission,
      year: parsedYear,
      color: color.trim(),
      engineNumber: engineNumber.trim(),
      vin: vin.trim().toUpperCase() || `VIN-${Date.now()}`,
      insuranceProvider: insuranceProvider.trim(),
      insuranceExpiry,
      mileage: Number(mileage) || 0,
      vehicleImage,
      status,
    };

    try {
      if (editingVehicle) {
        await ApiClient.put(`/vehicles/${editingVehicle.id || editingVehicle.vin}`, payload);
        setVehicles((prev) =>
          prev.map((v) =>
            v.id === editingVehicle.id || v.vin === editingVehicle.vin ? { ...v, ...payload } : v
          )
        );
        showToast('Vehicle updated successfully.');
      } else {
        const res = await ApiClient.post<{ success: boolean; vehicle: VehicleRecord }>('/vehicles', payload);
        const newRecord = res.vehicle || {
          id: String(Date.now()),
          ...payload,
          ownerId: 'c1',
          lastServiceDate: new Date().toISOString().split('T')[0],
          nextServiceDue: '2027-01-25',
        };
        setVehicles((prev) => [newRecord, ...prev]);
        showToast('Vehicle registered successfully.');
      }
      window.dispatchEvent(new CustomEvent('vehicleUpdated'));
      setShowAddEditModal(false);
    } catch (err: any) {
      setFormError(err.message || 'Operation failed. Please try again.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingVehicle) return;
    try {
      await ApiClient.delete(`/vehicles/${deletingVehicle.id || deletingVehicle.vin}`);
      setVehicles((prev) => prev.filter((v) => v.vin !== deletingVehicle.vin));
      showToast('Vehicle deleted successfully.');
    } catch {
      setVehicles((prev) => prev.filter((v) => v.vin !== deletingVehicle.vin));
      showToast('Vehicle deleted successfully.');
    } finally {
      window.dispatchEvent(new CustomEvent('vehicleUpdated'));
      setDeletingVehicle(null);
    }
  };

  // Export CSV
  const exportCSV = () => {
    const headers = ['Make', 'Model', 'Year', 'License Plate', 'VIN', 'Owner', 'Mileage', 'Fuel', 'Type', 'Status'];
    const rows = vehicles.map((v) => [
      v.make,
      `"${v.model}"`,
      v.year,
      v.licensePlate,
      v.vin,
      `"${v.ownerName}"`,
      v.mileage,
      v.fuelType,
      v.vehicleType,
      v.status,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `AutoCare_Vehicles_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported fleet vehicle list to CSV.');
  };

  // Unique Brands list for dropdown
  const uniqueBrands = Array.from(new Set(vehicles.map((v) => v.make)));

  // Filtered List (Admin sees all, Customer sees only their own vehicles)
  const filteredVehicles = vehicles.filter((v) => {
    if (!isAdmin && user?.name && v.ownerName.toLowerCase() !== user.name.toLowerCase()) {
      return false;
    }

    const q = search.toLowerCase();
    const matchesSearch =
      v.make.toLowerCase().includes(q) ||
      v.model.toLowerCase().includes(q) ||
      v.vin.toLowerCase().includes(q) ||
      v.licensePlate.toLowerCase().includes(q) ||
      v.ownerName.toLowerCase().includes(q);

    const matchesBrand = brandFilter === 'All' || v.make === brandFilter;
    const matchesType = typeFilter === 'All' || v.vehicleType === typeFilter;
    const matchesFuel = fuelFilter === 'All' || v.fuelType === fuelFilter;
    const matchesStatus = statusFilter === 'All' || v.status === statusFilter;

    return matchesSearch && matchesBrand && matchesType && matchesFuel && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-5 right-5 z-50 bg-[#023246] text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-[#287094]/40"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span className="text-xs font-bold">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#D4D4CE] shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#287094] text-white flex items-center justify-center shadow-md">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#023246] tracking-tight">
                Vehicle Fleet Registry
              </h1>
              <p className="text-xs font-semibold text-[#287094]">
                Register customer vehicles, track VIN records, odometer readings, and service schedules
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-[#F6F6F6] p-1 rounded-xl border border-[#D4D4CE]">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'grid' ? 'bg-[#023246] text-white shadow-xs' : 'text-[#287094]'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'table' ? 'bg-[#023246] text-white shadow-xs' : 'text-[#287094]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <Button variant="outline" size="sm" icon={FileSpreadsheet} onClick={exportCSV}>
            Export CSV
          </Button>

          <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenAdd}>
            Register Vehicle
          </Button>
        </div>
      </div>

      {/* Search & Filters */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <SearchIcon className="absolute left-3.5 top-3 w-4 h-4 text-[#287094]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by VIN, make, model, owner, or license plate..."
                className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl outline-none focus:border-[#287094] text-[#023246] placeholder:text-[#287094]/60 font-medium"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full md:w-auto">
              {/* Brand filter */}
              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                className="py-2.5 px-3 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] font-bold outline-none cursor-pointer"
              >
                <option value="All">All Brands</option>
                {uniqueBrands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              {/* Type filter */}
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="py-2.5 px-3 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] font-bold outline-none cursor-pointer"
              >
                <option value="All">All Types</option>
                <option value="Sedan">Sedan</option>
                <option value="SUV">SUV</option>
                <option value="Hatchback">Hatchback</option>
                <option value="Coupe">Coupe</option>
                <option value="Truck">Truck</option>
                <option value="EV">EV</option>
              </select>

              {/* Fuel filter */}
              <select
                value={fuelFilter}
                onChange={(e) => setFuelFilter(e.target.value)}
                className="py-2.5 px-3 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] font-bold outline-none cursor-pointer"
              >
                <option value="All">All Fuel Types</option>
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Electric">Electric</option>
                <option value="Hybrid">Hybrid</option>
              </select>

              {/* Status filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="py-2.5 px-3 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] font-bold outline-none cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Active Fleet">Active Fleet</option>
                <option value="In Workshop">In Workshop</option>
                <option value="Scheduled">Scheduled</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Grid or Table Display */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredVehicles.length > 0 ? (
            filteredVehicles.map((v) => (
              <Card key={v.vin} hoverEffect className="overflow-hidden border border-[#D4D4CE]">
                {/* Image Banner */}
                <div className="relative h-44 bg-[#023246] overflow-hidden">
                  <img
                    src={
                      v.vehicleImage ||
                      'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=600'
                    }
                    alt={`${v.make} ${v.model}`}
                    className="w-full h-full object-cover opacity-90 hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-xl bg-[#023246]/80 backdrop-blur-md text-white font-mono font-bold text-xs">
                      {v.licensePlate}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <Badge variant={v.status === 'In Workshop' ? 'warning' : 'success'}>
                      {v.status}
                    </Badge>
                  </div>
                </div>

                <CardContent className="p-5 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-extrabold text-[#023246]">
                        {v.year} {v.make} {v.model}
                      </h3>
                      <p className="text-xs text-[#287094] font-medium">{v.variant || v.vehicleType}</p>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-[#287094] bg-[#F6F6F6] px-2 py-1 rounded-lg border border-[#D4D4CE]">
                      VIN: {v.vin}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-3 border-t border-[#D4D4CE]">
                    <div>
                      <span className="text-[#287094] block text-[10px] uppercase font-bold">Owner</span>
                      <span className="font-extrabold text-[#023246]">{v.ownerName}</span>
                    </div>

                    <div>
                      <span className="text-[#287094] block text-[10px] uppercase font-bold">Fuel & Gear</span>
                      <span className="font-bold text-[#023246]">
                        {v.fuelType} • {v.transmission}
                      </span>
                    </div>

                    <div>
                      <span className="text-[#287094] block text-[10px] uppercase font-bold">Odometer</span>
                      <span className="font-bold text-[#023246]">
                        {v.mileage.toLocaleString()} miles
                      </span>
                    </div>

                    <div>
                      <span className="text-[#287094] block text-[10px] uppercase font-bold">
                        Next Service Due
                      </span>
                      <span className="font-extrabold text-[#287094]">{v.nextServiceDue || '2027-01-25'}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#D4D4CE]/60">
                    <Button
                      variant="outline"
                      size="xs"
                      icon={Eye}
                      onClick={() => setViewingVehicle(v)}
                    >
                      View Details
                    </Button>

                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="xs"
                        icon={Edit2}
                        onClick={() => handleOpenEdit(v)}
                      />
                      <Button
                        variant="ghost"
                        size="xs"
                        icon={Trash2}
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => setDeletingVehicle(v)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-2 py-12 text-center text-[#287094] bg-white rounded-2xl border border-[#D4D4CE]">
              <Car className="w-10 h-10 text-[#D4D4CE] mx-auto mb-2" />
              <p className="text-sm font-bold text-[#023246]">No vehicles found matching criteria.</p>
              <p className="text-xs">Adjust your search or filter settings above.</p>
            </div>
          )}
        </div>
      ) : (
        /* Table View */
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F6F6F6] border-b border-[#D4D4CE] text-[#023246]">
                  <tr>
                    <th className="py-4 px-5 font-extrabold uppercase tracking-wider">Vehicle Specs</th>
                    <th className="py-4 px-5 font-extrabold uppercase tracking-wider">Plate & VIN</th>
                    <th className="py-4 px-5 font-extrabold uppercase tracking-wider">Owner</th>
                    <th className="py-4 px-5 font-extrabold uppercase tracking-wider">Mileage</th>
                    <th className="py-4 px-5 font-extrabold uppercase tracking-wider">Insurance</th>
                    <th className="py-4 px-5 font-extrabold uppercase tracking-wider">Status</th>
                    <th className="py-4 px-5 font-extrabold uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D4D4CE]/60">
                  {filteredVehicles.map((v) => (
                    <tr key={v.vin} className="hover:bg-[#F6F6F6]/80 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              v.vehicleImage ||
                              'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=600'
                            }
                            alt=""
                            className="w-12 h-9 rounded-lg border border-[#D4D4CE] object-cover bg-[#F6F6F6]"
                          />
                          <div>
                            <span className="font-extrabold text-[#023246] block text-sm">
                              {v.year} {v.make} {v.model}
                            </span>
                            <span className="text-[10px] text-[#287094] font-medium">
                              {v.fuelType} • {v.transmission}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-5">
                        <span className="font-mono font-extrabold text-[#023246] block">
                          {v.licensePlate}
                        </span>
                        <span className="font-mono text-[10px] text-[#287094]">{v.vin}</span>
                      </td>

                      <td className="py-3.5 px-5 font-bold text-[#023246]">{v.ownerName}</td>

                      <td className="py-3.5 px-5 font-semibold text-[#023246]">
                        {v.mileage.toLocaleString()} mi
                      </td>

                      <td className="py-3.5 px-5">
                        <span className="font-semibold text-[#023246] block">
                          {v.insuranceProvider || 'Standard Coverage'}
                        </span>
                        <span className="text-[10px] text-[#287094]">
                          Exp: {v.insuranceExpiry || '2027-01-01'}
                        </span>
                      </td>

                      <td className="py-3.5 px-5">
                        <Badge variant={v.status === 'In Workshop' ? 'warning' : 'success'}>
                          {v.status}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="xs"
                            icon={Eye}
                            onClick={() => setViewingVehicle(v)}
                          />
                          <Button
                            variant="ghost"
                            size="xs"
                            icon={Edit2}
                            onClick={() => handleOpenEdit(v)}
                          />
                          <Button
                            variant="ghost"
                            size="xs"
                            icon={Trash2}
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => setDeletingVehicle(v)}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* VIEW VEHICLE DETAILS MODAL */}
      {viewingVehicle && (
        <Modal
          isOpen={!!viewingVehicle}
          onClose={() => setViewingVehicle(null)}
          title={`Vehicle Record: ${viewingVehicle.year} ${viewingVehicle.make} ${viewingVehicle.model}`}
          maxWidth="lg"
        >
          <div className="space-y-5">
            <div className="relative h-48 bg-[#023246] rounded-2xl overflow-hidden border border-[#D4D4CE]">
              <img
                src={
                  viewingVehicle.vehicleImage ||
                  'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=600'
                }
                alt=""
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 left-3 bg-[#023246]/90 backdrop-blur-md px-3 py-1.5 rounded-xl text-white font-mono font-bold text-xs">
                PLATE: {viewingVehicle.licensePlate}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-[#F6F6F6] rounded-xl border border-[#D4D4CE]">
                <span className="text-[#287094] block text-[10px] font-bold uppercase">Owner Name</span>
                <span className="font-extrabold text-[#023246]">{viewingVehicle.ownerName}</span>
              </div>

              <div className="p-3 bg-[#F6F6F6] rounded-xl border border-[#D4D4CE]">
                <span className="text-[#287094] block text-[10px] font-bold uppercase">Chassis VIN</span>
                <span className="font-mono font-bold text-[#023246]">{viewingVehicle.vin}</span>
              </div>

              <div className="p-3 bg-[#F6F6F6] rounded-xl border border-[#D4D4CE]">
                <span className="text-[#287094] block text-[10px] font-bold uppercase">Fuel & Gear</span>
                <span className="font-bold text-[#023246]">
                  {viewingVehicle.fuelType} ({viewingVehicle.transmission})
                </span>
              </div>

              <div className="p-3 bg-[#F6F6F6] rounded-xl border border-[#D4D4CE]">
                <span className="text-[#287094] block text-[10px] font-bold uppercase">Odometer Reading</span>
                <span className="font-extrabold text-[#023246]">
                  {viewingVehicle.mileage.toLocaleString()} Miles
                </span>
              </div>

              <div className="p-3 bg-[#F6F6F6] rounded-xl border border-[#D4D4CE]">
                <span className="text-[#287094] block text-[10px] font-bold uppercase">Insurance Provider</span>
                <span className="font-bold text-[#023246]">
                  {viewingVehicle.insuranceProvider || 'Standard Insurance'}
                </span>
              </div>

              <div className="p-3 bg-[#F6F6F6] rounded-xl border border-[#D4D4CE]">
                <span className="text-[#287094] block text-[10px] font-bold uppercase">Insurance Expiry</span>
                <span className="font-bold text-[#287094]">
                  {viewingVehicle.insuranceExpiry || '2027-06-30'}
                </span>
              </div>
            </div>

            <div className="p-4 bg-white rounded-2xl border border-[#D4D4CE] space-y-2 text-xs">
              <h4 className="font-extrabold text-[#023246] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-[#287094]" /> Service & Inspection Timeline
              </h4>
              <div className="p-3 bg-[#F6F6F6] rounded-xl flex items-center justify-between">
                <div>
                  <p className="font-bold text-[#023246]">Last Diagnostic & Oil Maintenance</p>
                  <p className="text-[10px] text-[#287094]">{viewingVehicle.lastServiceDate}</p>
                </div>
                <Badge variant="success">Completed</Badge>
              </div>
            </div>

            <div className="flex items-center justify-end">
              <Button variant="outline" size="sm" onClick={() => setViewingVehicle(null)}>
                Close Window
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* ADD / EDIT VEHICLE MODAL */}
      {showAddEditModal && (
        <Modal
          isOpen={showAddEditModal}
          onClose={() => setShowAddEditModal(false)}
          title={editingVehicle ? 'Edit Vehicle Profile' : 'Register New Fleet Vehicle'}
          maxWidth="lg"
        >
          <form onSubmit={handleSubmitForm} className="space-y-4">
            {formError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Vehicle Brand / Make"
                type="text"
                value={make}
                onChange={(e) => setMake(e.target.value)}
                placeholder="e.g. BMW, Tesla, Toyota"
                required
              />

              <Input
                label="Vehicle Model"
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="e.g. Camry, Model 3, M3"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label="License Plate"
                type="text"
                value={plate}
                onChange={(e) => setPlate(e.target.value.toUpperCase())}
                placeholder="e.g. NY-9021"
                required
              />

              <Input
                label="Manufacturing Year"
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="e.g. 2023"
                required
              />

              <Input
                label="Odometer (Miles)"
                type="number"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
                placeholder="e.g. 15000"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#023246] mb-1.5">
                  Body Type
                </label>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value as any)}
                  className="w-full py-2.5 px-3 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] font-bold outline-none cursor-pointer"
                >
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                  <option value="Hatchback">Hatchback</option>
                  <option value="Coupe">Coupe</option>
                  <option value="Truck">Truck</option>
                  <option value="Convertible">Convertible</option>
                  <option value="EV">EV</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#023246] mb-1.5">
                  Fuel Type
                </label>
                <select
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value as any)}
                  className="w-full py-2.5 px-3 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] font-bold outline-none cursor-pointer"
                >
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Electric">Electric</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="CNG">CNG</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#023246] mb-1.5">
                  Transmission
                </label>
                <select
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value as any)}
                  className="w-full py-2.5 px-3 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] font-bold outline-none cursor-pointer"
                >
                  <option value="Automatic">Automatic</option>
                  <option value="Manual">Manual</option>
                  <option value="Dual-Clutch">Dual-Clutch</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Chassis VIN Number"
                type="text"
                value={vin}
                onChange={(e) => setVin(e.target.value.toUpperCase())}
                placeholder="17-Digit Vehicle Identification"
              />

              <Input
                label="Registered Owner Name"
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="Full Customer Name"
                required
              />
            </div>

            <ImageUploader
              value={vehicleImage}
              onChange={(img) => setVehicleImage(img)}
              label="Vehicle Photo (Max 2MB)"
            />

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#D4D4CE]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAddEditModal(false)}
              >
                Cancel
              </Button>

              <Button type="submit" variant="primary" size="sm" icon={Car}>
                {editingVehicle ? 'Update Vehicle' : 'Register Vehicle'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingVehicle && (
        <Modal
          isOpen={!!deletingVehicle}
          onClose={() => setDeletingVehicle(null)}
          title="Confirm Vehicle Removal"
          maxWidth="sm"
        >
          <div className="space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 border border-red-200 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#023246]">
                Remove {deletingVehicle.year} {deletingVehicle.make} {deletingVehicle.model}?
              </p>
              <p className="text-xs text-[#287094] mt-1">
                Plate: {deletingVehicle.licensePlate} • Owner: {deletingVehicle.ownerName}
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <Button variant="outline" size="sm" onClick={() => setDeletingVehicle(null)}>
                Cancel
              </Button>
              <Button variant="danger" size="sm" icon={Trash2} onClick={handleDeleteConfirm}>
                Remove Vehicle
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
