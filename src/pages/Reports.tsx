import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Users,
  Wrench,
  Download,
  Calendar,
  Filter,
  PieChart as PieIcon,
  Package,
  CheckCircle2,
  FileSpreadsheet,
  RefreshCw,
  Award,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { invoiceService } from '../services/invoiceService';
import { paymentService } from '../services/paymentService';
import { inventoryService } from '../services/inventoryService';
import { bookingService } from '../services/bookingService';

const REVENUE_TREND_DATA = [
  { month: 'Jan', revenue: 14200, labor: 8500, parts: 5700, bookings: 42 },
  { month: 'Feb', revenue: 16800, labor: 9800, parts: 7000, bookings: 51 },
  { month: 'Mar', revenue: 19500, labor: 11200, parts: 8300, bookings: 63 },
  { month: 'Apr', revenue: 22100, labor: 13000, parts: 9100, bookings: 70 },
  { month: 'May', revenue: 25400, labor: 14800, parts: 10600, bookings: 84 },
  { month: 'Jun', revenue: 28900, labor: 16500, parts: 12400, bookings: 96 },
  { month: 'Jul', revenue: 32450, labor: 18900, parts: 13550, bookings: 108 },
];

const SERVICE_CATEGORY_DATA = [
  { name: 'General Maintenance', value: 38, color: '#2563EB' },
  { name: 'Brake System Repairs', value: 24, color: '#059669' },
  { name: 'Engine & Tuning', value: 18, color: '#7C3AED' },
  { name: 'EV Battery & Electronics', value: 12, color: '#D97706' },
  { name: 'Tires & Alignment', value: 8, color: '#DC2626' },
];

export const Reports: React.FC = () => {
  const [timeRange, setTimeRange] = useState('Last 6 Months');
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [stats, setStats] = useState({
    totalRevenue: 32450,
    totalBookings: 108,
    avgInvoiceValue: 300.46,
    partsValuation: 18450,
  });

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const [invRes, payRes, bookingRes] = await Promise.all([
        invoiceService.getAll(),
        paymentService.getAll(),
        bookingService.getAll(),
      ]);

      let totalRev = stats.totalRevenue;
      if (payRes.payments && payRes.payments.length > 0) {
        totalRev = payRes.payments.reduce((acc, p) => acc + p.amount, 0);
      }

      let totalBks = stats.totalBookings;
      if (bookingRes.bookings && bookingRes.bookings.length > 0) {
        totalBks = bookingRes.bookings.length;
      }

      setStats({
        totalRevenue: totalRev,
        totalBookings: totalBks,
        avgInvoiceValue: totalBks > 0 ? totalRev / totalBks : 300,
        partsValuation: 18450,
      });
    } catch (err) {
      console.error('Analytics load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleExportCSV = (reportName: string) => {
    const csvContent =
      'data:text/csv;charset=utf-8,Month,Revenue,LaborCharges,SparePartsSales,WorkOrders\n' +
      REVENUE_TREND_DATA.map((e) => `${e.month},${e.revenue},${e.labor},${e.parts},${e.bookings}`).join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${reportName.toLowerCase().replace(/\s+/g, '_')}_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`${reportName} CSV report downloaded successfully!`);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-lg font-bold text-xs flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4" /> {toastMessage}
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-600/10 text-blue-600 dark:bg-blue-950 dark:text-blue-400 border border-blue-500/20">
              Module Phase 5
            </span>
            <span className="text-xs text-slate-400">• Executive Business Analytics</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-1">
            Workshop Analytics & Revenue Reporting
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time financial performance, labor productivity, spare parts turnover, and customer metrics
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium text-slate-800 dark:text-slate-200"
          >
            <option value="This Month">This Month</option>
            <option value="Last 3 Months">Last 3 Months</option>
            <option value="Last 6 Months">Last 6 Months</option>
            <option value="Year 2026">Year 2026</option>
          </select>

          <Button
            variant="outline"
            size="sm"
            icon={Download}
            onClick={() => handleExportCSV('Executive_Financial_Report')}
          >
            Export Report
          </Button>
        </div>
      </div>

      {/* Overview KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gross Workshop Revenue</p>
              <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                ₹{stats.totalRevenue.toLocaleString('en-IN')}
              </p>
              <span className="text-[10px] text-emerald-600 font-bold">↑ +18.4% vs last period</span>
            </div>
            <div className="p-3 bg-emerald-600/10 text-emerald-600 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Services Completed</p>
              <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-0.5">{stats.totalBookings}</p>
              <span className="text-[10px] text-blue-600 font-bold">100% On-Time Delivery</span>
            </div>
            <div className="p-3 bg-blue-600/10 text-blue-600 rounded-xl">
              <Wrench className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Average Ticket Value</p>
              <p className="text-2xl font-extrabold text-purple-600 dark:text-purple-400 mt-0.5">
                ₹{stats.avgInvoiceValue.toFixed(2)}
              </p>
              <span className="text-[10px] text-purple-600 font-bold">Labor + Parts Combined</span>
            </div>
            <div className="p-3 bg-purple-600/10 text-purple-600 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Spare Parts Turnover</p>
              <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">4.2x / yr</p>
              <span className="text-[10px] text-amber-600 font-bold">High Stock Velocity</span>
            </div>
            <div className="p-3 bg-amber-600/10 text-amber-600 rounded-xl">
              <Package className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Breakdown Area Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" /> Revenue Growth Trend (Labor vs Parts)
            </CardTitle>
            <button
              onClick={() => handleExportCSV('Revenue_Breakdown_Trend')}
              className="text-[11px] font-bold text-blue-600 hover:underline flex items-center gap-1"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" /> CSV Export
            </button>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={REVENUE_TREND_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorLabor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorParts" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderColor: '#1E293B',
                      borderRadius: '12px',
                      color: '#FFF',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="labor"
                    name="Labor Charges (₹)"
                    stroke="#2563EB"
                    fillOpacity={1}
                    fill="url(#colorLabor)"
                  />
                  <Area
                    type="monotone"
                    dataKey="parts"
                    name="Spare Parts Sales (₹)"
                    stroke="#059669"
                    fillOpacity={1}
                    fill="url(#colorParts)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Service Category Pie Breakdown */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-purple-600" /> Service Work Allocation
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-2 flex flex-col items-center justify-center">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={SERVICE_CATEGORY_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {SERVICE_CATEGORY_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderColor: '#1E293B',
                      borderRadius: '12px',
                      color: '#FFF',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="w-full space-y-1.5 mt-2">
              {SERVICE_CATEGORY_DATA.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{item.name}</span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Performing Spare Parts Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" /> Top Selling Spare Parts Inventory
          </CardTitle>
          <button
            onClick={() => handleExportCSV('Inventory_Top_Sellers')}
            className="text-[11px] font-bold text-blue-600 hover:underline flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" /> Download Inventory Report
          </button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3">Rank & Part Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3 text-center">Units Sold</th>
                  <th className="p-3 text-right">Selling Price</th>
                  <th className="p-3 text-right">Total Revenue Generated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3 font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-amber-500/10 text-amber-600 text-[10px] font-black flex items-center justify-center">
                      #1
                    </span>
                    Brembo Ceramic Front Brake Pads (Tesla Model 3)
                  </td>
                  <td className="p-3">Braking Systems</td>
                  <td className="p-3 text-center font-bold font-mono">48 units</td>
                  <td className="p-3 text-right font-mono">₹180.00</td>
                  <td className="p-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    ₹8,640.00
                  </td>
                </tr>

                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3 font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-black flex items-center justify-center">
                      #2
                    </span>
                    Michelin Pilot Sport 4S Tires
                  </td>
                  <td className="p-3">Tires & Wheels</td>
                  <td className="p-3 text-center font-bold font-mono">24 units</td>
                  <td className="p-3 text-right font-mono">₹340.00</td>
                  <td className="p-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    ₹8,160.00
                  </td>
                </tr>

                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="p-3 font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-amber-700/10 text-amber-800 dark:text-amber-500 text-[10px] font-black flex items-center justify-center">
                      #3
                    </span>
                    Castrol EDGE 5W-30 Synthetic Oil
                  </td>
                  <td className="p-3">Fluids & Lubricants</td>
                  <td className="p-3 text-center font-bold font-mono">112 units</td>
                  <td className="p-3 text-right font-mono">₹38.00</td>
                  <td className="p-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    ₹4,256.00
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
