import React, { useState } from 'react';
import {
  X,
  Car,
  User as UserIcon,
  Phone,
  Mail,
  Calendar,
  Clock,
  Wrench,
  CheckCircle2,
  AlertCircle,
  Clock3,
  Shield,
  FileText,
  Plus,
  Send,
  CalendarDays,
  RotateCcw,
  Ban,
  Tag,
  DollarSign,
  ChevronRight,
  UserCheck,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { useAuth } from '../../context/AuthContext';
import { bookingService } from '../../services/bookingService';
import { BookingRecord, BookingStatus, PriorityLevel, BOOKING_STATUSES } from '../../types';

interface BookingDetailsModalProps {
  booking: BookingRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onRefresh: () => void;
}

const ALL_STATUSES = BOOKING_STATUSES;

export const BookingDetailsModal: React.FC<BookingDetailsModalProps> = ({
  booking,
  isOpen,
  onClose,
  onRefresh,
}) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  // Status Update State
  const [selectedStatus, setSelectedStatus] = useState<BookingStatus>('Approved');
  const [statusNote, setStatusNote] = useState('');
  const [assignedAdmin, setAssignedAdmin] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Internal Note State
  const [newNoteText, setNewNoteText] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  // Reschedule State
  const [showReschedule, setShowReschedule] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSlot, setRescheduleSlot] = useState('09:00 AM - 10:30 AM');
  const [rescheduleReason, setRescheduleReason] = useState('');
  const [rescheduling, setRescheduling] = useState(false);

  // Cancel State
  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  if (!isOpen || !booking) return null;

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    setActionSuccess('');
    try {
      setUpdatingStatus(true);
      await bookingService.updateStatus({
        bookingId: booking.bookingId,
        status: selectedStatus,
        note: statusNote || `Status updated to ${selectedStatus}`,
        assignedAdmin: assignedAdmin || booking.assignedAdmin,
      });
      setActionSuccess(`Status changed to ${selectedStatus} successfully.`);
      setStatusNote('');
      window.dispatchEvent(new CustomEvent('bookingStatusUpdated'));
      onRefresh();
    } catch (err: any) {
      setActionError(err.message || 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    setActionError('');
    try {
      setAddingNote(true);
      await bookingService.addInternalNote(booking.bookingId, newNoteText.trim());
      setNewNoteText('');
      setActionSuccess('Internal note recorded.');
      onRefresh();
    } catch (err: any) {
      setActionError(err.message || 'Failed to add internal note.');
    } finally {
      setAddingNote(false);
    }
  };

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    try {
      setRescheduling(true);
      await bookingService.reschedule({
        bookingId: booking.bookingId,
        preferredDate: rescheduleDate,
        timeSlot: rescheduleSlot,
        reason: rescheduleReason,
      });
      setActionSuccess('Service appointment rescheduled successfully.');
      setShowReschedule(false);
      onRefresh();
    } catch (err: any) {
      setActionError(err.message || 'Failed to reschedule.');
    } finally {
      setRescheduling(false);
    }
  };

  const handleCancelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    try {
      setCancelling(true);
      await bookingService.cancel({
        bookingId: booking.bookingId,
        reason: cancelReason,
      });
      setActionSuccess('Booking cancelled successfully.');
      setShowCancel(false);
      onRefresh();
    } catch (err: any) {
      setActionError(err.message || 'Failed to cancel.');
    } finally {
      setCancelling(false);
    }
  };

  const getPriorityBadgeVariant = (p: PriorityLevel) => {
    switch (p) {
      case 'Emergency':
        return 'danger';
      case 'High':
        return 'warning';
      case 'Medium':
        return 'info';
      default:
        return 'secondary';
    }
  };

  const getStatusBadgeVariant = (s: BookingStatus) => {
    switch (s) {
      case 'Completed':
      case 'Ready For Pickup':
      case 'Ready For Billing':
        return 'success';
      case 'Cancelled':
      case 'Rejected':
        return 'danger';
      case 'In Progress':
      case 'Inspection Started':
      case 'Inspection Completed':
        return 'warning';
      case 'Approved':
        return 'info';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-mono font-bold rounded-md">
              {booking.bookingId}
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                {booking.serviceType}
                <Badge variant={getStatusBadgeVariant(booking.status)}>{booking.status}</Badge>
                <Badge variant={getPriorityBadgeVariant(booking.priority)}>{booking.priority} Priority</Badge>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Booked for {booking.preferredDate} ({booking.timeSlot})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scroll Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {actionError && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-600 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{actionError}</span>
            </div>
          )}

          {actionSuccess && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{actionSuccess}</span>
            </div>
          )}

          {/* Top Info Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Customer Info Card */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <UserIcon className="w-3.5 h-3.5 text-blue-600" /> Customer Details
              </span>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{booking.customerName}</p>
              <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                <p className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> {booking.customerEmail}
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> {booking.customerPhone}
                </p>
              </div>
            </div>

            {/* Vehicle Info Card */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Car className="w-3.5 h-3.5 text-blue-600" /> Vehicle Information
              </span>
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {booking.vehicleDetails.year} {booking.vehicleDetails.make} {booking.vehicleDetails.model}
                </p>
                <span className="px-2 py-0.5 font-mono text-[11px] font-bold uppercase bg-blue-600/10 text-blue-600 rounded">
                  {booking.vehicleDetails.licensePlate}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Type: {booking.vehicleDetails.vehicleType || 'Sedan'} | Tech Assigned: {booking.assignedAdmin || 'Unassigned'}
              </p>
            </div>
          </div>

          {/* Issue Description / Complaint */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-blue-600" /> Issue Description & Complaint
            </span>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-100 dark:border-slate-850">
              "{booking.complaint}"
            </p>
          </div>

          {/* Uploaded Photos Gallery */}
          {booking.images && booking.images.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Attached Vehicle Photos ({booking.images.length})
              </span>
              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                {booking.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shrink-0 hover:ring-2 hover:ring-blue-600 transition-all"
                  >
                    <img src={img} alt="Vehicle Issue" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Service Lifecycle Vertical Animated Timeline */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Clock3 className="w-4 h-4 text-blue-600" /> Service Lifecycle Status Timeline
              </span>
              <span className="text-xs text-slate-500">
                Estimated Cost: <strong className="text-emerald-600 dark:text-emerald-400">₹{booking.estimatedCost}</strong>
              </span>
            </div>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              {booking.timeline && booking.timeline.length > 0 ? (
                booking.timeline.map((event, idx) => (
                  <div key={idx} className="relative group animate-in fade-in slide-in-from-left-2 duration-300">
                    {/* Status Dot */}
                    <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full border-2 border-white dark:border-slate-900 bg-blue-600 flex items-center justify-center text-white shadow-xs">
                      <CheckCircle2 className="w-3 h-3" />
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{event.status}</span>
                        <span className="text-[10px] text-slate-400 font-mono">• {event.updatedBy}</span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">{event.timestamp}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{event.description}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic">No timeline logs recorded yet.</p>
              )}
            </div>
          </div>

          {/* Admin Management Section */}
          {isAdmin && (
            <div className="p-5 rounded-2xl border border-blue-200 dark:border-blue-900/40 bg-blue-50/30 dark:bg-blue-950/10 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                <Shield className="w-4 h-4" /> Admin Workflow Control
              </span>

              {/* Status Update Form */}
              <form onSubmit={handleStatusUpdate} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Update Workflow Status
                  </label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value as BookingStatus)}
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 font-semibold"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Assigned Specialist / Tech
                  </label>
                  <input
                    type="text"
                    value={assignedAdmin}
                    onChange={(e) => setAssignedAdmin(e.target.value)}
                    placeholder="e.g. Master Tech James"
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="flex items-end">
                  <Button variant="primary" size="sm" type="submit" isLoading={updatingStatus} className="w-full">
                    Apply Status Update
                  </Button>
                </div>

                <div className="sm:col-span-3">
                  <input
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Timeline status update comment or technician note..."
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
              </form>

              {/* Internal Notes Module */}
              <div className="pt-3 border-t border-blue-100 dark:border-blue-900/30 space-y-3">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-blue-600" /> Internal Workshop Notes (Hidden from Customer)
                </span>

                {booking.internalNotes && booking.internalNotes.length > 0 && (
                  <div className="space-y-2">
                    {booking.internalNotes.map((note, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                          <span className="font-bold text-blue-600 dark:text-blue-400">{note.author}</span>
                          <span>{note.timestamp}</span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300">{note.note}</p>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Add internal inspection, parts ordering, or technician recommendation note..."
                    className="flex-1 px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                  <Button variant="outline" size="sm" type="submit" isLoading={addingNote} icon={Plus}>
                    Save Note
                  </Button>
                </form>
              </div>
            </div>
          )}

          {/* Quick Reschedule or Cancel Actions */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              {!['Completed', 'Cancelled', 'Rejected'].includes(booking.status) && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={RotateCcw}
                    onClick={() => {
                      setRescheduleDate(booking.preferredDate);
                      setRescheduleSlot(booking.timeSlot);
                      setShowReschedule(true);
                    }}
                  >
                    Reschedule Slot
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    icon={Ban}
                    onClick={() => setShowCancel(true)}
                  >
                    Cancel Booking
                  </Button>
                </>
              )}
            </div>

            <Button variant="outline" size="sm" onClick={onClose}>
              Close Details
            </Button>
          </div>
        </div>
      </div>

      {/* Lightbox Modal for Uploaded Image Preview */}
      {activeImage && (
        <div
          className="fixed inset-0 z-60 bg-slate-950/90 flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setActiveImage(null)}
        >
          <img src={activeImage} alt="Enlarged preview" className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl object-contain" />
        </div>
      )}

      {/* Reschedule Modal */}
      {showReschedule && (
        <div className="fixed inset-0 z-60 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-blue-600" /> Reschedule Appointment
            </h3>
            <form onSubmit={handleRescheduleSubmit} className="space-y-3">
              <Input
                label="New Date *"
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                required
              />
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  New Time Slot *
                </label>
                <select
                  value={rescheduleSlot}
                  onChange={(e) => setRescheduleSlot(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
                >
                  <option value="09:00 AM - 10:30 AM">09:00 AM - 10:30 AM</option>
                  <option value="11:00 AM - 12:30 PM">11:00 AM - 12:30 PM</option>
                  <option value="02:00 PM - 03:30 PM">02:00 PM - 03:30 PM</option>
                  <option value="04:00 PM - 05:30 PM">04:00 PM - 05:30 PM</option>
                </select>
              </div>
              <Input
                label="Reason for Rescheduling"
                value={rescheduleReason}
                onChange={(e) => setRescheduleReason(e.target.value)}
                placeholder="e.g. Work schedule change"
              />
              <div className="flex items-center justify-end gap-2 pt-2">
                <Button variant="outline" size="sm" type="button" onClick={() => setShowReschedule(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" isLoading={rescheduling}>
                  Confirm Reschedule
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {showCancel && (
        <div className="fixed inset-0 z-60 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
              <Ban className="w-5 h-5" /> Cancel Service Booking
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Are you sure you want to cancel booking <strong className="font-mono">{booking.bookingId}</strong>?
            </p>
            <form onSubmit={handleCancelSubmit} className="space-y-3">
              <Input
                label="Reason for Cancellation"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Plans changed / resolved issue"
              />
              <div className="flex items-center justify-end gap-2 pt-2">
                <Button variant="outline" size="sm" type="button" onClick={() => setShowCancel(false)}>
                  Go Back
                </Button>
                <Button variant="danger" size="sm" type="submit" isLoading={cancelling}>
                  Confirm Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
