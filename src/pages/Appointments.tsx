import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Plus,
  Search,
  Filter,
  Calendar as CalendarIcon,
  Table as TableIcon,
  Grid as GridIcon,
  Download,
  FileSpreadsheet,
  Clock,
  CheckCircle2,
  AlertCircle,
  Car,
  User,
  Phone,
  ShieldCheck,
  RotateCcw,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Eye,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { bookingService } from '../services/bookingService';
import { BookingRecord, BookingStatus, PriorityLevel, ServiceCategory, BOOKING_STATUSES } from '../types';
import { BookServiceModal } from '../components/bookings/BookServiceModal';
import { BookingDetailsModal } from '../components/bookings/BookingDetailsModal';
import { AppointmentCalendar } from '../components/bookings/AppointmentCalendar';

export const Appointments: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Modals state
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // View state
  const [viewMode, setViewMode] = useState<'table' | 'cards' | 'calendar'>('table');

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [serviceFilter, setServiceFilter] = useState<string>('All');
  const [brandFilter, setBrandFilter] = useState<string>('All');

  // Sorting
  const [sortBy, setSortBy] = useState<'date' | 'priority' | 'status' | 'cost'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Selection & Pagination
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await bookingService.getAll();
      if (res.bookings) {
        setBookings(res.bookings);
      }
    } catch (err) {
      console.error('Failed to load bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filter & Search Logic
  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      b.bookingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customerPhone.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.vehicleDetails.licensePlate.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.vehicleDetails.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.serviceType.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
    const matchesPriority = priorityFilter === 'All' || b.priority === priorityFilter;
    const matchesService = serviceFilter === 'All' || b.serviceType === serviceFilter;
    const matchesBrand = brandFilter === 'All' || b.vehicleDetails.make.toLowerCase() === brandFilter.toLowerCase();

    return matchesSearch && matchesStatus && matchesPriority && matchesService && matchesBrand;
  });

  // Sort Logic
  const sortedBookings = [...filteredBookings].sort((a, b) => {
    if (sortBy === 'date') {
      const dateA = a.preferredDate || '';
      const dateB = b.preferredDate || '';
      return sortOrder === 'desc' ? dateB.localeCompare(dateA) : dateA.localeCompare(dateB);
    }
    if (sortBy === 'cost') {
      return sortOrder === 'desc' ? b.estimatedCost - a.estimatedCost : a.estimatedCost - b.estimatedCost;
    }
    if (sortBy === 'priority') {
      const pMap = { Emergency: 4, High: 3, Medium: 2, Low: 1 };
      const pA = pMap[a.priority] || 0;
      const pB = pMap[b.priority] || 0;
      return sortOrder === 'desc' ? pB - pA : pA - pB;
    }
    return 0;
  });

  // Pagination Logic
  const totalPages = Math.ceil(sortedBookings.length / itemsPerPage) || 1;
  const paginatedBookings = sortedBookings.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(paginatedBookings.map((b) => b.bookingId));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleExportCSV = () => {
    const headers = ['Booking ID', 'Customer Name', 'Vehicle', 'License Plate', 'Service Type', 'Date', 'Time Slot', 'Status', 'Priority', 'Cost'];
    const rows = sortedBookings.map((b) => [
      b.bookingId,
      b.customerName,
      `${b.vehicleDetails.year} ${b.vehicleDetails.make} ${b.vehicleDetails.model}`,
      b.vehicleDetails.licensePlate,
      b.serviceType,
      b.preferredDate,
      b.timeSlot,
      b.status,
      b.priority,
      `₹${b.estimatedCost}`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Service_Bookings_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    window.print();
  };

  const getPriorityBadge = (p: PriorityLevel) => {
    switch (p) {
      case 'Emergency':
        return <Badge variant="danger">Emergency</Badge>;
      case 'High':
        return <Badge variant="warning">High</Badge>;
      case 'Medium':
        return <Badge variant="info">Medium</Badge>;
      default:
        return <Badge variant="secondary">Low</Badge>;
    }
  };

  const getStatusBadge = (s: BookingStatus) => {
    switch (s) {
      case 'Completed':
      case 'Ready For Pickup':
      case 'Ready For Billing':
        return <Badge variant="success">{s}</Badge>;
      case 'Cancelled':
      case 'Rejected':
        return <Badge variant="danger">{s}</Badge>;
      case 'In Progress':
      case 'Inspection Started':
      case 'Inspection Completed':
        return <Badge variant="warning">{s}</Badge>;
      case 'Approved':
        return <Badge variant="info">{s}</Badge>;
      default:
        return <Badge variant="secondary">{s}</Badge>;
    }
  };

  // Metrics summary calculations
  const totalCount = bookings.length;
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const activeRepairCount = bookings.filter((b) => ['Inspection Started', 'Inspection Completed', 'In Progress'].includes(b.status)).length;
  const completedCount = bookings.filter((b) => b.status === 'Completed').length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-600/10 text-blue-600 dark:bg-blue-950 dark:text-blue-400 border border-blue-500/20">
              Module Phase 4
            </span>
            <span className="text-xs text-slate-400">• Enterprise Service Engine</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-1">
            Service Booking & Lifecycle Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage customer appointments, workshop drop-offs, priority queues, and real-time repair status logs
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" icon={Download} onClick={handleExportCSV}>
            Export CSV
          </Button>
          <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsBookModalOpen(true)}>
            Book New Service
          </Button>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Bookings</p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">{totalCount}</p>
            </div>
            <div className="p-3 bg-blue-600/10 text-blue-600 rounded-xl">
              <Wrench className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Approval</p>
              <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">{pendingCount}</p>
            </div>
            <div className="p-3 bg-amber-600/10 text-amber-600 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Workshop</p>
              <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-0.5">{activeRepairCount}</p>
            </div>
            <div className="p-3 bg-blue-600/10 text-blue-600 rounded-xl">
              <Car className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Completed Work</p>
              <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">{completedCount}</p>
            </div>
            <div className="p-3 bg-emerald-600/10 text-emerald-600 rounded-xl">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Control Bar: Search, Filters & View Toggle */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by Booking ID, Customer Name, Phone, Email, License Plate..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl shrink-0">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'table' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" /> Table
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'cards' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              <GridIcon className="w-3.5 h-3.5" /> Cards
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'calendar' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" /> Calendar View
            </button>
          </div>
        </div>

        {/* Filter Selectors Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Status Filter</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200"
            >
              <option value="All">All Statuses</option>
              {BOOKING_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Priority Filter</label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200"
            >
              <option value="All">All Priorities</option>
              <option value="Emergency">Emergency</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Service Type</label>
            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200"
            >
              <option value="All">All Services</option>
              <option value="General Service">General Service</option>
              <option value="Oil Change">Oil Change</option>
              <option value="Brake Service">Brake Service</option>
              <option value="Wheel Alignment">Wheel Alignment</option>
              <option value="Engine Repair">Engine Repair</option>
              <option value="AC Service">AC Service</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Vehicle Brand</label>
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200"
            >
              <option value="All">All Makes</option>
              <option value="Tesla">Tesla</option>
              <option value="BMW">BMW</option>
              <option value="Porsche">Porsche</option>
              <option value="Audi">Audi</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main View Display */}
      {viewMode === 'calendar' ? (
        <AppointmentCalendar
          bookings={sortedBookings}
          onSelectBooking={(b) => {
            setSelectedBooking(b);
            setIsDetailModalOpen(true);
          }}
        />
      ) : viewMode === 'cards' ? (
        /* Card Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedBookings.map((b) => (
            <Card
              key={b.bookingId}
              hoverEffect
              className="cursor-pointer"
              onClick={() => {
                setSelectedBooking(b);
                setIsDetailModalOpen(true);
              }}
            >
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded border border-blue-500/20">
                    {b.bookingId}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {getPriorityBadge(b.priority)}
                    {getStatusBadge(b.status)}
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{b.serviceType}</h3>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                    <Car className="w-3.5 h-3.5 text-blue-600" />
                    {b.vehicleDetails.year} {b.vehicleDetails.make} {b.vehicleDetails.model} ({b.vehicleDetails.licensePlate})
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs space-y-1">
                  <p className="text-slate-600 dark:text-slate-400 flex items-center justify-between">
                    <span>
                      <strong className="text-slate-800 dark:text-slate-200">Customer:</strong> {b.customerName}
                    </span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{b.estimatedCost}</span>
                  </p>
                  <p className="text-slate-500 flex items-center gap-1.5 font-mono text-[11px]">
                    <Clock className="w-3.5 h-3.5 text-blue-600" /> {b.preferredDate} ({b.timeSlot})
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        /* Enterprise Table View */
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200 dark:border-slate-800 sticky top-0">
                <tr>
                  <th className="p-3 w-8">
                    <input
                      type="checkbox"
                      onChange={handleSelectAll}
                      checked={selectedIds.length > 0 && selectedIds.length === paginatedBookings.length}
                      className="rounded border-slate-300 dark:border-slate-700 text-blue-600"
                    />
                  </th>
                  <th className="p-3">Booking ID</th>
                  <th className="p-3">Customer & Contact</th>
                  <th className="p-3">Vehicle Details</th>
                  <th className="p-3">Service Category</th>
                  <th className="p-3">Scheduled Slot</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Est. Cost</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {paginatedBookings.map((b) => {
                  const isSelected = selectedIds.includes(b.bookingId);
                  return (
                    <tr
                      key={b.bookingId}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                        isSelected ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                      }`}
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectRow(b.bookingId)}
                          className="rounded border-slate-300 dark:border-slate-700 text-blue-600"
                        />
                      </td>

                      <td className="p-3 font-mono font-bold text-blue-600 dark:text-blue-400">
                        {b.bookingId}
                      </td>

                      <td className="p-3">
                        <p className="font-bold text-slate-900 dark:text-slate-100">{b.customerName}</p>
                        <p className="text-[11px] text-slate-400">{b.customerPhone}</p>
                      </td>

                      <td className="p-3">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {b.vehicleDetails.make} {b.vehicleDetails.model}
                        </p>
                        <span className="font-mono text-[10px] text-slate-400 uppercase font-bold">
                          {b.vehicleDetails.licensePlate}
                        </span>
                      </td>

                      <td className="p-3 font-medium text-slate-800 dark:text-slate-200">
                        {b.serviceType}
                      </td>

                      <td className="p-3">
                        <p className="font-mono text-slate-900 dark:text-slate-100">{b.preferredDate}</p>
                        <p className="text-[10px] text-slate-400">{b.timeSlot.split(' - ')[0]}</p>
                      </td>

                      <td className="p-3">{getPriorityBadge(b.priority)}</td>

                      <td className="p-3">{getStatusBadge(b.status)}</td>

                      <td className="p-3 text-right font-bold font-mono text-emerald-600 dark:text-emerald-400">
                        ₹{b.estimatedCost}
                      </td>

                      <td className="p-3 text-center">
                        <button
                          onClick={() => {
                            setSelectedBooking(b);
                            setIsDetailModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {paginatedBookings.length === 0 && (
                  <tr>
                    <td colSpan={10} className="p-8 text-center text-slate-400 italic">
                      No service appointments matching criteria found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Pagination Footer */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs bg-slate-50/50 dark:bg-slate-950/50">
            <span className="text-slate-500">
              Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
              {Math.min(currentPage * itemsPerPage, sortedBookings.length)} of {sortedBookings.length} bookings
            </span>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-slate-700 dark:text-slate-300 font-bold px-2">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Book Service Modal */}
      <BookServiceModal
        isOpen={isBookModalOpen}
        onClose={() => setIsBookModalOpen(false)}
        onSuccess={() => {
          fetchBookings();
        }}
      />

      {/* Booking Details Drawer / Modal */}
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
