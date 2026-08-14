import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Wrench,
  Car,
  Clock,
  DollarSign,
  TrendingUp,
  Plus,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  AlertTriangle,
  Users,
  Bell,
  CreditCard,
  Package,
  Activity,
  Server,
  Database,
  ArrowRight,
  FileText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useNavigate } from 'react-router-dom';
import { ApiClient } from '../services/api';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'Admin';

  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res: any = await ApiClient.get('/dashboard/stats');
        setDashboardData(res);
      } catch (err) {
        console.error('Failed to load dashboard stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const metrics = isAdmin
    ? [
        { title: 'Total Revenue', value: dashboardData?.stats?.monthlyRevenue || '₹84,250', change: '+14.2%', isPositive: true, icon: DollarSign, label: 'Monthly billing' },
        { title: 'Active Work Orders', value: dashboardData?.stats?.activeOrders || '28', change: '+4 jobs', isPositive: true, icon: Wrench, label: 'In shop today' },
        { title: 'Vehicles In Service', value: dashboardData?.stats?.vehiclesInService || '18', change: '80% Bay Capacity', isPositive: true, icon: Car, label: 'Active diagnostic' },
        { title: 'Registered Customers', value: dashboardData?.stats?.totalCustomers || '412', change: '+18 this month', isPositive: true, icon: Users, label: 'Customer accounts' },
      ]
    : [
        { title: 'My Active Services', value: '1 In Progress', change: 'Estimated today 4:00 PM', isPositive: true, icon: Wrench, label: 'Order #WO-8023' },
        { title: 'My Registered Vehicles', value: '2 Vehicles', change: 'BMW M3 & Tesla Model 3', isPositive: true, icon: Car, label: 'Active garage' },
        { title: 'Upcoming Appointment', value: 'Tomorrow 9:00 AM', change: 'Routine Maintenance', isPositive: true, icon: Calendar, label: 'Confirmed' },
        { title: 'Total Invoices Paid', value: '₹1,480', change: '0 Pending', isPositive: true, icon: DollarSign, label: 'Account clear' },
      ];

  const recentOrders = [
    {
      id: 'WO-8023',
      customer: 'David Miller',
      vehicle: '2023 Tesla Model 3',
      service: 'Full Brake Pad Replacement & Rotor Skim',
      status: 'In Progress',
      cost: 450,
    },
    {
      id: 'WO-8022',
      customer: 'Sarah Jenkins',
      vehicle: '2021 BMW M3 Competition',
      service: 'Twin-Turbo Oil Service & Spark Plugs',
      status: 'Inspection',
      cost: 620,
    },
    {
      id: 'WO-8021',
      customer: 'Robert Chen',
      vehicle: '2022 Porsche 911 GT3',
      service: 'Track Prep Alignment & Fluid Flush',
      status: 'Completed',
      cost: 890,
    },
    {
      id: 'WO-8020',
      customer: 'Emily Watson',
      vehicle: '2020 Audi RS6 Avant',
      service: 'Air Suspension Recalibration',
      status: 'Pending',
      cost: 380,
    },
  ];

  const recentPayments = [
    { id: 'PAY-1092', invoiceId: 'INV-2024-882', customer: 'Alex Mercer', amount: '₹340.00', method: 'Credit Card', date: '10 mins ago' },
    { id: 'PAY-1091', invoiceId: 'INV-2024-880', customer: 'David Miller', amount: '₹450.00', method: 'Debit Card', date: '2 hours ago' },
    { id: 'PAY-1090', invoiceId: 'INV-2024-879', customer: 'Sarah Jenkins', amount: '₹620.00', method: 'Bank Transfer', date: 'Yesterday' },
  ];

  const upcomingBookings = [
    { id: 'BK-9041', customer: 'Alex Mercer', vehicle: '2023 Tesla Model S', date: 'Tomorrow, 09:00 AM', status: 'Approved' },
    { id: 'BK-9042', customer: 'Marcus Vance', vehicle: '2022 Ford F-150', date: 'Tomorrow, 11:30 AM', status: 'Pending Approval' },
  ];

  const lowStockItems = [
    { name: 'Synthetic Motor Oil 5W-30', sku: 'OIL-SYN-5W30', qty: 8, min: 20 },
    { name: 'Ceramic Brake Pad Set', sku: 'BP-CER-001', qty: 3, min: 10 },
  ];

  return (
    <div className="space-y-6 font-sans">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#D4D4CE] shadow-2xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-[#023246] tracking-tight">
              {isAdmin ? 'Workshop Operations Hub' : 'Customer Service Portal'}
            </h1>
            <Badge variant="primary">{user?.role} Portal</Badge>
          </div>
          <p className="text-xs text-[#287094]">
            Welcome back, {user?.name}. Enterprise service tracking, vehicle management, and real-time operational hub.
          </p>
        </div>

        {/* Quick Action Button Group */}
        <div className="flex flex-wrap items-center gap-2">
          {isAdmin ? (
            <>
              <Button variant="outline" size="sm" icon={Calendar} onClick={() => navigate('/appointments')}>
                New Booking
              </Button>
              <Button variant="outline" size="sm" icon={FileText} onClick={() => navigate('/billing')}>
                Create Invoice
              </Button>
              <Button variant="outline" size="sm" icon={Package} onClick={() => navigate('/inventory')}>
                Add Stock
              </Button>
              <Button variant="primary" size="sm" icon={Plus} onClick={() => navigate('/work-orders')}>
                New Work Order
              </Button>
            </>
          ) : (
            <Button variant="primary" size="sm" icon={Calendar} onClick={() => navigate('/appointments')}>
              Book Service Appointment
            </Button>
          )}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, idx) => {
          const IconComp = m.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15, delay: idx * 0.04 }}
            >
              <Card hoverEffect className="p-5 border-[#D4D4CE]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#287094] uppercase tracking-wider">
                    {m.title}
                  </span>
                  <div className="p-2 rounded-xl bg-[#287094]/10 text-[#287094]">
                    <IconComp className="w-4 h-4" />
                  </div>
                </div>

                <div className="mt-3">
                  <h3 className="text-2xl font-extrabold text-[#023246] tracking-tight">
                    {m.value}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-xs font-semibold text-[#287094]">
                      {m.change}
                    </span>
                    <span className="text-xs text-[#023246]/60">• {m.label}</span>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Main Grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Job Dispatches */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>
                  {isAdmin ? 'Active Service Job Dispatches' : 'My Active Vehicle Services'}
                </CardTitle>
                <CardDescription>Real-time shop floor job queue and vehicle progress</CardDescription>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/work-orders')}
                icon={ArrowUpRight}
                iconPosition="right"
              >
                View All Orders
              </Button>
            </CardHeader>

            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#D4D4CE] text-[#023246] font-semibold uppercase tracking-wider bg-[#F6F6F6]">
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">Customer & Vehicle</th>
                      <th className="py-3 px-4">Service Details</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Estimate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4D4CE]/50">
                    {recentOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="hover:bg-[#F6F6F6] transition-colors"
                      >
                        <td className="py-3 px-4 font-bold text-[#287094]">
                          {order.id}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#023246]">{order.customer}</p>
                          <p className="text-[11px] text-[#287094] truncate">{order.vehicle}</p>
                        </td>
                        <td className="py-3 px-4 text-[#023246] font-medium">{order.service}</td>
                        <td className="py-3 px-4">
                          <Badge
                            variant={
                              order.status === 'Completed'
                                ? 'success'
                                : order.status === 'In Progress'
                                ? 'primary'
                                : order.status === 'Inspection'
                                ? 'warning'
                                : 'default'
                            }
                            size="sm"
                          >
                            {order.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-[#023246]">
                          ₹{order.cost}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Revenue Summary & Upcoming Appointments Split */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Recent Payments Widget */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[#287094]" /> Recent Recorded Payments
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => navigate('/billing')}>
                  View All
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentPayments.map((p) => (
                  <div key={p.id} className="p-3 rounded-xl bg-[#F6F6F6] border border-[#D4D4CE] flex items-center justify-between">
                    <div>
                      <p className="font-bold text-[#023246] text-xs">{p.customer} ({p.invoiceId})</p>
                      <p className="text-[11px] text-[#287094]">{p.method} • {p.date}</p>
                    </div>
                    <span className="font-bold text-emerald-700 text-xs">{p.amount}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Upcoming Appointments Widget */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#287094]" /> Upcoming Service Slots
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => navigate('/appointments')}>
                  Manage
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {upcomingBookings.map((b) => (
                  <div key={b.id} className="p-3 rounded-xl bg-[#F6F6F6] border border-[#D4D4CE] flex items-center justify-between">
                    <div>
                      <p className="font-bold text-[#023246] text-xs">{b.customer} - {b.vehicle}</p>
                      <p className="text-[11px] text-[#287094]">{b.date}</p>
                    </div>
                    <Badge variant={b.status === 'Approved' ? 'success' : 'warning'} size="sm">
                      {b.status}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Right 1 Col */}
        <div className="space-y-6">
          {/* Low Stock Alert Widget */}
          {isAdmin && (
            <Card className="border-rose-200 bg-rose-50/20">
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-rose-900 text-sm">
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600" /> Low Inventory Alerts
                  </span>
                  <Badge variant="danger" size="sm">2 Items Low</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {lowStockItems.map((item, idx) => (
                  <div key={idx} className="p-2.5 bg-white rounded-xl border border-rose-200 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-[#023246]">{item.name}</p>
                      <p className="text-[10px] text-rose-600 font-semibold">
                        SKU: {item.sku} | In Stock: {item.qty} (Min: {item.min})
                      </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => navigate('/inventory')}>
                      Restock
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* System Health Card */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#287094]" /> System Health & Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <div className="p-2.5 bg-[#F6F6F6] rounded-xl border border-[#D4D4CE] flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#023246] font-semibold">
                  <Server className="w-3.5 h-3.5 text-[#287094]" /> REST API Latency
                </span>
                <span className="font-bold text-emerald-600">14ms (Optimal)</span>
              </div>
              <div className="p-2.5 bg-[#F6F6F6] rounded-xl border border-[#D4D4CE] flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#023246] font-semibold">
                  <Database className="w-3.5 h-3.5 text-[#287094]" /> Database Connection
                </span>
                <span className="font-bold text-emerald-600">Connected & Synced</span>
              </div>
              <div className="p-2.5 bg-[#F6F6F6] rounded-xl border border-[#D4D4CE] flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#023246] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#287094]" /> Security Policy
                </span>
                <span className="font-bold text-[#287094]">JWT / XSS / Rate Limit Active</span>
              </div>
            </CardContent>
          </Card>

          {/* Quick Nav Card */}
          <Card>
            <CardHeader>
              <CardTitle>Management Shortcuts</CardTitle>
              <CardDescription>Direct navigation shortcuts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {isAdmin ? (
                <>
                  <Button variant="outline" fullWidth className="justify-between" onClick={() => navigate('/settings')}>
                    <span>Workshop Settings</span> <ArrowRight className="w-4 h-4 text-[#287094]" />
                  </Button>
                  <Button variant="outline" fullWidth className="justify-between" onClick={() => navigate('/reports')}>
                    <span>Financial Reports</span> <ArrowRight className="w-4 h-4 text-[#287094]" />
                  </Button>
                  <Button variant="outline" fullWidth className="justify-between" onClick={() => navigate('/customers')}>
                    <span>Customer Registry</span> <ArrowRight className="w-4 h-4 text-[#287094]" />
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" fullWidth className="justify-between" onClick={() => navigate('/profile')}>
                    <span>Account Profile</span> <ArrowRight className="w-4 h-4 text-[#287094]" />
                  </Button>
                  <Button variant="outline" fullWidth className="justify-between" onClick={() => navigate('/vehicles')}>
                    <span>My Vehicles</span> <ArrowRight className="w-4 h-4 text-[#287094]" />
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
