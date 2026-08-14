import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Wrench,
  Car,
  Package,
  Calendar,
  Users,
  CreditCard,
  Settings as SettingsIcon,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  UserCheck,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface NavItemConfig {
  title: string;
  path: string;
  icon: React.ElementType;
  roles: UserRole[];
  badge?: string | number;
}

const NAV_ITEMS: NavItemConfig[] = [
  {
    title: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
    roles: ['Admin', 'Customer'],
  },
  {
    title: 'Service Bookings',
    path: '/work-orders',
    icon: Wrench,
    roles: ['Admin', 'Customer'],
  },
  {
    title: 'Vehicles Fleet',
    path: '/vehicles',
    icon: Car,
    roles: ['Admin', 'Customer'],
  },
  {
    title: 'Book Appointment',
    path: '/appointments',
    icon: Calendar,
    roles: ['Admin', 'Customer'],
  },
  {
    title: 'Spare Parts Inventory',
    path: '/inventory',
    icon: Package,
    roles: ['Admin'],
  },
  {
    title: 'Customers Directory',
    path: '/customers',
    icon: Users,
    roles: ['Admin'],
  },
  {
    title: 'Billing & Invoices',
    path: '/billing',
    icon: CreditCard,
    roles: ['Admin', 'Customer'],
  },
  {
    title: 'Analytics Reports',
    path: '/reports',
    icon: BarChart3,
    roles: ['Admin'],
  },
  {
    title: 'System Settings',
    path: '/settings',
    icon: SettingsIcon,
    roles: ['Admin'],
  },
];

export const Sidebar: React.FC = () => {
  const { user } = useAuth();
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  if (!user) return null;

  const filteredNavItems = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  return (
    <motion.aside
      animate={{ width: isCollapsed ? 80 : 270 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-30 my-3 ml-3 md:my-4 md:ml-4 flex flex-col bg-white border border-[#D4D4CE] rounded-2xl shadow-xs select-none shrink-0 overflow-hidden"
    >
      {/* Brand Header */}
      <div className="h-18 px-5 flex items-center justify-between border-b border-[#D4D4CE]">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-[#287094] flex items-center justify-center text-white shrink-0 shadow-2xs">
            <Car className="w-5 h-5 text-white" />
          </div>
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.15 }}
                className="min-w-0"
              >
                <h1 className="text-base font-bold text-[#023246] tracking-tight leading-tight">
                  AutoCare<span className="text-[#287094]">.pro</span>
                </h1>
                <p className="text-[10px] font-semibold text-[#287094] tracking-wider uppercase">
                  Enterprise Service
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 rounded-xl text-[#023246]/60 hover:text-[#023246] hover:bg-[#F6F6F6] transition-colors cursor-pointer"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 py-5 px-3 overflow-y-auto space-y-1.5">
        {!isCollapsed && (
          <p className="px-3 text-[11px] font-bold text-[#287094] uppercase tracking-wider mb-2">
            Main Menu
          </p>
        )}

        {filteredNavItems.map((item) => {
          const IconComponent = item.icon;
          const targetPath =
            item.path === '/dashboard'
              ? user.role === 'Admin'
                ? '/admin/dashboard'
                : '/customer/dashboard'
              : item.path;

          return (
            <NavLink
              key={item.path}
              to={targetPath}
              className={({ isActive }) =>
                `relative flex items-center gap-3.5 px-3.5 py-3 rounded-xl font-medium text-sm transition-all duration-180 ${
                  isActive
                    ? 'bg-[#287094] text-white shadow-xs font-semibold'
                    : 'text-[#023246] hover:bg-[#F6F6F6] hover:text-[#023246]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <IconComponent className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#023246]'}`} />
                  {!isCollapsed && <span className="truncate">{item.title}</span>}
                  {!isCollapsed && item.badge && (
                    <span
                      className={`ml-auto px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        isActive ? 'bg-white/20 text-white' : 'bg-[#287094]/10 text-[#287094]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Role Footer */}
      <div className="p-3.5 border-t border-[#D4D4CE] bg-white">
        <div
          className={`p-3 rounded-xl bg-[#F6F6F6] border border-[#D4D4CE] flex items-center ${
            isCollapsed ? 'justify-center' : 'gap-3'
          }`}
        >
          {user.role === 'Admin' ? (
            <ShieldCheck className="w-5 h-5 text-[#287094] shrink-0" />
          ) : (
            <UserCheck className="w-5 h-5 text-[#023246] shrink-0" />
          )}

          {!isCollapsed && (
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#287094]">
                Account Role
              </p>
              <p className="text-xs font-bold text-[#023246] truncate">
                {user.role} ({user.name.split(' ')[0]})
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.aside>
  );
};

