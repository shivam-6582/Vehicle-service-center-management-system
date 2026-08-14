import React, { useState, useEffect } from 'react';
import {
  X,
  Car,
  Wrench,
  Calendar,
  Clock,
  AlertCircle,
  Upload,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  DollarSign,
  FileText,
  Sparkles,
  Plus,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { bookingService } from '../../services/bookingService';
import { vehicleService } from '../../services/vehicleService';
import { VehicleRecord } from '../../types';
import { InlineAddVehicleModal } from '../vehicles/InlineAddVehicleModal';

interface BookServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const SERVICE_TYPES = [
  { name: 'General Service', cost: 180, icon: Wrench, desc: 'Complete 50-point inspection, oil & fluids top-up' },
  { name: 'Oil Change', cost: 120, icon: Sparkles, desc: 'Full synthetic oil & filter replacement' },
  { name: 'Brake Service', cost: 320, icon: ShieldCheck, desc: 'Pads, rotors wear check & fluid flush' },
  { name: 'Wheel Alignment', cost: 140, icon: Car, desc: 'Laser 4-wheel precision suspension alignment' },
  { name: 'AC Service', cost: 240, icon: Wrench, desc: 'Refrigerant leak detection & cooling recharge' },
  { name: 'Engine Repair', cost: 750, icon: AlertCircle, desc: 'Comprehensive OBD-II diagnostics & timing check' },
  { name: 'Battery Replacement', cost: 190, icon: ShieldCheck, desc: 'AGM/Lithium battery health scan & swap' },
  { name: 'Tyre Replacement', cost: 400, icon: Car, desc: 'High performance tire mounting & balancing' },
  { name: 'Dent & Paint', cost: 550, icon: Wrench, desc: 'Body panel restoration & factory color code paint' },
  { name: 'Electrical Repair', cost: 310, icon: AlertCircle, desc: 'Wiring harness & module calibration' },
  { name: 'Insurance Claim', cost: 0, icon: FileText, desc: 'Zero cash-less insurance processing & survey' },
  { name: 'Other', cost: 150, icon: Wrench, desc: 'Custom diagnostic or specialized request' },
];

const TIME_SLOTS = [
  '09:00 AM - 10:30 AM',
  '11:00 AM - 12:30 PM',
  '02:00 PM - 03:30 PM',
  '04:00 PM - 05:30 PM',
];

export const BookServiceModal: React.FC<BookServiceModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { user } = useAuth();

  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [showInlineVehicleModal, setShowInlineVehicleModal] = useState(false);

  // Form Fields
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('custom');
  const [licensePlate, setLicensePlate] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [variant, setVariant] = useState('');
  const [fuelType, setFuelType] = useState('Petrol');
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [ownerName, setOwnerName] = useState('');
  const [vehicleType, setVehicleType] = useState('Sedan');

  const [selectedService, setSelectedService] = useState('General Service');
  const [preferredDate, setPreferredDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Emergency'>('Medium');

  const [complaint, setComplaint] = useState('');
  const [images, setImages] = useState<string[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (isOpen) {
      fetchUserVehicles();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleVehicleUpdated = () => {
      fetchUserVehicles();
    };
    window.addEventListener('vehicleUpdated', handleVehicleUpdated);
    return () => window.removeEventListener('vehicleUpdated', handleVehicleUpdated);
  }, []);

  const fetchUserVehicles = async (selectVehicleId?: string) => {
    try {
      setLoadingVehicles(true);
      const res = await vehicleService.getAll();
      if (res.vehicles && res.vehicles.length > 0) {
        setVehicles(res.vehicles);
        const targetId = selectVehicleId || res.vehicles[0].id || res.vehicles[0].vin || (res.vehicles[0] as any)._id;
        const targetVeh = res.vehicles.find((v) => (v.id || v.vin || (v as any)._id) === targetId) || res.vehicles[0];
        
        setSelectedVehicleId(targetVeh.id || targetVeh.vin || (targetVeh as any)._id || 'custom');
        setLicensePlate(targetVeh.licensePlate);
        setMake(targetVeh.make);
        setModel(targetVeh.model);
        setVariant(targetVeh.variant || '');
        setFuelType(targetVeh.fuelType || 'Petrol');
        setYear(targetVeh.year);
        setOwnerName(targetVeh.ownerName || user?.name || '');
        setVehicleType(targetVeh.vehicleType || 'Sedan');
      } else {
        setVehicles([]);
        setSelectedVehicleId('custom');
      }
    } catch (err) {
      console.error('Error fetching user vehicles:', err);
    } finally {
      setLoadingVehicles(false);
    }
  };

  const handleVehicleSelect = (id: string) => {
    setSelectedVehicleId(id);
    if (id === 'custom') {
      setLicensePlate('');
      setMake('');
      setModel('');
      setVariant('');
      setFuelType('Petrol');
      setYear(new Date().getFullYear());
      setOwnerName(user?.name || '');
    } else {
      const v = vehicles.find((x) => (x.id || x.vin || x._id) === id);
      if (v) {
        setLicensePlate(v.licensePlate);
        setMake(v.make);
        setModel(v.model);
        setVariant(v.variant || '');
        setFuelType(v.fuelType || 'Petrol');
        setYear(v.year);
        setOwnerName(v.ownerName || user?.name || '');
        setVehicleType(v.vehicleType || 'Sedan');
      }
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    if (images.length + files.length > 5) {
      setErrorMessage('Maximum 5 images allowed per service booking.');
      return;
    }

    setErrorMessage('');
    Array.from(files).forEach((file: File) => {
      if (file.size > 2 * 1024 * 1024) {
        setErrorMessage(`File ${file.name} exceeds 2MB limit.`);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result) {
          setImages((prev) => [...prev, reader.result as string].slice(0, 5));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const currentServiceObj = SERVICE_TYPES.find((s) => s.name === selectedService) || SERVICE_TYPES[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Validations
    if (!licensePlate.trim() || !make.trim() || !model.trim()) {
      setErrorMessage('Please fill in complete vehicle details (License Plate, Make, Model).');
      return;
    }

    if (preferredDate < todayStr) {
      setErrorMessage('Cannot select past dates. Please pick today or a future date.');
      return;
    }

    if (complaint.trim().length < 20) {
      setErrorMessage('Issue description / complaint must be at least 20 characters long.');
      return;
    }

    if (complaint.trim().length > 1000) {
      setErrorMessage('Issue description cannot exceed 1000 characters.');
      return;
    }

    try {
      setSubmitting(true);
      await bookingService.create({
        customerName: user?.name || 'Customer',
        customerEmail: user?.email || 'customer@autocare.com',
        customerPhone: user?.phone || '5550192834',
        vehicleDetails: {
          licensePlate: licensePlate.trim().toUpperCase(),
          make: make.trim(),
          model: model.trim(),
          variant: variant.trim(),
          fuelType,
          year: Number(year),
          ownerName: ownerName.trim() || user?.name || 'Customer',
          vehicleType,
        },
        serviceType: selectedService,
        preferredDate,
        timeSlot,
        complaint: complaint.trim(),
        images,
        priority,
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to submit service booking.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600/10 text-blue-600 rounded-lg">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Book Vehicle Service</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Enterprise Workshop Appointment Wizard</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Form Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-1">
          {errorMessage && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Section 1: Vehicle Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Car className="w-4 h-4 text-blue-600" /> 1. Vehicle Selection
              </label>

              <button
                type="button"
                onClick={() => setShowInlineVehicleModal(true)}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 px-2.5 py-1 rounded-lg border border-blue-200 dark:border-blue-800 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Register New Vehicle
              </button>
            </div>

            {loadingVehicles ? (
              <div className="p-4 text-center text-xs text-slate-400">Loading customer vehicles...</div>
            ) : vehicles.length === 0 ? (
              <div className="p-4 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center space-y-2 bg-slate-50/50 dark:bg-slate-950/50">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  No registered vehicles found.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowInlineVehicleModal(true)}
                  className="text-blue-600 border-blue-300 font-bold"
                >
                  <Plus className="w-4 h-4 mr-1" /> Register New Vehicle
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {vehicles.map((v) => {
                  const vId = v.id || v.vin || (v as any)._id;
                  const isSelected = selectedVehicleId === vId;
                  return (
                    <button
                      key={vId}
                      type="button"
                      onClick={() => handleVehicleSelect(vId)}
                      className={`p-3 rounded-xl border text-left flex items-start justify-between transition-all ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30 text-slate-900 dark:text-slate-100 font-medium shadow-xs ring-1 ring-blue-600'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-extrabold uppercase bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100">
                            {v.licensePlate}
                          </span>
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {v.make} {v.model}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {v.variant ? `${v.variant} • ` : ''}{v.fuelType || 'Petrol'} ({v.year})
                        </p>
                        {v.ownerName && (
                          <p className="text-[10px] text-slate-400">
                            Owner: <span className="font-semibold text-slate-600 dark:text-slate-300">{v.ownerName}</span>
                          </p>
                        )}
                      </div>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 2: Service Type */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Wrench className="w-4 h-4 text-blue-600" /> 2. Select Service Category
              </label>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                Estimated Cost: ₹{currentServiceObj.cost}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
              {SERVICE_TYPES.map((st) => {
                const Icon = st.icon;
                const isSelected = selectedService === st.name;
                return (
                  <button
                    key={st.name}
                    type="button"
                    onClick={() => setSelectedService(st.name)}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 ring-1 ring-blue-600'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">₹{st.cost}</span>
                    </div>
                    <span className="text-xs font-bold mt-2">{st.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: Date, Time & Priority */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-blue-600" /> 3. Schedule Preferred Slot & Priority
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label="Preferred Date *"
                type="date"
                min={todayStr}
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                required
              />

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Time Slot *
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Priority Level
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 font-semibold"
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Standard</option>
                  <option value="High">High Priority</option>
                  <option value="Emergency">Emergency Intake</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 4: Complaint & Description */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-blue-600" /> 4. Issue Description / Complaint *
              </label>
              <span
                className={`text-[11px] font-mono ${
                  complaint.length >= 20 && complaint.length <= 1000
                    ? 'text-emerald-600 font-bold'
                    : 'text-amber-600'
                }`}
              >
                {complaint.length}/1000 chars (min 20)
              </span>
            </div>

            <textarea
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
              placeholder="Describe the issues, symptoms, abnormal noises, warning lights, or requested repair work in detail (min 20 characters)..."
              rows={3}
              className="w-full p-3 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 placeholder:text-slate-400"
              required
            />
          </div>

          {/* Section 5: Image Upload (Max 5, 2MB each) */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-blue-600" /> 5. Upload Vehicle Photos (Optional, max 5)
              </label>
              <span className="text-[11px] text-slate-400">{images.length}/5 uploaded</span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {images.map((img, i) => (
                <div key={i} className="relative group aspect-square rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
                  <img src={img} alt="Vehicle Upload" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity"
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </button>
                </div>
              ))}

              {images.length < 5 && (
                <label className="aspect-square rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-blue-500/50 bg-slate-50/50 dark:bg-slate-950/50 flex flex-col items-center justify-center cursor-pointer transition-colors text-slate-400 hover:text-blue-600">
                  <Upload className="w-4 h-4 mb-1" />
                  <span className="text-[10px] font-medium">Add Photo</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageUpload}
                    className="hidden"
                    multiple
                  />
                </label>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="text-xs text-slate-500">
              Estimated Total: <span className="font-bold text-slate-900 dark:text-slate-100">${currentServiceObj.cost}</span>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" type="button" onClick={onClose} disabled={submitting}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit" isLoading={submitting}>
                Confirm Booking
              </Button>
            </div>
          </div>
        </form>
      </div>

      <InlineAddVehicleModal
        isOpen={showInlineVehicleModal}
        onClose={() => setShowInlineVehicleModal(false)}
        onSuccess={(newVeh) => {
          fetchUserVehicles(newVeh.id || newVeh.vin || newVeh._id);
        }}
        defaultOwnerName={user?.name || ''}
      />
    </div>
  );
};
