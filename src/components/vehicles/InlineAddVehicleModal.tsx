import React, { useState, useEffect } from 'react';
import { X, Car, Plus, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { vehicleService } from '../../services/vehicleService';
import { VehicleRecord } from '../../types';
import { INDIAN_VEHICLE_DATABASE, VehicleModelData } from '../../data/indianVehicles';

interface InlineAddVehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newVehicle: VehicleRecord) => void;
  defaultOwnerName?: string;
}

export const InlineAddVehicleModal: React.FC<InlineAddVehicleModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  defaultOwnerName = '',
}) => {
  const [brand, setBrand] = useState(INDIAN_VEHICLE_DATABASE[0].brand);
  const [selectedBrandData, setSelectedBrandData] = useState(INDIAN_VEHICLE_DATABASE[0]);
  const [model, setModel] = useState(INDIAN_VEHICLE_DATABASE[0].models[0].name);
  const [selectedModelData, setSelectedModelData] = useState<VehicleModelData>(INDIAN_VEHICLE_DATABASE[0].models[0]);
  const [variant, setVariant] = useState(INDIAN_VEHICLE_DATABASE[0].models[0].variants[0] || '');
  const [fuelType, setFuelType] = useState<string>(INDIAN_VEHICLE_DATABASE[0].models[0].fuelTypes[0] || 'Petrol');
  const [transmission, setTransmission] = useState<string>(INDIAN_VEHICLE_DATABASE[0].models[0].transmissions[0] || 'Manual');
  const [licensePlate, setLicensePlate] = useState('');
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [color, setColor] = useState('White');
  const [ownerName, setOwnerName] = useState(defaultOwnerName);
  const [vin, setVin] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (defaultOwnerName) {
      setOwnerName(defaultOwnerName);
    }
  }, [defaultOwnerName]);

  // Handle Brand Change
  const handleBrandChange = (newBrand: string) => {
    setBrand(newBrand);
    const brandData = INDIAN_VEHICLE_DATABASE.find((b) => b.brand === newBrand) || INDIAN_VEHICLE_DATABASE[0];
    setSelectedBrandData(brandData);

    const firstModel = brandData.models[0];
    if (firstModel) {
      setModel(firstModel.name);
      setSelectedModelData(firstModel);
      setVariant(firstModel.variants[0] || '');
      setFuelType(firstModel.fuelTypes[0] || 'Petrol');
      setTransmission(firstModel.transmissions[0] || 'Manual');
    }
  };

  // Handle Model Change
  const handleModelChange = (newModel: string) => {
    setModel(newModel);
    const mData = selectedBrandData.models.find((m) => m.name === newModel);
    if (mData) {
      setSelectedModelData(mData);
      setVariant(mData.variants[0] || '');
      setFuelType(mData.fuelTypes[0] || 'Petrol');
      setTransmission(mData.transmissions[0] || 'Manual');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!licensePlate.trim()) {
      setError('Vehicle Registration Number (License Plate) is required.');
      return;
    }

    if (!ownerName.trim()) {
      setError('Owner Name is required.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await vehicleService.create({
        make: brand,
        model,
        variant,
        fuelType: fuelType as any,
        transmission: transmission as any,
        licensePlate: licensePlate.trim().toUpperCase(),
        year: Number(year),
        color,
        ownerName: ownerName.trim(),
        vin: vin.trim() || `VIN-${Date.now()}`,
        vehicleType: selectedModelData.type as any,
        status: 'Active Fleet',
      });

      if (res.success && res.vehicle) {
        // Dispatch custom event so other components refresh vehicle list
        window.dispatchEvent(new CustomEvent('vehicleUpdated'));
        onSuccess(res.vehicle);
        onClose();
      } else {
        setError(res.message || 'Failed to register vehicle');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to register vehicle');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-lg w-full p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-600/10 text-blue-600 rounded-lg">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                + Register New Vehicle
              </h3>
              <p className="text-[11px] text-slate-400">
                Indian Manufacturers, Popular Models & Variants
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 text-red-600 dark:text-red-400 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {/* Owner Name & Registration Plate */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Owner Name *
              </label>
              <Input
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g. David Miller"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Vehicle Number (License Plate) *
              </label>
              <Input
                value={licensePlate}
                onChange={(e) => setLicensePlate(e.target.value.toUpperCase())}
                placeholder="e.g. MH12AB1234"
                required
              />
            </div>
          </div>

          {/* Brand & Model Selection */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Manufacturer / Brand *
              </label>
              <select
                value={brand}
                onChange={(e) => handleBrandChange(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 font-semibold"
              >
                {INDIAN_VEHICLE_DATABASE.map((b) => (
                  <option key={b.brand} value={b.brand}>
                    {b.brand}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Model *
              </label>
              <select
                value={model}
                onChange={(e) => handleModelChange(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 font-semibold"
              >
                {selectedBrandData.models.map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.name} ({m.type})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Variant, Fuel Type & Transmission */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Variant
              </label>
              <select
                value={variant}
                onChange={(e) => setVariant(e.target.value)}
                className="w-full px-2.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {selectedModelData.variants.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Fuel Type
              </label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value)}
                className="w-full px-2.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {selectedModelData.fuelTypes.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Transmission
              </label>
              <select
                value={transmission}
                onChange={(e) => setTransmission(e.target.value)}
                className="w-full px-2.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {selectedModelData.transmissions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Year & Color */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Manufacturing Year
              </label>
              <Input
                type="number"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                max={new Date().getFullYear()}
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Color
              </label>
              <Input
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g. Pearl White"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
            <Button variant="outline" size="sm" type="button" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" isLoading={submitting}>
              Save & Select Vehicle
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
