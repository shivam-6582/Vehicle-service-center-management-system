import React, { useState, useEffect } from 'react';
import {
  Users,
  Search as SearchIcon,
  Mail,
  Phone,
  Car,
  Shield,
  Plus,
  Download,
  FileSpreadsheet,
  FileText,
  Eye,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  Calendar,
  AlertTriangle,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input, validateEmail } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { ImageUploader } from '../components/ui/ImageUploader';
import { CustomerRecord, VehicleRecord } from '../types';
import { ApiClient } from '../services/api';

const INITIAL_CUSTOMERS: CustomerRecord[] = [
  {
    id: 'c1',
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
    id: 'c2',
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
    id: 'c3',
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
    id: 'c4',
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
];

export const Customers: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [customers, setCustomers] = useState<CustomerRecord[]>(INITIAL_CUSTOMERS);
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Search & Filter
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'name' | 'spent' | 'joined' | 'vehicles'>('joined');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals state
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerRecord | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<CustomerRecord | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<CustomerRecord | null>(null);
  const [activeTab, setActiveTab] = useState<'details' | 'vehicles' | 'history'>('details');

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formGender, setFormGender] = useState<'Male' | 'Female' | 'Other' | 'Prefer not to say'>('Male');
  const [formDob, setFormDob] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formState, setFormState] = useState('');
  const [formPostalCode, setFormPostalCode] = useState('');
  const [formStatus, setFormStatus] = useState<'Active VIP' | 'Regular Customer' | 'Pending' | 'Inactive'>('Regular Customer');
  const [formAvatar, setFormAvatar] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    fetchCustomersAndVehicles();
  }, []);

  const fetchCustomersAndVehicles = async () => {
    setIsLoading(true);
    try {
      const resC = await ApiClient.get<{ success: boolean; customers: CustomerRecord[] }>('/customers');
      if (resC.customers && resC.customers.length > 0) {
        setCustomers(resC.customers);
      }

      const resV = await ApiClient.get<{ success: boolean; vehicles: VehicleRecord[] }>('/vehicles');
      if (resV.vehicles) {
        setVehicles(resV.vehicles);
      }
    } catch (err) {
      // Graceful fallback to initial mock list
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingCustomer(null);
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormGender('Male');
    setFormDob('');
    setFormAddress('');
    setFormCity('');
    setFormState('');
    setFormPostalCode('');
    setFormStatus('Regular Customer');
    setFormAvatar('');
    setFormError(null);
    setShowAddEditModal(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (customer: CustomerRecord) => {
    setEditingCustomer(customer);
    setFormName(customer.name);
    setFormEmail(customer.email);
    setFormPhone(customer.phone);
    setFormGender(customer.gender || 'Prefer not to say');
    setFormDob(customer.dob || '');
    setFormAddress(customer.address);
    setFormCity(customer.city);
    setFormState(customer.state);
    setFormPostalCode(customer.postalCode);
    setFormStatus(customer.status);
    setFormAvatar(customer.avatar || '');
    setFormError(null);
    setShowAddEditModal(true);
  };

  // Submit Add / Edit
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validation 1: Name
    if (!formName || formName.trim().length < 3) {
      setFormError('Name must be at least 3 characters long.');
      return;
    }
    if (!/^[A-Za-z\s]+$/.test(formName.trim())) {
      setFormError('Name can only contain letters and spaces.');
      return;
    }

    // Validation 2: Phone 10-digit
    const digitsOnly = formPhone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      setFormError('Phone number must contain at least 10 digits.');
      return;
    }

    // Validation 3: Email
    if (!validateEmail(formEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    // Validation 4: Address
    if (!formAddress.trim() || !formCity.trim() || !formState.trim() || !formPostalCode.trim()) {
      setFormError('Street Address, City, State, and Postal Code are required.');
      return;
    }

    const payload = {
      name: formName.trim(),
      email: formEmail.trim(),
      phone: formPhone,
      gender: formGender,
      dob: formDob,
      address: formAddress.trim(),
      city: formCity.trim(),
      state: formState.trim(),
      country: 'United States',
      postalCode: formPostalCode.trim(),
      status: formStatus,
      avatar: formAvatar,
    };

    try {
      if (editingCustomer) {
        await ApiClient.put(`/customers/${editingCustomer.id || editingCustomer.customerId}`, payload);
        setCustomers((prev) =>
          prev.map((c) =>
            c.id === editingCustomer.id || c.customerId === editingCustomer.customerId
              ? { ...c, ...payload }
              : c
          )
        );
        showToast('Customer record updated successfully.');
      } else {
        const res = await ApiClient.post<{ success: boolean; customer: CustomerRecord }>('/customers', payload);
        const newRecord = res.customer || {
          id: String(Date.now()),
          customerId: `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
          ...payload,
          joinedDate: new Date().toISOString().split('T')[0],
          totalVehicles: 0,
          totalSpent: 0,
        };
        setCustomers((prev) => [newRecord, ...prev]);
        showToast('New customer registered successfully.');
      }
      setShowAddEditModal(false);
    } catch (err: any) {
      setFormError(err.message || 'Operation failed. Please try again.');
    }
  };

  // Confirm Delete
  const handleDeleteConfirm = async () => {
    if (!deletingCustomer) return;
    try {
      await ApiClient.delete(`/customers/${deletingCustomer.id || deletingCustomer.customerId}`);
      setCustomers((prev) => prev.filter((c) => c.customerId !== deletingCustomer.customerId));
      showToast('Customer record deleted.');
    } catch (err) {
      setCustomers((prev) => prev.filter((c) => c.customerId !== deletingCustomer.customerId));
      showToast('Customer record deleted.');
    } finally {
      setDeletingCustomer(null);
    }
  };

  // Export CSV
  const exportCSV = () => {
    const headers = ['Customer ID', 'Full Name', 'Email', 'Phone', 'Address', 'City', 'Status', 'Vehicles', 'Spent'];
    const rows = customers.map((c) => [
      c.customerId,
      `"${c.name}"`,
      c.email,
      `"${c.phone}"`,
      `"${c.address}"`,
      c.city,
      c.status,
      c.totalVehicles,
      `₹${c.totalSpent}`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `AutoCare_Customers_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported customer records to CSV.');
  };

  // Export PDF (Simulated download trigger)
  const exportPDF = () => {
    window.print();
  };

  // Filtering & Sorting
  const filteredCustomers = customers
    .filter((c) => {
      // Role protection: Customer only sees their own profile
      if (!isAdmin && user?.email && c.email.toLowerCase() !== user.email.toLowerCase()) {
        return false;
      }

      const q = search.toLowerCase();
      const matchesSearch =
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.customerId.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q);

      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'spent') return b.totalSpent - a.totalSpent;
      if (sortBy === 'vehicles') return b.totalVehicles - a.totalVehicles;
      return new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime();
    });

  // Pagination calculations
  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage) || 1;
  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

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

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#D4D4CE] shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#287094] text-white flex items-center justify-center shadow-md">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#023246] tracking-tight">
                Customer Directory & Accounts
              </h1>
              <p className="text-xs font-semibold text-[#287094]">
                Manage verified vehicle owners, address profiles, and service account tier metrics
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" icon={FileSpreadsheet} onClick={exportCSV}>
            Export CSV
          </Button>
          <Button variant="outline" size="sm" icon={FileText} onClick={exportPDF}>
            Print / PDF
          </Button>
          {isAdmin && (
            <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenAdd}>
              New Customer
            </Button>
          )}
        </div>
      </div>

      {/* Search, Filter & Sort Controls */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <SearchIcon className="absolute left-3.5 top-3 w-4 h-4 text-[#287094]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customers by name, email, phone number, city, or Customer ID..."
                className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl outline-none focus:border-[#287094] text-[#023246] placeholder:text-[#287094]/60 font-medium"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="py-2.5 px-3 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] font-bold outline-none cursor-pointer"
              >
                <option value="All">All Tiers / Statuses</option>
                <option value="Active VIP">Active VIP</option>
                <option value="Regular Customer">Regular Customer</option>
                <option value="Pending">Pending</option>
                <option value="Inactive">Inactive</option>
              </select>

              {/* Sort By */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="py-2.5 px-3 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] font-bold outline-none cursor-pointer"
              >
                <option value="joined">Sort by Joined Date</option>
                <option value="name">Sort by Name</option>
                <option value="spent">Sort by Lifetime Spent</option>
                <option value="vehicles">Sort by Vehicles</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enterprise Customer Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F6F6F6] border-b border-[#D4D4CE] sticky top-0 z-10 text-[#023246]">
                <tr>
                  <th className="py-4 px-5 font-extrabold uppercase tracking-wider">Customer</th>
                  <th className="py-4 px-5 font-extrabold uppercase tracking-wider">Contact Info</th>
                  <th className="py-4 px-5 font-extrabold uppercase tracking-wider">Location</th>
                  <th className="py-4 px-5 font-extrabold uppercase tracking-wider">Vehicles</th>
                  <th className="py-4 px-5 font-extrabold uppercase tracking-wider">Lifetime Spent</th>
                  <th className="py-4 px-5 font-extrabold uppercase tracking-wider">Account Tier</th>
                  <th className="py-4 px-5 font-extrabold uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D4D4CE]/60">
                {paginatedCustomers.length > 0 ? (
                  paginatedCustomers.map((customer) => (
                    <tr
                      key={customer.customerId}
                      className="hover:bg-[#F6F6F6]/80 transition-colors group"
                    >
                      {/* Name & Avatar */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              customer.avatar ||
                              `https://api.dicebear.com/7.x/avataaars/svg?seed=${customer.email}`
                            }
                            alt={customer.name}
                            className="w-10 h-10 rounded-xl border border-[#D4D4CE] object-cover bg-[#F6F6F6]"
                          />
                          <div>
                            <span className="font-extrabold text-[#023246] block text-sm">
                              {customer.name}
                            </span>
                            <span className="text-[10px] font-mono font-bold text-[#287094]">
                              {customer.customerId}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="py-3.5 px-5 space-y-0.5">
                        <div className="flex items-center gap-1.5 text-[#023246] font-semibold">
                          <Mail className="w-3.5 h-3.5 text-[#287094]" />
                          <span>{customer.email}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[#287094] font-medium">
                          <Phone className="w-3.5 h-3.5 text-[#287094]" />
                          <span>{customer.phone}</span>
                        </div>
                      </td>

                      {/* Location */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-1 text-[#023246] font-semibold">
                          <MapPin className="w-3.5 h-3.5 text-[#287094]" />
                          <span>
                            {customer.city}, {customer.state}
                          </span>
                        </div>
                        <span className="text-[10px] text-[#287094] font-medium block pl-4">
                          {customer.postalCode}
                        </span>
                      </td>

                      {/* Vehicles */}
                      <td className="py-3.5 px-5">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#F6F6F6] border border-[#D4D4CE] font-bold text-[#023246]">
                          <Car className="w-3.5 h-3.5 text-[#287094]" />
                          <span>{customer.totalVehicles} Registered</span>
                        </div>
                      </td>

                      {/* Lifetime Spent */}
                      <td className="py-3.5 px-5 font-extrabold text-[#023246] text-sm">
                        ₹{customer.totalSpent.toLocaleString('en-IN')}
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-5">
                        <Badge
                          variant={
                            customer.status === 'Active VIP'
                              ? 'primary'
                              : customer.status === 'Regular Customer'
                              ? 'success'
                              : 'warning'
                          }
                        >
                          {customer.status}
                        </Badge>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="xs"
                            icon={Eye}
                            onClick={() => setViewingCustomer(customer)}
                            title="View Detailed Profile"
                          />
                          {isAdmin && (
                            <>
                              <Button
                                variant="ghost"
                                size="xs"
                                icon={Edit2}
                                onClick={() => handleOpenEdit(customer)}
                                title="Edit Customer"
                              />
                              <Button
                                variant="ghost"
                                size="xs"
                                icon={Trash2}
                                className="text-red-600 hover:bg-red-50"
                                onClick={() => setDeletingCustomer(customer)}
                                title="Delete Customer"
                              />
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-[#287094]">
                      <div className="flex flex-col items-center gap-2">
                        <UserCheck className="w-10 h-10 text-[#D4D4CE]" />
                        <p className="text-sm font-bold text-[#023246]">No matching customers found.</p>
                        <p className="text-xs">Try adjusting your search criteria or filter settings.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="p-4 border-t border-[#D4D4CE] flex items-center justify-between text-xs text-[#287094] font-semibold bg-white">
            <span>
              Showing {paginatedCustomers.length} of {filteredCustomers.length} Customer Records
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="xs"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                icon={ChevronLeft}
              >
                Previous
              </Button>
              <span className="font-extrabold text-[#023246]">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="xs"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                icon={ChevronRight}
                iconPosition="right"
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* VIEW CUSTOMER PROFILE MODAL */}
      {viewingCustomer && (
        <Modal
          isOpen={!!viewingCustomer}
          onClose={() => setViewingCustomer(null)}
          title={`Customer Profile: ${viewingCustomer.name}`}
          maxWidth="xl"
        >
          <div className="space-y-6">
            {/* Header Card */}
            <div className="p-5 bg-[#F6F6F6] rounded-2xl border border-[#D4D4CE] flex flex-col sm:flex-row items-center gap-4">
              <img
                src={
                  viewingCustomer.avatar ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${viewingCustomer.email}`
                }
                alt={viewingCustomer.name}
                className="w-16 h-16 rounded-2xl border-2 border-[#287094] object-cover bg-white shadow-xs"
              />
              <div className="text-center sm:text-left flex-1 space-y-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h3 className="text-xl font-extrabold text-[#023246]">{viewingCustomer.name}</h3>
                  <Badge variant="primary">{viewingCustomer.status}</Badge>
                </div>
                <p className="text-xs font-semibold text-[#287094] flex items-center justify-center sm:justify-start gap-2">
                  <span>ID: {viewingCustomer.customerId}</span> • <span>Member since {viewingCustomer.joinedDate}</span>
                </p>
              </div>

              <div className="text-center sm:text-right border-t sm:border-t-0 sm:border-l border-[#D4D4CE] pt-3 sm:pt-0 sm:pl-4">
                <span className="text-[10px] font-bold text-[#287094] uppercase tracking-wider block">
                  Lifetime Service Value
                </span>
                <span className="text-2xl font-extrabold text-[#023246]">
                  ₹{viewingCustomer.totalSpent.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Tab navigation inside detail modal */}
            <div className="flex border-b border-[#D4D4CE] gap-6 text-xs font-bold">
              <button
                onClick={() => setActiveTab('details')}
                className={`pb-2.5 border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'details'
                    ? 'border-[#287094] text-[#023246]'
                    : 'border-transparent text-[#287094]/70 hover:text-[#023246]'
                }`}
              >
                Personal Details
              </button>
              <button
                onClick={() => setActiveTab('vehicles')}
                className={`pb-2.5 border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'vehicles'
                    ? 'border-[#287094] text-[#023246]'
                    : 'border-transparent text-[#287094]/70 hover:text-[#023246]'
                }`}
              >
                Registered Vehicles ({vehicles.filter((v) => v.ownerName === viewingCustomer.name).length})
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`pb-2.5 border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'history'
                    ? 'border-[#287094] text-[#023246]'
                    : 'border-transparent text-[#287094]/70 hover:text-[#023246]'
                }`}
              >
                Service History
              </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'details' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-white rounded-2xl border border-[#D4D4CE] space-y-2">
                  <h4 className="font-extrabold text-[#023246] uppercase tracking-wider text-[11px]">
                    Contact Information
                  </h4>
                  <p className="text-[#023246] font-semibold flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#287094]" /> {viewingCustomer.email}
                  </p>
                  <p className="text-[#023246] font-semibold flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#287094]" /> {viewingCustomer.phone}
                  </p>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-[#D4D4CE] space-y-2">
                  <h4 className="font-extrabold text-[#023246] uppercase tracking-wider text-[11px]">
                    Physical Address
                  </h4>
                  <p className="text-[#023246] font-semibold flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#287094] mt-0.5" />
                    <span>
                      {viewingCustomer.address}, {viewingCustomer.city}, {viewingCustomer.state}{' '}
                      {viewingCustomer.postalCode}, {viewingCustomer.country}
                    </span>
                  </p>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-[#D4D4CE] space-y-2 sm:col-span-2">
                  <h4 className="font-extrabold text-[#023246] uppercase tracking-wider text-[11px]">
                    Personal Demographics
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-xs font-medium">
                    <div>
                      <span className="text-[#287094] block">Gender Identity</span>
                      <span className="font-bold text-[#023246]">{viewingCustomer.gender || 'Not Specified'}</span>
                    </div>
                    <div>
                      <span className="text-[#287094] block">Date of Birth</span>
                      <span className="font-bold text-[#023246]">{viewingCustomer.dob || 'Not Specified'}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'vehicles' && (
              <div className="space-y-3">
                {vehicles.filter((v) => v.ownerName === viewingCustomer.name).length > 0 ? (
                  vehicles
                    .filter((v) => v.ownerName === viewingCustomer.name)
                    .map((veh) => (
                      <div
                        key={veh.vin}
                        className="p-4 rounded-2xl bg-[#F6F6F6] border border-[#D4D4CE] flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-white border border-[#D4D4CE] flex items-center justify-center text-[#287094]">
                            <Car className="w-5 h-5" />
                          </div>
                          <div>
                            <h5 className="font-extrabold text-[#023246]">
                              {veh.year} {veh.make} {veh.model}
                            </h5>
                            <p className="text-[10px] font-mono font-bold text-[#287094]">
                              PLATE: {veh.licensePlate} • VIN: {veh.vin}
                            </p>
                          </div>
                        </div>
                        <Badge variant="primary">{veh.status}</Badge>
                      </div>
                    ))
                ) : (
                  <p className="text-xs text-[#287094] text-center py-6 font-semibold">
                    No vehicles registered for this customer yet.
                  </p>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div className="p-4 bg-[#F6F6F6] rounded-2xl border border-[#D4D4CE] text-xs space-y-3">
                <div className="flex items-center gap-2 text-[#023246] font-bold">
                  <Clock className="w-4 h-4 text-[#287094]" />
                  <span>Recent Work Orders & Maintenance History</span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-[#D4D4CE] flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[#023246]">Full Synthetic Oil Change & Filter Replacement</p>
                    <p className="text-[10px] text-[#287094]">Completed on 2026-07-20 • Invoice #INV-2026-88</p>
                  </div>
                  <span className="font-extrabold text-[#023246]">₹185.00</span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end pt-2">
              <Button variant="outline" size="sm" onClick={() => setViewingCustomer(null)}>
                Close Profile
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* ADD / EDIT CUSTOMER MODAL */}
      {showAddEditModal && (
        <Modal
          isOpen={showAddEditModal}
          onClose={() => setShowAddEditModal(false)}
          title={editingCustomer ? 'Edit Customer Record' : 'Register New Customer Account'}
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
                label="Full Legal Name"
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Alexander Vance"
                required
              />

              <Input
                label="Email Address"
                type="email"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                placeholder="alex@autocare.com"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Phone Number (10+ digits)"
                type="tel"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                placeholder="e.g. +1 555 019 2834"
                required
              />

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#023246] mb-1.5">
                  Gender Identity
                </label>
                <select
                  value={formGender}
                  onChange={(e) => setFormGender(e.target.value as any)}
                  className="w-full py-2.5 px-3 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] font-bold outline-none cursor-pointer"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Date of Birth"
                type="date"
                value={formDob}
                onChange={(e) => setFormDob(e.target.value)}
              />

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#023246] mb-1.5">
                  Account Status Tier
                </label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as any)}
                  className="w-full py-2.5 px-3 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] font-bold outline-none cursor-pointer"
                >
                  <option value="Regular Customer">Regular Customer</option>
                  <option value="Active VIP">Active VIP</option>
                  <option value="Pending">Pending</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <Input
              label="Street Address"
              type="text"
              value={formAddress}
              onChange={(e) => setFormAddress(e.target.value)}
              placeholder="e.g. 100 Enterprise Way, Suite 30"
              required
            />

            <div className="grid grid-cols-3 gap-3">
              <Input
                label="City"
                type="text"
                value={formCity}
                onChange={(e) => setFormCity(e.target.value)}
                placeholder="e.g. Chicago"
                required
              />
              <Input
                label="State"
                type="text"
                value={formState}
                onChange={(e) => setFormState(e.target.value)}
                placeholder="e.g. IL"
                required
              />
              <Input
                label="Postal Code"
                type="text"
                value={formPostalCode}
                onChange={(e) => setFormPostalCode(e.target.value)}
                placeholder="e.g. 60601"
                required
              />
            </div>

            {/* Profile Photo Uploader */}
            <ImageUploader
              value={formAvatar}
              onChange={(img) => setFormAvatar(img)}
              label="Customer Profile Photo (Max 2MB)"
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

              <Button type="submit" variant="primary" size="sm" icon={UserCheck}>
                {editingCustomer ? 'Update Customer' : 'Save Customer Record'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingCustomer && (
        <Modal
          isOpen={!!deletingCustomer}
          onClose={() => setDeletingCustomer(null)}
          title="Confirm Record Deletion"
          maxWidth="sm"
        >
          <div className="space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 border border-red-200 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#023246]">
                Delete account for {deletingCustomer.name}?
              </p>
              <p className="text-xs text-[#287094] mt-1">
                This action is permanent and cannot be undone. Customer ID: {deletingCustomer.customerId}
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <Button variant="outline" size="sm" onClick={() => setDeletingCustomer(null)}>
                Cancel
              </Button>
              <Button variant="danger" size="sm" icon={Trash2} onClick={handleDeleteConfirm}>
                Permanently Delete
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
