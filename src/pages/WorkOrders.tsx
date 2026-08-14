import React, { useState, useEffect } from 'react';
import { Wrench, Plus, Search as SearchIcon, Filter, Clock, CheckCircle, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { bookingService } from '../services/bookingService';
import { BookingRecord, BookingStatus, PriorityLevel, ServiceCategory, BOOKING_STATUSES } from '../types';
import { BookServiceModal } from '../components/bookings/BookServiceModal';
import { BookingDetailsModal } from '../components/bookings/BookingDetailsModal';

export const WorkOrders: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);

  // New Booking Form state (Inline Modal)
  const [showInlineModal, setShowInlineModal] = useState(false);
  const [newCustomer, setNewCustomer] = useState(user?.name || '');
  const [newCustomerEmail, setNewCustomerEmail] = useState(user?.email || '');
  const [newCustomerPhone, setNewCustomerPhone] = useState(user?.phone || '5550192834');
  const [newLicensePlate, setNewLicensePlate] = useState('');
  const [newMake, setNewMake] = useState('Tesla');
  const [newModel, setNewModel] = useState('Model 3');
  const [newService, setNewService] = useState<ServiceCategory>('General Service');
  const [newComplaint, setNewComplaint] = useState('Routine service and safety inspection check requested.');
  const [newPriority, setNewPriority] = useState<PriorityLevel>('Medium');
  const [submitting, setSubmitting] = useState(false);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setErrorMessage('');
      const res = await bookingService.getAll();
      if (res.bookings) {
        setBookings(res.bookings);
      }
    } catch (err: any) {
      console.error('Failed to load bookings:', err);
      setErrorMessage(err.message || 'Failed to load service bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      b.bookingId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.vehicleDetails.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.vehicleDetails.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.vehicleDetails.licensePlate.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.serviceType.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusUpdate = async (bookingId: string, newStatus: BookingStatus) => {
    try {
      await bookingService.updateStatus({
        bookingId,
        status: newStatus,
        note: `Status updated to ${newStatus} from Service Booking page.`,
      });
      fetchBookings();
    } catch (err: any) {
      alert(err.message || 'Failed to update booking status.');
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLicensePlate.trim() || !newMake.trim() || !newModel.trim()) {
      alert('Vehicle details (License Plate, Make, Model) are required.');
      return;
    }
    if (newComplaint.trim().length < 20) {
      alert('Issue description must be at least 20 characters long.');
      return;
    }

    try {
      setSubmitting(true);
      const todayStr = new Date().toISOString().split('T')[0];
      await bookingService.create({
        customerName: newCustomer.trim() || user?.name || 'Customer',
        customerEmail: newCustomerEmail.trim() || user?.email || 'customer@autocare.com',
        customerPhone: newCustomerPhone.trim() || user?.phone || '5550192834',
        vehicleDetails: {
          licensePlate: newLicensePlate.trim().toUpperCase(),
          make: newMake.trim(),
          model: newModel.trim(),
          year: new Date().getFullYear(),
          vehicleType: 'Sedan',
        },
        serviceType: newService,
        preferredDate: todayStr,
        timeSlot: '09:00 AM - 11:00 AM',
        complaint: newComplaint.trim(),
        priority: newPriority,
      });

      setShowInlineModal(false);
      fetchBookings();
    } catch (err: any) {
      alert(err.message || 'Failed to create booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Service Booking & Dispatch
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track live service bookings, update workshop repair statuses, and manage dispatch queues
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsBookModalOpen(true)}>
            Book New Service
          </Button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <SearchIcon className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Booking ID, customer, vehicle, license plate, or service..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:border-blue-600"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="py-2 px-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none font-semibold text-slate-700 dark:text-slate-200"
            >
              <option value="All">All Statuses</option>
              {BOOKING_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold uppercase tracking-wider bg-slate-50/50 dark:bg-slate-800/40">
                  <th className="py-3.5 px-4">Booking ID</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Vehicle</th>
                  <th className="py-3.5 px-4">Service</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4 text-right">Estimate</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400">
                      Loading backend service bookings...
                    </td>
                  </tr>
                ) : filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400 italic">
                      No service bookings matching criteria found in database.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => (
                    <tr key={b.bookingId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3.5 px-4 font-bold font-mono text-blue-600 dark:text-blue-400">
                        {b.bookingId}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{b.customerName}</p>
                        <p className="text-[10px] text-slate-400">{b.customerPhone}</p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {b.vehicleDetails.make} {b.vehicleDetails.model}
                        </p>
                        <span className="font-mono text-[10px] text-slate-400 uppercase">
                          {b.vehicleDetails.licensePlate}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 dark:text-slate-200 font-medium max-w-xs truncate">
                        {b.serviceType}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={
                            b.status === 'Completed' || b.status === 'Ready For Pickup' || b.status === 'Ready For Billing'
                              ? 'success'
                              : b.status === 'In Progress'
                              ? 'primary'
                              : b.status === 'Inspection Started' || b.status === 'Inspection Completed'
                              ? 'warning'
                              : b.status === 'Cancelled' || b.status === 'Rejected'
                              ? 'danger'
                              : 'default'
                          }
                        >
                          {b.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                            b.priority === 'Emergency'
                              ? 'bg-red-50 text-red-600'
                              : b.priority === 'High'
                              ? 'bg-amber-50 text-amber-600'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {b.priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-emerald-600 dark:text-emerald-400">
                        ₹{b.estimatedCost}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {isAdmin ? (
                          <div className="flex items-center justify-end gap-1">
                            <select
                              value={b.status}
                              onChange={(e) => handleStatusUpdate(b.bookingId, e.target.value as any)}
                              className="text-[11px] font-semibold py-1 px-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded outline-none cursor-pointer text-slate-800 dark:text-slate-200"
                            >
                              {BOOKING_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedBooking(b);
                                setIsDetailModalOpen(true);
                              }}
                            >
                              Details
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedBooking(b);
                              setIsDetailModalOpen(true);
                            }}
                          >
                            View Details
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Book Service Modal */}
      <BookServiceModal
        isOpen={isBookModalOpen}
        onClose={() => setIsBookModalOpen(false)}
        onSuccess={() => {
          fetchBookings();
        }}
      />

      {/* Booking Details Modal */}
      <BookingDetailsModal
        booking={selectedBooking}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        onRefresh={() => {
          fetchBookings();
        }}
      />
    </div>
  );
};
